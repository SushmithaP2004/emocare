from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone
from emergentintegrations.llm.chat import LlmChat, UserMessage
from transformers import pipeline
import asyncio

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Initialize BERT sentiment analyzer
sentiment_analyzer = None

def get_sentiment_analyzer():
    global sentiment_analyzer
    if sentiment_analyzer is None:
        sentiment_analyzer = pipeline("sentiment-analysis", model="distilbert-base-uncased-finetuned-sst-2-english")
    return sentiment_analyzer

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Define Models
class ChatMessage(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    session_id: str
    role: str  # 'user' or 'assistant'
    content: str
    sentiment: Optional[str] = None
    sentiment_score: Optional[float] = None
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ChatRequest(BaseModel):
    message: str
    session_id: Optional[str] = None

class ChatResponse(BaseModel):
    response: str
    session_id: str
    sentiment: str
    sentiment_score: float
    user_message_id: str
    assistant_message_id: str

class MoodEntry(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    mood: str  # 'happy', 'sad', 'anxious', 'calm', 'stressed', 'neutral'
    intensity: int  # 1-5 scale
    notes: Optional[str] = None
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class MoodEntryCreate(BaseModel):
    mood: str
    intensity: int
    notes: Optional[str] = None

# Chat endpoint
@api_router.post("/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    try:
        # Generate session ID if not provided
        session_id = request.session_id or str(uuid.uuid4())
        
        # Analyze sentiment
        analyzer = get_sentiment_analyzer()
        sentiment_result = analyzer(request.message)[0]
        sentiment = sentiment_result['label'].lower()  # 'positive' or 'negative'
        sentiment_score = sentiment_result['score']
        
        # Store user message
        user_message = ChatMessage(
            session_id=session_id,
            role="user",
            content=request.message,
            sentiment=sentiment,
            sentiment_score=sentiment_score
        )
        
        user_doc = user_message.model_dump()
        user_doc['timestamp'] = user_doc['timestamp'].isoformat()
        await db.chat_messages.insert_one(user_doc)
        
        # Get conversation history
        history = await db.chat_messages.find(
            {"session_id": session_id},
            {"_id": 0}
        ).sort("timestamp", -1).limit(10).to_list(10)
        history.reverse()
        
        # Initialize LLM chat
        api_key = os.environ.get('EMERGENT_LLM_KEY')
        chat_client = LlmChat(
            api_key=api_key,
            session_id=session_id,
            system_message="You are EmoCare, a compassionate AI companion providing emotional support. Be empathetic, warm, and understanding. Offer comfort and gentle guidance. Keep responses concise but meaningful."
        ).with_model("openai", "gpt-5.2")
        
        # Send message and get response
        user_msg = UserMessage(text=request.message)
        ai_response = await chat_client.send_message(user_msg)
        
        # Store assistant message
        assistant_message = ChatMessage(
            session_id=session_id,
            role="assistant",
            content=ai_response
        )
        
        assistant_doc = assistant_message.model_dump()
        assistant_doc['timestamp'] = assistant_doc['timestamp'].isoformat()
        await db.chat_messages.insert_one(assistant_doc)
        
        return ChatResponse(
            response=ai_response,
            session_id=session_id,
            sentiment=sentiment,
            sentiment_score=sentiment_score,
            user_message_id=user_message.id,
            assistant_message_id=assistant_message.id
        )
        
    except Exception as e:
        logging.error(f"Chat error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

# Get chat history
@api_router.get("/chat/history/{session_id}")
async def get_chat_history(session_id: str):
    try:
        messages = await db.chat_messages.find(
            {"session_id": session_id},
            {"_id": 0}
        ).sort("timestamp", 1).to_list(1000)
        
        return {"messages": messages, "session_id": session_id}
    except Exception as e:
        logging.error(f"History error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

# Get all sessions
@api_router.get("/chat/sessions")
async def get_sessions():
    try:
        # Get unique session IDs with the latest message timestamp
        pipeline = [
            {"$sort": {"timestamp": -1}},
            {"$group": {
                "_id": "$session_id",
                "last_message": {"$first": "$content"},
                "last_timestamp": {"$first": "$timestamp"},
                "message_count": {"$sum": 1}
            }},
            {"$sort": {"last_timestamp": -1}},
            {"$limit": 50}
        ]
        
        sessions = await db.chat_messages.aggregate(pipeline).to_list(50)
        
        return {"sessions": [
            {
                "session_id": s["_id"],
                "last_message": s["last_message"],
                "last_timestamp": s["last_timestamp"],
                "message_count": s["message_count"]
            }
            for s in sessions
        ]}
    except Exception as e:
        logging.error(f"Sessions error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

# Mood journal endpoints
@api_router.post("/mood-journal", response_model=MoodEntry)
async def create_mood_entry(entry: MoodEntryCreate):
    try:
        mood_entry = MoodEntry(**entry.model_dump())
        
        doc = mood_entry.model_dump()
        doc['timestamp'] = doc['timestamp'].isoformat()
        
        await db.mood_journal.insert_one(doc)
        return mood_entry
    except Exception as e:
        logging.error(f"Mood journal error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/mood-journal")
async def get_mood_journal(limit: int = 50):
    try:
        entries = await db.mood_journal.find(
            {},
            {"_id": 0}
        ).sort("timestamp", -1).limit(limit).to_list(limit)
        
        return {"entries": entries}
    except Exception as e:
        logging.error(f"Get mood journal error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
