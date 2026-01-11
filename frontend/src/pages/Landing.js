import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, Heart, Brain } from 'lucide-react';

const Landing = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-sage-light to-cream pt-16">
      {/* Leaf decorations */}
      <svg className="leaf-decoration leaf-1" viewBox="0 0 100 100" fill="#4A7C59">
        <path d="M50,10 Q80,30 80,60 Q80,90 50,90 Q30,80 20,60 Q20,30 50,10" />
      </svg>
      <svg className="leaf-decoration leaf-2" viewBox="0 0 100 100" fill="#4A7C59">
        <path d="M50,10 Q80,30 80,60 Q80,90 50,90 Q30,80 20,60 Q20,30 50,10" />
      </svg>
      <svg className="leaf-decoration leaf-3" viewBox="0 0 100 100" fill="#4A7C59">
        <path d="M50,10 Q80,30 80,60 Q80,90 50,90 Q30,80 20,60 Q20,30 50,10" />
      </svg>

      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Left content */}
          <div className="space-y-8 fade-in">
            <div className="inline-block px-4 py-2 bg-white rounded-full shadow-sm">
              <span className="text-sage font-body font-medium text-sm">Your Safe Space for Emotional Wellness</span>
            </div>
            
            <h1 className="font-heading font-light text-4xl sm:text-5xl lg:text-6xl text-[#2D3748] tracking-tight leading-tight">
              Find Peace with
              <span className="block font-bold text-sage mt-2">EmoCare</span>
            </h1>
            
            <p className="text-lg text-[#718096] leading-relaxed font-body max-w-xl">
              Your compassionate AI companion for emotional support. Share your thoughts, track your moods, and receive empathetic guidance powered by advanced sentiment analysis.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4">
              <button
                onClick={() => navigate('/chat')}
                data-testid="start-chat-button"
                className="bg-sage hover:bg-sage-dark text-white rounded-full px-8 py-4 font-body font-semibold transition-all duration-300 hover:shadow-xl hover:-translate-y-1 shadow-[0_4px_20px_-2px_rgba(74,124,89,0.3)]"
              >
                Start Chatting
              </button>
              
              <button
                onClick={() => navigate('/mood-journal')}
                data-testid="explore-mood-journal-button"
                className="bg-sage-light text-sage hover:bg-[#D1E9E4] rounded-full px-8 py-4 font-body font-semibold transition-all duration-300"
              >
                Explore Mood Journal
              </button>
            </div>
          </div>

          {/* Right content - Feature cards */}
          <div className="grid grid-cols-1 gap-6 slide-up" style={{animationDelay: '0.2s'}}>
            <div className="bg-white rounded-3xl p-8 shadow-[0_2px_10px_-1px_rgba(0,0,0,0.05)] border border-[#E2E8F0]/50 hover:shadow-[0_4px_20px_-2px_rgba(74,124,89,0.1)] transition-all duration-300">
              <div className="w-14 h-14 rounded-full bg-sage-light flex items-center justify-center mb-4">
                <Brain className="w-7 h-7 text-sage" />
              </div>
              <h3 className="font-heading font-bold text-xl text-[#2D3748] mb-3">AI-Powered Support</h3>
              <p className="text-[#718096] font-body leading-relaxed">
                Experience empathetic conversations with GPT-5.2, designed to understand and support your emotional journey.
              </p>
            </div>

            <div className="bg-white rounded-3xl p-8 shadow-[0_2px_10px_-1px_rgba(0,0,0,0.05)] border border-[#E2E8F0]/50 hover:shadow-[0_4px_20px_-2px_rgba(74,124,89,0.1)] transition-all duration-300">
              <div className="w-14 h-14 rounded-full bg-sage-light flex items-center justify-center mb-4">
                <Sparkles className="w-7 h-7 text-sage" />
              </div>
              <h3 className="font-heading font-bold text-xl text-[#2D3748] mb-3">Real-Time Sentiment Analysis</h3>
              <p className="text-[#718096] font-body leading-relaxed">
                BERT-powered sentiment analysis understands your emotions as you share, providing contextual support.
              </p>
            </div>

            <div className="bg-white rounded-3xl p-8 shadow-[0_2px_10px_-1px_rgba(0,0,0,0.05)] border border-[#E2E8F0]/50 hover:shadow-[0_4px_20px_-2px_rgba(74,124,89,0.1)] transition-all duration-300">
              <div className="w-14 h-14 rounded-full bg-sage-light flex items-center justify-center mb-4">
                <Heart className="w-7 h-7 text-sage" />
              </div>
              <h3 className="font-heading font-bold text-xl text-[#2D3748] mb-3">Mood Journaling</h3>
              <p className="text-[#718096] font-body leading-relaxed">
                Track your emotional patterns over time with our intuitive mood journal feature.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Trust section */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-center fade-in" style={{animationDelay: '0.4s'}}>
        <div className="bg-white/70 backdrop-blur-xl rounded-3xl p-12 border border-white/40 shadow-sm">
          <p className="text-[#718096] font-body text-lg leading-relaxed">
            EmoCare provides a safe, non-judgmental space for your thoughts and feelings. Your conversations are private, and our AI is designed with empathy at its core.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Landing;
