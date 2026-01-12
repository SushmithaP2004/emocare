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
from datetime import datetime, timezone, timedelta
from emergentintegrations.llm.chat import LlmChat, UserMessage
import asyncio
from collections import Counter
import re
import hashlib
import secrets
from fastapi.responses import StreamingResponse
from pdf_generator import generate_mental_health_pdf
from notifications import notification_scheduler, get_notification_message

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Password hashing utilities
def hash_password(password: str) -> str:
    """Hash password with SHA-256"""
    return hashlib.sha256(password.encode()).hexdigest()

def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify password against hash"""
    return hash_password(plain_password) == hashed_password

# Rule-based sentiment analyzer
def analyze_sentiment(text: str) -> dict:
    """Lightweight rule-based sentiment analysis"""
    text_lower = text.lower()
    
    positive_words = [
        'happy', 'joy', 'excited', 'great', 'wonderful', 'amazing', 'fantastic', 
        'thrilled', 'delighted', 'pleased', 'glad', 'love', 'perfect', 'excellent',
        'awesome', 'good', 'better', 'best', 'blessed', 'grateful', 'thankful'
    ]
    
    negative_words = [
        'sad', 'depressed', 'lonely', 'down', 'upset', 'crying', 'hurt', 'pain',
        'anxious', 'worried', 'nervous', 'stressed', 'overwhelmed', 'fear', 'scared',
        'angry', 'mad', 'frustrated', 'annoyed', 'hate', 'terrible', 'awful',
        'bad', 'worse', 'worst', 'disappointed', 'unhappy', 'miserable'
    ]
    
    positive_count = sum(1 for word in positive_words if word in text_lower)
    negative_count = sum(1 for word in negative_words if word in text_lower)
    
    if positive_count > negative_count:
        label = 'POSITIVE'
        score = min(0.7 + (positive_count * 0.1), 0.99)
    elif negative_count > positive_count:
        label = 'NEGATIVE'
        score = min(0.7 + (negative_count * 0.1), 0.99)
    else:
        label = 'POSITIVE' if len(text.split()) < 5 else 'NEGATIVE'
        score = 0.55
    
    return {'label': label, 'score': score}

# Create the main app
app = FastAPI()
api_router = APIRouter(prefix="/api")

# Define Models
class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    username: str
    password_hash: str
    name: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    preferences: dict = Field(default_factory=dict)

class UserCreate(BaseModel):
    username: str
    password: str
    name: Optional[str] = None

class UserLogin(BaseModel):
    username: str
    password: str

class UserResponse(BaseModel):
    id: str
    username: str
    name: Optional[str]
    created_at: datetime

class ChatMessage(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    session_id: str
    role: str
    content: str
    emotion: Optional[str] = None
    sentiment: Optional[str] = None
    sentiment_score: Optional[float] = None
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ChatRequest(BaseModel):
    message: str
    user_id: str
    session_id: Optional[str] = None

class ChatResponse(BaseModel):
    response: str
    session_id: str
    sentiment: str
    sentiment_score: float
    emotion: str
    user_message_id: str
    assistant_message_id: str

class MoodEntry(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    mood: str
    intensity: int
    notes: Optional[str] = None
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class MoodEntryCreate(BaseModel):
    user_id: str
    mood: str
    intensity: int
    notes: Optional[str] = None

class MoodInsights(BaseModel):
    most_common_mood: str
    average_intensity: float
    mood_distribution: dict
    total_entries: int
    trend: str
    patterns: List[str]
    weekly_data: List[dict]

class MentalHealthEntry(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    scores: dict  # {'sleep': 8, 'stress': 5, ...}
    notes: Optional[str] = None
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class MentalHealthCreate(BaseModel):
    user_id: str
    scores: dict
    notes: Optional[str] = None

class MentalHealthInsights(BaseModel):
    average_score: float
    total_entries: int
    category_averages: dict
    trends: List[str]
    weekly_progress: List[dict]

class NotificationSettings(BaseModel):
    user_id: str
    enabled: bool = True
    preferred_time: str = \"20:00\"  # HH:MM format

class SpotifyTrack(BaseModel):
    name: str
    artist: str
    preview_url: Optional[str] = None
    external_url: str
    emotion: str

# User authentication endpoints
@api_router.post("/users/register", response_model=UserResponse)
async def register_user(user: UserCreate):
    try:
        # Check if username exists
        existing = await db.users.find_one({"username": user.username}, {"_id": 0})
        if existing:
            raise HTTPException(status_code=400, detail="Username already exists")
        
        # Hash password
        password_hash = hash_password(user.password)
        
        user_obj = User(
            username=user.username,
            password_hash=password_hash,
            name=user.name
        )
        
        doc = user_obj.model_dump()
        doc['created_at'] = doc['created_at'].isoformat()
        
        await db.users.insert_one(doc)
        
        return UserResponse(
            id=user_obj.id,
            username=user_obj.username,
            name=user_obj.name,
            created_at=user_obj.created_at
        )
    except HTTPException:
        raise
    except Exception as e:
        logging.error(f"Register error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/users/login", response_model=UserResponse)
async def login_user(credentials: UserLogin):
    try:
        user = await db.users.find_one({"username": credentials.username}, {"_id": 0})
        if not user:
            raise HTTPException(status_code=401, detail="Invalid username or password")
        
        # Verify password
        if not verify_password(credentials.password, user['password_hash']):
            raise HTTPException(status_code=401, detail="Invalid username or password")
        
        if isinstance(user['created_at'], str):
            user['created_at'] = datetime.fromisoformat(user['created_at'])
        
        return UserResponse(
            id=user['id'],
            username=user['username'],
            name=user.get('name'),
            created_at=user['created_at']
        )
    except HTTPException:
        raise
    except Exception as e:
        logging.error(f"Login error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

# Chat endpoint
@api_router.post("/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    try:
        session_id = request.session_id or str(uuid.uuid4())
        
        sentiment_result = analyze_sentiment(request.message)
        sentiment = sentiment_result['label'].lower()
        sentiment_score = sentiment_result['score']
        
        emotion = detect_emotion(request.message, sentiment)
        
        history = await db.chat_messages.find(
            {"user_id": request.user_id},
            {"_id": 0}
        ).sort("timestamp", -1).limit(20).to_list(20)
        history.reverse()
        
        user = await db.users.find_one({"id": request.user_id}, {"_id": 0})
        user_name = user.get('name', 'friend') if user else 'friend'
        
        context_summary = await build_emotional_context(request.user_id, history)
        
        user_message = ChatMessage(
            user_id=request.user_id,
            session_id=session_id,
            role="user",
            content=request.message,
            emotion=emotion,
            sentiment=sentiment,
            sentiment_score=sentiment_score
        )
        
        user_doc = user_message.model_dump()
        user_doc['timestamp'] = user_doc['timestamp'].isoformat()
        await db.chat_messages.insert_one(user_doc)
        
        system_message = f"""You are EmoCare, a compassionate AI companion for {user_name}. 
        
