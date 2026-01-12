import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Send, Loader2, BookHeart } from 'lucide-react';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import YogaPoses from '../components/YogaPoses';
import BreathingExercise from '../components/BreathingExercise';
import MusicPlayer from '../components/MusicPlayer';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Chat = ({ user, onLogout }) => {
  const navigate = useNavigate();
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId, setSessionId] = useState(null);
  const [currentSentiment, setCurrentSentiment] = useState(null);
  const [currentEmotion, setCurrentEmotion] = useState(null);
  const [showYoga, setShowYoga] = useState(false);
  const [showBreathing, setShowBreathing] = useState(false);
  const [showMusic, setShowMusic] = useState(false);
  const [isConnected, setIsConnected] = useState(true);
  const chatContainerRef = useRef(null);

  useEffect(() => {
    const newSessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    setSessionId(newSessionId);
    
    setMessages([{
      role: 'assistant',
      content: "Hello! I'm here to support you gently. Share how you're feeling whenever you're ready...",
      timestamp: new Date().toISOString()
    }]);
  }, []);

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages]);

  const detectEmotion = (message, sentiment) => {
    const lowerMsg = message.toLowerCase();
    
    // Emotion keywords
    const emotions = {
      sad: ['sad', 'depressed', 'lonely', 'down', 'upset', 'crying', 'grief', 'heartbroken'],
      anxious: ['anxious', 'anxiety', 'worried', 'nervous', 'panic', 'stressed', 'overwhelmed', 'fear'],
      angry: ['angry', 'mad', 'furious', 'frustrated', 'irritated', 'annoyed'],
      happy: ['happy', 'joy', 'excited', 'great', 'wonderful', 'amazing', 'fantastic', 'thrilled'],
      calm: ['calm', 'peaceful', 'relaxed', 'serene', 'tranquil'],
      tired: ['tired', 'exhausted', 'fatigue', 'drained', 'weary']
    };

    for (const [emotion, keywords] of Object.entries(emotions)) {
      if (keywords.some(keyword => lowerMsg.includes(keyword))) {
        return emotion;
      }
    }

    // Fallback based on sentiment
    return sentiment === 'positive' ? 'calm' : 'anxious';
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    
    if (!inputMessage.trim() || isLoading) return;

    const userMessage = inputMessage.trim();
    setInputMessage('');
    
    const tempUserMessage = {
      role: 'user',
      content: userMessage,
      timestamp: new Date().toISOString()
    };
    setMessages(prev => [...prev, tempUserMessage]);
    setIsLoading(true);

    try {
      const response = await axios.post(`${API}/chat`, {
        message: userMessage,
        user_id: user.id,
        session_id: sessionId
      });

      const { response: aiResponse, sentiment, sentiment_score, emotion: detectedEmotion } = response.data;
      
      // Update states
      setCurrentSentiment({ sentiment, score: sentiment_score });
      setCurrentEmotion(detectedEmotion);
      
      console.log('Detected emotion:', detectedEmotion, 'Sentiment:', sentiment);

      const aiMessage = {
        role: 'assistant',
        content: aiResponse,
        timestamp: new Date().toISOString()
      };
      
      setMessages(prev => [...prev, aiMessage]);
      
      // Add supportive suggestion after AI response
      if (sentiment === 'negative') {
        setTimeout(() => {
          setMessages(prev => [...prev, {
            role: 'suggestion',
            content: "I'm here to support you. If you'd like, you can try a calming breathing exercise or some gentle yoga poses tailored for your emotion using the buttons above.",
            timestamp: new Date().toISOString()
          }]);
        }, 500);
      }
      
    } catch (error) {
      console.error('Chat error:', error);
      toast.error('Failed to send message. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const getEmotionEmoji = (emotion) => {
    const emojiMap = {
      sad: '😢',
      anxious: '😰',
      angry: '😠',
      happy: '😊',
      calm: '😌',
      tired: '😴'
    };
    return emojiMap[emotion] || '💭';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#D4E7E1] via-[#E8F4F0] to-[#C9E4DE]">
      {/* Header */}
      <header className="bg-[#2C5F4F] text-white">
        <div className="max-w-full px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-white" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M17 8C8 10 5.9 16.17 3.82 21.34l1.89.66.54-2c1.67.48 3.35.82 5.05.82C16.3 21 21 16.3 21 11.23c0-2-1.18-3.76-3.08-4.65-1.41-2.5-4.17-4.58-7.42-4.58-2.42 0-4.64 1.04-6.17 2.7 1.57-1.06 3.44-1.7 5.46-1.7 3.36 0 6.24 1.73 7.92 4.34.65-.1 1.32-.14 2-.14 1.62 0 3.18.39 4.54 1.09z"/>
                </svg>
              </div>
              <span className="text-xl font-heading font-semibold">Emocare</span>
            </div>
            
            <div className="flex items-center space-x-3">
              <div className="flex items-center space-x-3">
                <button
                  onClick={() => navigate('/dashboard')}
                  data-testid="dashboard-button"
                  className="px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg font-body transition-all flex items-center space-x-2"
                >
                  <span>📊</span>
                  <span>Dashboard</span>
                </button>
                <button
                  onClick={() => navigate('/mood-journal')}
                  data-testid="mood-journal-button"
                  className="px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg font-body transition-all flex items-center space-x-2"
                >
                  <BookHeart className="w-5 h-5" />
                  <span>Mood Journal</span>
                </button>
                <button
                  onClick={() => setShowMusic(!showMusic)}
                  data-testid="music-button"
                  className="px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg font-body transition-all flex items-center space-x-2"
                >
                  <span>🎵</span>
                  <span>Music</span>
                </button>
                <button
                  onClick={() => setShowBreathing(!showBreathing)}
                  data-testid="breathing-exercise-button"
                  className="px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg font-body transition-all flex items-center space-x-2"
                >
                  <span>🫁</span>
                  <span>Breathing</span>
                </button>
                <button
                  onClick={() => setShowYoga(!showYoga)}
                  data-testid="yoga-poses-button"
                  className="px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg font-body transition-all flex items-center space-x-2"
                >
                  <span>🧘</span>
                  <span>Yoga</span>
                </button>
              </div>
              <div className="flex items-center space-x-2 border-l border-white/20 pl-3">
                <div className="text-sm font-body">
                  <div className="text-white/90">{user.name || user.username}</div>
                </div>
                <button
                  onClick={onLogout}
                  className="px-3 py-2 bg-white/10 hover:bg-white/20 rounded-lg font-body text-sm transition-all"
                >
                  Logout
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-full px-6 py-8">
        <div className={`grid ${showYoga ? 'grid-cols-2' : 'grid-cols-1'} gap-6`}>
          {/* Chat Section */}
          <div className="bg-white/60 backdrop-blur-xl rounded-2xl shadow-lg border border-white/40 overflow-hidden flex flex-col" style={{ height: 'calc(100vh - 160px)' }}>
            {/* Chat Header */}
            <div className="px-6 py-4 border-b border-sage-light/30 bg-gradient-to-r from-sage-light/40 to-white/50">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 bg-sage-light rounded-full flex items-center justify-center">
                    <svg className="w-5 h-5 text-sage" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                    </svg>
                  </div>
                  <h2 className="font-heading font-semibold text-lg text-gray-800">Emotional Support Chat</h2>
                </div>
                <div className="flex items-center space-x-2">
                  <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-gray-400'}`} />
                  <span className="text-sm text-gray-700 font-body">{isConnected ? 'Connected' : 'Disconnected'}</span>
                </div>
              </div>
            </div>

            {/* Messages */}
            <div 
              ref={chatContainerRef}
              className="flex-1 overflow-y-auto px-6 py-4 space-y-4 chat-container"
              data-testid="chat-messages-container"
            >
              {messages.map((message, index) => (
                <div key={index} className="message-enter">
                  {message.role === 'assistant' && (
                    <div className="flex justify-start">
                      <div className="max-w-[85%] bg-gray-100 text-gray-800 px-5 py-3 rounded-2xl shadow-sm">
                        <p className="font-body text-sm leading-relaxed">{message.content}</p>
                      </div>
                    </div>
                  )}
                  {message.role === 'user' && (
                    <div className="flex justify-end">
                      <div className="max-w-[85%] bg-gray-700 text-white px-5 py-3 rounded-2xl shadow-sm">
                        <p className="font-body text-sm leading-relaxed">{message.content}</p>
                      </div>
                    </div>
                  )}
                  {message.role === 'suggestion' && (
                    <div className="flex justify-start">
                      <div className="max-w-[85%] bg-purple-50 border border-purple-200 text-gray-800 px-5 py-3 rounded-2xl shadow-sm">
                        <div className="flex items-start space-x-2">
                          <span className="text-xl">💜</span>
                          <p className="font-body text-sm leading-relaxed">{message.content}</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ))}

              {isLoading && (
                <div className="flex justify-start message-enter">
                  <div className="bg-gray-100 text-gray-800 px-5 py-3 rounded-2xl shadow-sm">
                    <div className="flex items-center space-x-2">
                      <Loader2 className="w-4 h-4 animate-spin text-sage" />
                      <span className="font-body text-sm text-gray-600">EmoCare is thinking...</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Input */}
            <div className="px-6 py-4 border-t border-sage-light/30 bg-sage-light/20">
              <form onSubmit={handleSendMessage} className="flex items-center space-x-3">
                <input
                  type="text"
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  placeholder="Share your feelings..."
                  data-testid="chat-input"
                  className="flex-1 px-4 py-3 bg-white/80 border border-sage-light rounded-lg focus:outline-none focus:ring-2 focus:ring-sage focus:border-transparent font-body text-sm"
                  disabled={isLoading}
                />
                <button
                  type="submit"
                  data-testid="send-message-button"
                  disabled={isLoading || !inputMessage.trim()}
                  className="p-3 rounded-lg bg-sage hover:bg-sage-dark text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
                >
                  <Send className="w-5 h-5" />
                </button>
              </form>
            </div>
          </div>

          {/* Yoga Poses Section */}
          {showYoga && (
            <div className="bg-white/60 backdrop-blur-xl rounded-2xl shadow-lg border border-white/40 overflow-hidden" style={{ height: 'calc(100vh - 160px)' }}>
              <YogaPoses emotion={currentEmotion} onClose={() => setShowYoga(false)} />
            </div>
          )}
        </div>

        {/* Emotional Analysis */}
        {currentEmotion && (
          <div className="mt-6 bg-white/60 backdrop-blur-xl rounded-2xl shadow-lg border border-white/40 p-6">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-sage-light rounded-full flex items-center justify-center">
                <svg className="w-6 h-6 text-sage" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
              </div>
              <h3 className="font-heading font-semibold text-lg text-gray-800">Emotional Analysis</h3>
            </div>
            <div className="mt-4">
              <div className="inline-flex items-center space-x-2 px-4 py-2 bg-sage-light/40 rounded-full">
                <span className="text-xl">{getEmotionEmoji(currentEmotion)}</span>
                <span className="font-body font-medium text-sage capitalize">{currentEmotion}</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Breathing Exercise Modal */}
      {showBreathing && <BreathingExercise onClose={() => setShowBreathing(false)} />}
      
      {/* Music Player */}
      <MusicPlayer 
        isOpen={showMusic} 
        onClose={() => setShowMusic(false)} 
        currentEmotion={currentEmotion}
      />
    </div>
  );
};

export default Chat;
