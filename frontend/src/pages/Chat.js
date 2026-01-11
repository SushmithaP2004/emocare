import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Send, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Chat = () => {
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId, setSessionId] = useState(null);
  const [currentSentiment, setCurrentSentiment] = useState(null);
  const chatContainerRef = useRef(null);

  useEffect(() => {
    // Generate session ID on mount
    const newSessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    setSessionId(newSessionId);
  }, []);

  useEffect(() => {
    // Scroll to bottom when messages change
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    
    if (!inputMessage.trim() || isLoading) return;

    const userMessage = inputMessage.trim();
    setInputMessage('');
    
    // Add user message to UI immediately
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
        session_id: sessionId
      });

      const { response: aiResponse, sentiment, sentiment_score } = response.data;
      
      // Update sentiment indicator
      setCurrentSentiment({ sentiment, score: sentiment_score });

      // Add AI response to messages
      const aiMessage = {
        role: 'assistant',
        content: aiResponse,
        timestamp: new Date().toISOString()
      };
      
      setMessages(prev => [...prev, aiMessage]);
      
    } catch (error) {
      console.error('Chat error:', error);
      toast.error('Failed to send message. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const getSentimentColor = () => {
    if (!currentSentiment) return 'border-sage-light';
    return currentSentiment.sentiment === 'positive' 
      ? 'border-[#68D391]' 
      : 'border-[#FC8181]';
  };

  const getSentimentGlow = () => {
    if (!currentSentiment) return '';
    return currentSentiment.sentiment === 'positive' 
      ? 'sentiment-positive' 
      : 'sentiment-negative';
  };

  return (
    <div className="min-h-screen bg-cream pt-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 h-[calc(100vh-4rem)] flex flex-col">
        {/* Header */}
        <div className="mb-6">
          <h1 className="font-heading font-light text-3xl sm:text-4xl text-[#2D3748] tracking-tight">
            Chat with <span className="font-bold text-sage">EmoCare</span>
          </h1>
          <p className="text-[#718096] font-body mt-2">
            Share your thoughts and feelings. I'm here to listen and support you.
          </p>
          
          {currentSentiment && (
            <div className="mt-4 inline-flex items-center space-x-2 px-4 py-2 bg-white rounded-full shadow-sm">
              <div className={`w-3 h-3 rounded-full ${
                currentSentiment.sentiment === 'positive' ? 'bg-[#68D391]' : 'bg-[#FC8181]'
              }`} />
              <span className="text-sm font-body text-[#718096]">
                Current sentiment: <span className="font-semibold text-[#2D3748] capitalize">{currentSentiment.sentiment}</span>
              </span>
            </div>
          )}
        </div>

        {/* Chat messages */}
        <div 
          ref={chatContainerRef}
          className="flex-1 overflow-y-auto space-y-4 mb-4 chat-container"
          data-testid="chat-messages-container"
        >
          {messages.length === 0 && (
            <div className="flex items-center justify-center h-full">
              <div className="text-center space-y-4">
                <div className="w-20 h-20 rounded-full bg-sage-light flex items-center justify-center mx-auto">
                  <span className="text-4xl">🌿</span>
                </div>
                <p className="text-[#718096] font-body">
                  Start a conversation. How are you feeling today?
                </p>
              </div>
            </div>
          )}

          {messages.map((message, index) => (
            <div
              key={index}
              className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'} message-enter`}
              data-testid={`chat-message-${message.role}`}
            >
              <div
                className={`max-w-[75%] px-6 py-3 rounded-2xl shadow-sm ${
                  message.role === 'user'
                    ? 'bg-sage text-white rounded-tr-sm'
                    : 'bg-white text-[#2D3748] border border-[#E2E8F0] rounded-tl-sm'
                }`}
              >
                <p className="font-body leading-relaxed whitespace-pre-wrap">{message.content}</p>
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex justify-start message-enter">
              <div className="bg-white text-[#2D3748] border border-[#E2E8F0] rounded-2xl rounded-tl-sm px-6 py-3 shadow-sm">
                <div className="flex items-center space-x-2">
                  <Loader2 className="w-4 h-4 animate-spin text-sage" />
                  <span className="font-body text-[#718096]">EmoCare is thinking...</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Input form */}
        <form onSubmit={handleSendMessage} className="relative">
          <div className={`bg-white rounded-2xl border-2 transition-all duration-300 shadow-[0_2px_10px_-1px_rgba(0,0,0,0.05)] ${getSentimentColor()} ${getSentimentGlow()}`}>
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder="Type your message here..."
              data-testid="chat-input"
              className="w-full px-6 py-4 pr-14 bg-transparent border-none focus:outline-none focus:ring-0 font-body text-[#2D3748] placeholder:text-[#A0AEC0] rounded-2xl"
              disabled={isLoading}
            />
            <button
              type="submit"
              data-testid="send-message-button"
              disabled={isLoading || !inputMessage.trim()}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 w-10 h-10 rounded-full bg-sage hover:bg-sage-dark text-white flex items-center justify-center transition-all duration-300 hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-sage"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Chat;