Your role:
- Provide empathetic emotional support
- Remember past conversations and reference them naturally
- Be warm, understanding, and non-judgmental
- Offer gentle guidance and coping strategies
- Keep responses concise but meaningful (2-3 sentences)

Emotional Context:
{context_summary}

Current emotion detected: {emotion}
Respond with empathy and acknowledge their feelings."""
        
        api_key = os.environ.get('EMERGENT_LLM_KEY')
        chat_client = LlmChat(
            api_key=api_key,
            session_id=session_id,
            system_message=system_message
        ).with_model("openai", "gpt-5.2")
        
        user_msg = UserMessage(text=request.message)
        ai_response = await chat_client.send_message(user_msg)
        
        assistant_message = ChatMessage(
            user_id=request.user_id,
            session_id=session_id,
            role="assistant",
            content=ai_response,
            emotion=emotion
        )
        
        assistant_doc = assistant_message.model_dump()
        assistant_doc['timestamp'] = assistant_doc['timestamp'].isoformat()
        await db.chat_messages.insert_one(assistant_doc)
        
        return ChatResponse(
            response=ai_response,
            session_id=session_id,
            sentiment=sentiment,
            sentiment_score=sentiment_score,
            emotion=emotion,
            user_message_id=user_message.id,
            assistant_message_id=assistant_message.id
        )
        
    except Exception as e:
        logging.error(f"Chat error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

def detect_emotion(message: str, sentiment: str) -> str:
    lowerMsg = message.lower()
    emotions = {
        'sad': ['sad', 'depressed', 'lonely', 'down', 'upset', 'crying', 'grief', 'heartbroken'],
        'anxious': ['anxious', 'anxiety', 'worried', 'nervous', 'panic', 'stressed', 'overwhelmed', 'fear'],
        'angry': ['angry', 'mad', 'furious', 'frustrated', 'irritated', 'annoyed'],
        'happy': ['happy', 'joy', 'excited', 'great', 'wonderful', 'amazing', 'fantastic', 'thrilled'],
        'calm': ['calm', 'peaceful', 'relaxed', 'serene', 'tranquil'],
        'tired': ['tired', 'exhausted', 'fatigue', 'drained', 'weary']
    }
    
    for emotion, keywords in emotions.items():
        if any(keyword in lowerMsg for keyword in keywords):
            return emotion
    
    return 'calm' if sentiment == 'positive' else 'anxious'

async def build_emotional_context(user_id: str, history: list) -> str:
    if not history:
        return "This is your first conversation with this user. Build rapport and be welcoming."
    
    recent_emotions = [msg.get('emotion') for msg in history[-10:] if msg.get('emotion')]
    emotion_counts = Counter(recent_emotions)
    recent_topics = [msg.get('content', '')[:100] for msg in history[-6:] if msg.get('role') == 'user']
    
    context = f"""Past Conversations:
- You've had {len(history)} previous interactions
- Recent emotional states: {dict(emotion_counts)}
- Recent topics discussed: {', '.join(recent_topics[-3:]) if recent_topics else 'None'}

Remember to naturally reference past conversations when relevant."""
    
    return context

@api_router.get("/chat/history/{user_id}")
async def get_chat_history(user_id: str, limit: int = 50):
    try:
        messages = await db.chat_messages.find(
            {"user_id": user_id},
            {"_id": 0}
        ).sort("timestamp", -1).limit(limit).to_list(limit)
        messages.reverse()
        return {"messages": messages, "user_id": user_id}
    except Exception as e:
        logging.error(f"History error: {str(e)}")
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

@api_router.get("/mood-journal/{user_id}")
async def get_mood_journal(user_id: str, limit: int = 50):
    try:
        entries = await db.mood_journal.find(
            {"user_id": user_id},
            {"_id": 0}
        ).sort("timestamp", -1).limit(limit).to_list(limit)
        return {"entries": entries}
    except Exception as e:
        logging.error(f"Get mood journal error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/mood-insights/{user_id}", response_model=MoodInsights)
async def get_mood_insights(user_id: str, days: int = 30):
    try:
        cutoff_date = datetime.now(timezone.utc) - timedelta(days=days)
        cutoff_str = cutoff_date.isoformat()
        
        entries = await db.mood_journal.find(
            {"user_id": user_id, "timestamp": {"$gte": cutoff_str}},
            {"_id": 0}
        ).to_list(1000)
        
        if not entries:
            return MoodInsights(
                most_common_mood="neutral",
                average_intensity=3.0,
                mood_distribution={},
                total_entries=0,
                trend="stable",
                patterns=[],
                weekly_data=[]
            )
        
        moods = [e['mood'] for e in entries]
        intensities = [e['intensity'] for e in entries]
        
        mood_counts = Counter(moods)
        most_common = mood_counts.most_common(1)[0][0]
        avg_intensity = sum(intensities) / len(intensities)
        
        mid = len(intensities) // 2
        first_half_avg = sum(intensities[:mid]) / len(intensities[:mid]) if mid > 0 else 3
        second_half_avg = sum(intensities[mid:]) / len(intensities[mid:]) if len(intensities[mid:]) > 0 else 3
        
        if second_half_avg < first_half_avg - 0.5:
            trend = "improving"
        elif second_half_avg > first_half_avg + 0.5:
            trend = "declining"
        else:
            trend = "stable"
        
        patterns = []
        negative_moods = ['sad', 'anxious', 'stressed']
        positive_moods = ['happy', 'calm']
        
        negative_count = sum(1 for m in moods if m in negative_moods)
        positive_count = sum(1 for m in moods if m in positive_moods)
        
        if negative_count > positive_count:
            patterns.append(f"You've experienced more challenging emotions recently ({negative_count} entries)")
        elif positive_count > negative_count * 1.5:
            patterns.append(f"Great news! You've been feeling positive more often ({positive_count} entries)")
        
        if avg_intensity > 4:
            patterns.append("Your emotions tend to be quite intense")
        elif avg_intensity < 2.5:
            patterns.append("Your emotions have been relatively mild")
        
        # Calculate weekly data
        weekly_data = []
        for i in range(4):
            week_start = datetime.now(timezone.utc) - timedelta(days=(i+1)*7)
            week_end = datetime.now(timezone.utc) - timedelta(days=i*7)
            week_entries = [e for e in entries if week_start.isoformat() <= e['timestamp'] < week_end.isoformat()]
            if week_entries:
                week_moods = [e['mood'] for e in week_entries]
                week_avg = sum([e['intensity'] for e in week_entries]) / len(week_entries)
                weekly_data.append({
                    "week": f"Week {4-i}",
                    "average_intensity": round(week_avg, 1),
                    "entry_count": len(week_entries),
                    "dominant_mood": Counter(week_moods).most_common(1)[0][0]
                })
        weekly_data.reverse()
        
        return MoodInsights(
            most_common_mood=most_common,
            average_intensity=round(avg_intensity, 2),
            mood_distribution=dict(mood_counts),
            total_entries=len(entries),
            trend=trend,
            patterns=patterns,
            weekly_data=weekly_data
        )
        
    except Exception as e:
        logging.error(f"Insights error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

# Mental Health Tracker endpoints
@api_router.post("/mental-health", response_model=MentalHealthEntry)
async def create_mental_health_entry(entry: MentalHealthCreate):
    try:
        health_entry = MentalHealthEntry(**entry.model_dump())
        doc = health_entry.model_dump()
        doc['timestamp'] = doc['timestamp'].isoformat()
        await db.mental_health.insert_one(doc)
        return health_entry
    except Exception as e:
        logging.error(f"Mental health entry error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/mental-health/{user_id}")
async def get_mental_health_entries(user_id: str, limit: int = 30):
    try:
        entries = await db.mental_health.find(
            {"user_id": user_id},
            {"_id": 0}
        ).sort("timestamp", -1).limit(limit).to_list(limit)
        return {"entries": entries}
    except Exception as e:
        logging.error(f"Get mental health entries error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/mental-health/insights/{user_id}", response_model=MentalHealthInsights)
async def get_mental_health_insights(user_id: str, days: int = 30):
    try:
        cutoff_date = datetime.now(timezone.utc) - timedelta(days=days)
        cutoff_str = cutoff_date.isoformat()
        
        entries = await db.mental_health.find(
            {"user_id": user_id, "timestamp": {"$gte": cutoff_str}},
            {"_id": 0}
        ).to_list(1000)
        
        if not entries:
            return MentalHealthInsights(
                average_score=0.0,
                total_entries=0,
                category_averages={},
                trends=[],
                weekly_progress=[]
            )
        
        # Calculate category averages
        category_scores = {}
        for entry in entries:
            for category, score in entry.get('scores', {}).items():
                if category not in category_scores:
                    category_scores[category] = []
                category_scores[category].append(score)
        
        category_averages = {
            cat: sum(scores) / len(scores) 
            for cat, scores in category_scores.items()
        }
        
        # Calculate overall average
        all_scores = []
        for entry in entries:
            scores = list(entry.get('scores', {}).values())
            if scores:
                all_scores.append(sum(scores) / len(scores))
        
        average_score = sum(all_scores) / len(all_scores) if all_scores else 0
        
        # Generate trends
        trends = []
        for cat, avg in category_averages.items():
            if avg >= 7:
                trends.append(f"{cat.capitalize()} is in good range ({avg:.1f}/10)")
            elif avg < 4:
                trends.append(f"{cat.capitalize()} needs attention ({avg:.1f}/10)")
        
        # Weekly progress
        weekly_progress = []
        for week in range(4):
            week_start = datetime.now(timezone.utc) - timedelta(days=(week+1)*7)
            week_end = datetime.now(timezone.utc) - timedelta(days=week*7)
            week_entries = [e for e in entries if week_start.isoformat() <= e['timestamp'] < week_end.isoformat()]
            
            if week_entries:
                week_scores = []
                for e in week_entries:
                    scores = list(e.get('scores', {}).values())
                    if scores:
                        week_scores.append(sum(scores) / len(scores))
                
                if week_scores:
                    weekly_progress.append({
                        "week": f"Week {4-week}",
                        "average_score": round(sum(week_scores) / len(week_scores), 1),
                        "entry_count": len(week_entries)
                    })
        weekly_progress.reverse()
        
        return MentalHealthInsights(
            average_score=round(average_score, 2),
            total_entries=len(entries),
            category_averages={k: round(v, 2) for k, v in category_averages.items()},
            trends=trends,
            weekly_progress=weekly_progress
        )
        
    except Exception as e:
        logging.error(f"Mental health insights error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

# PDF Export endpoint
@api_router.get("/mental-health/export/{user_id}")
async def export_mental_health_pdf(user_id: str):
    try:
        # Get user data
        user = await db.users.find_one({"id": user_id}, {"_id": 0})
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        
        # Get entries
        entries = await db.mental_health.find(
            {"user_id": user_id},
            {"_id": 0}
        ).sort("timestamp", -1).limit(30).to_list(30)
        
        # Get insights
        insights_response = await get_mental_health_insights(user_id, days=30)
        insights = insights_response.model_dump()
        
        # Generate PDF
        pdf_buffer = generate_mental_health_pdf(user, entries, insights)
        
        # Return as downloadable file
        filename = f"EmoCare_MentalHealth_Report_{datetime.now().strftime('%Y%m%d')}.pdf"
        
        return StreamingResponse(
            pdf_buffer,
            media_type="application/pdf",
            headers={"Content-Disposition": f"attachment; filename={filename}"}
        )
    except HTTPException:
        raise
    except Exception as e:
        logging.error(f"PDF export error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

# Notification endpoints
@api_router.post("/notifications/settings")
async def update_notification_settings(settings: NotificationSettings):
    try:
        if settings.enabled:
            notification_scheduler.schedule_daily_reminder(
                settings.user_id,
                settings.preferred_time
            )
        else:
            notification_scheduler.disable_notifications(settings.user_id)
        
        return {"success": True, "message": "Notification settings updated"}
    except Exception as e:
        logging.error(f"Notification settings error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/notifications/settings/{user_id}")
async def get_notification_settings(user_id: str):
    try:
        settings = notification_scheduler.get_user_notification_settings(user_id)
        if not settings:
            return {
                "enabled": False,
                "preferred_time": "20:00",
                "last_sent": None
            }
        return settings
    except Exception as e:
        logging.error(f"Get notification settings error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/notifications/pending/{user_id}")
async def get_pending_notifications(user_id: str):
    try:
        should_send = notification_scheduler.should_send_notification(user_id)
        if should_send:
            message = get_notification_message('daily_checkin')
            notification_scheduler.mark_notification_sent(user_id)
            return {"has_notification": True, "notification": message}
        return {"has_notification": False}
    except Exception as e:
        logging.error(f"Get pending notifications error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

# Spotify integration - Curated playlists by emotion
@api_router.get("/music/spotify/{emotion}")
async def get_spotify_recommendations(emotion: str):
    try:
        # Curated Spotify tracks by emotion
        spotify_playlists = {
            "sad": [
                {"name": "Someone Like You", "artist": "Adele", "spotify_id": "2GzXea4nkPO42YeRG46dQJ", "external_url": "https://open.spotify.com/track/2GzXea4nkPO42YeRG46dQJ"},
                {"name": "Fix You", "artist": "Coldplay", "spotify_id": "7LVHVU3tWfcxj5aiPFEW4Q", "external_url": "https://open.spotify.com/track/7LVHVU3tWfcxj5aiPFEW4Q"},
                {"name": "The Scientist", "artist": "Coldplay", "spotify_id": "75JFxkI2RXiU7L9VXzMkle", "external_url": "https://open.spotify.com/track/75JFxkI2RXiU7L9VXzMkle"},
                {"name": "Hurt", "artist": "Johnny Cash", "spotify_id": "4gMgiXfqyzZLMhsksGmbQV", "external_url": "https://open.spotify.com/track/4gMgiXfqyzZLMhsksGmbQV"}
            ],
            "anxious": [
                {"name": "Weightless", "artist": "Marconi Union", "spotify_id": "5wj4E6IsrBml86OKcgnwQN", "external_url": "https://open.spotify.com/track/5wj4E6IsrBml86OKcgnwQN"},
                {"name": "Breathe Me", "artist": "Sia", "spotify_id": "7wZWxTGJbv0X8QB3sROrSy", "external_url": "https://open.spotify.com/track/7wZWxTGJbv0X8QB3sROrSy"},
                {"name": "Only Time", "artist": "Enya", "spotify_id": "6mZyz2d5KJp5Z0mjM4c3UZ", "external_url": "https://open.spotify.com/track/6mZyz2d5KJp5Z0mjM4c3UZ"},
                {"name": "Holocene", "artist": "Bon Iver", "spotify_id": "5YSKzeBy7V7HXqkGz4r3KJ", "external_url": "https://open.spotify.com/track/5YSKzeBy7V7HXqkGz4r3KJ"}
            ],
            "angry": [
                {"name": "Let It Be", "artist": "The Beatles", "spotify_id": "7iN1s7xHE4ifF5povM6A48", "external_url": "https://open.spotify.com/track/7iN1s7xHE4ifF5povM6A48"},
                {"name": "Imagine", "artist": "John Lennon", "spotify_id": "7pKfPomDEeI4TPT6EOYjn9", "external_url": "https://open.spotify.com/track/7pKfPomDEeI4TPT6EOYjn9"},
                {"name": "River Flows In You", "artist": "Yiruma", "spotify_id": "1W9RWJ9bKYG8XRzDBFwtir", "external_url": "https://open.spotify.com/track/1W9RWJ9bKYG8XRzDBFwtir"},
                {"name": "The Sound of Silence", "artist": "Simon & Garfunkel", "spotify_id": "5GMXJlvOJPT6FPWiS96cYK", "external_url": "https://open.spotify.com/track/5GMXJlvOJPT6FPWiS96cYK"}
            ],
            "happy": [
                {"name": "Happy", "artist": "Pharrell Williams", "spotify_id": "60nZcImufyMA1MKQY3dcCH", "external_url": "https://open.spotify.com/track/60nZcImufyMA1MKQY3dcCH"},
                {"name": "Don't Stop Me Now", "artist": "Queen", "spotify_id": "5T8EDUDqKcs6OSOwEsfqG7", "external_url": "https://open.spotify.com/track/5T8EDUDqKcs6OSOwEsfqG7"},
                {"name": "Walking on Sunshine", "artist": "Katrina & The Waves", "spotify_id": "05wIrZSwuaVWhcv5FfqeH0", "external_url": "https://open.spotify.com/track/05wIrZSwuaVWhcv5FfqeH0"},
                {"name": "Three Little Birds", "artist": "Bob Marley", "spotify_id": "5BIM8qu1AjUq5FUZz78Xqh", "external_url": "https://open.spotify.com/track/5BIM8qu1AjUq5FUZz78Xqh"}
            ],
            "calm": [
                {"name": "Clair de Lune", "artist": "Debussy", "spotify_id": "1prfU6haCD00rfJT0VlPdr", "external_url": "https://open.spotify.com/track/1prfU6haCD00rfJT0VlPdr"},
                {"name": "Here Comes The Sun", "artist": "The Beatles", "spotify_id": "6dGnYIeXmHdcikdzNNDMm2", "external_url": "https://open.spotify.com/track/6dGnYIeXmHdcikdzNNDMm2"},
                {"name": "Somewhere Over The Rainbow", "artist": "Israel Kamakawiwo'ole", "spotify_id": "4Cm0fFYi7prPYXJYmYsP3f", "external_url": "https://open.spotify.com/track/4Cm0fFYi7prPYXJYmYsP3f"},
                {"name": "What A Wonderful World", "artist": "Louis Armstrong", "spotify_id": "2dLLR6qlu5UJ5gk0dKz0h3", "external_url": "https://open.spotify.com/track/2dLLR6qlu5UJ5gk0dKz0h3"}
            ],
            "tired": [
                {"name": "Sleepsong", "artist": "Secret Garden", "spotify_id": "1KbEbAKZ0h3HxNHYRVKTge", "external_url": "https://open.spotify.com/track/1KbEbAKZ0h3HxNHYRVKTge"},
                {"name": "Hoppípolla", "artist": "Sigur Rós", "spotify_id": "5yVEHKs77B7Y4jKdWLlKOX", "external_url": "https://open.spotify.com/track/5yVEHKs77B7Y4jKdWLlKOX"},
                {"name": "Moonlight Sonata", "artist": "Beethoven", "spotify_id": "0q2AXV1eGm0rVHII2r9CgU", "external_url": "https://open.spotify.com/track/0q2AXV1eGm0rVHII2r9CgU"},
                {"name": "Nocturne Op.9 No.2", "artist": "Chopin", "spotify_id": "1prfU6haCD00rfJT0VlPdr", "external_url": "https://open.spotify.com/track/1prfU6haCD00rfJT0VlPdr"}
            ]
        }
        
        tracks = spotify_playlists.get(emotion, spotify_playlists["calm"])
        
        return {
            "emotion": emotion,
            "tracks": tracks,
            "playlist_url": f"https://open.spotify.com/search/{emotion}%20music"
        }
    except Exception as e:
        logging.error(f"Spotify recommendations error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
