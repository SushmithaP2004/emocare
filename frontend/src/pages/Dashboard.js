import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, TrendingUp, TrendingDown, Minus, Brain, Calendar, Sparkles } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Dashboard = ({ user, onLogout }) => {
  const navigate = useNavigate();
  const [insights, setInsights] = useState(null);
  const [recentMoods, setRecentMoods] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, [user.id]);

  const fetchDashboardData = async () => {
    try {
      setIsLoading(true);
      
      const [insightsRes, moodsRes] = await Promise.all([
        axios.get(`${API}/mood-insights/${user.id}?days=30`),
        axios.get(`${API}/mood-journal/${user.id}?limit=7`)
      ]);
      
      setInsights(insightsRes.data);
      setRecentMoods(moodsRes.data.entries);
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getTrendIcon = (trend) => {
    if (trend === 'improving') return <TrendingUp className="w-5 h-5 text-green-500" />;
    if (trend === 'declining') return <TrendingDown className="w-5 h-5 text-red-500" />;
    return <Minus className="w-5 h-5 text-gray-500" />;
  };

  const getTrendColor = (trend) => {
    if (trend === 'improving') return 'text-green-600 bg-green-50';
    if (trend === 'declining') return 'text-red-600 bg-red-50';
    return 'text-gray-600 bg-gray-50';
  };

  const getMoodColor = (mood) => {
    const colors = {
      happy: '#68D391',
      calm: '#4A7C59',
      neutral: '#A0AEC0',
      anxious: '#F6AD55',
      sad: '#FC8181',
      stressed: '#718096'
    };
    return colors[mood] || '#A0AEC0';
  };

  const getMoodEmoji = (mood) => {
    const emojis = {
      happy: '😊',
      calm: '😌',
      neutral: '😐',
      anxious: '😰',
      sad: '😢',
      stressed: '☁️'
    };
    return emojis[mood] || '😐';
  };

  const formatDate = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric'
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#E8EDE9] flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-sage rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
            <Brain className="w-8 h-8 text-white" />
          </div>
          <p className="text-gray-600 font-body">Loading your insights...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#E8EDE9]">
      {/* Header */}
      <header className="bg-[#2C5F4F] text-white">
        <div className="max-w-full px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <button
                onClick={() => navigate('/chat')}
                className="p-2 hover:bg-white/10 rounded-lg transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                <Brain className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-heading font-semibold">Your Emotional Journey</span>
            </div>
            
            <div className="flex items-center space-x-2">
              <div className="text-sm font-body text-white/90">{user.name || user.username}</div>
              <button
                onClick={onLogout}
                className="px-3 py-2 bg-white/10 hover:bg-white/20 rounded-lg font-body text-sm transition-all"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="font-heading font-bold text-3xl text-gray-800 mb-2">
            Welcome back, {user.name || user.username}! 👋
          </h1>
          <p className="text-gray-600 font-body">Here's your emotional wellness overview for the past 30 days</p>
        </div>

        {insights && insights.total_entries > 0 ? (
          <>
            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              {/* Most Common Mood */}
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-heading font-semibold text-gray-800">Most Common Mood</h3>
                  <span className="text-3xl">{getMoodEmoji(insights.most_common_mood)}</span>
                </div>
                <div className="text-3xl font-heading font-bold capitalize" style={{ color: getMoodColor(insights.most_common_mood) }}>
                  {insights.most_common_mood}
                </div>
                <p className="text-sm text-gray-600 font-body mt-2">
                  {insights.total_entries} total entries
                </p>
              </div>

              {/* Average Intensity */}
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-heading font-semibold text-gray-800">Average Intensity</h3>
                  <Calendar className="w-6 h-6 text-sage" />
                </div>
                <div className="text-3xl font-heading font-bold text-sage">
                  {insights.average_intensity}/5
                </div>
                <p className="text-sm text-gray-600 font-body mt-2">
                  Your emotional intensity level
                </p>
              </div>

              {/* Trend */}
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-heading font-semibold text-gray-800">Emotional Trend</h3>
                  {getTrendIcon(insights.trend)}
                </div>
                <div className={`inline-flex items-center px-3 py-1 rounded-full font-body font-semibold capitalize ${getTrendColor(insights.trend)}`}>
                  {insights.trend}
                </div>
                <p className="text-sm text-gray-600 font-body mt-2">
                  Compared to previous period
                </p>
              </div>
            </div>

            {/* Mood Distribution */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200 mb-8">
              <div className="flex items-center space-x-2 mb-6">
                <Sparkles className="w-5 h-5 text-sage" />
                <h3 className="font-heading font-semibold text-lg text-gray-800">Mood Distribution</h3>
              </div>
              
              <div className="space-y-4">
                {Object.entries(insights.mood_distribution).map(([mood, count]) => {
                  const percentage = (count / insights.total_entries) * 100;
                  return (
                    <div key={mood} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <span className="text-xl">{getMoodEmoji(mood)}</span>
                          <span className="font-body capitalize text-gray-700">{mood}</span>
                        </div>
                        <span className="font-body text-sm text-gray-600">{count} times ({percentage.toFixed(0)}%)</span>
                      </div>
                      <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden">
                        <div 
                          className="h-full rounded-full transition-all duration-500"
                          style={{ 
                            width: `${percentage}%`,
                            backgroundColor: getMoodColor(mood)
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* AI Insights */}
            {insights.patterns && insights.patterns.length > 0 && (
              <div className="bg-gradient-to-br from-sage-light to-white rounded-2xl p-6 shadow-sm border border-sage-light/50 mb-8">
                <div className="flex items-center space-x-2 mb-4">
                  <Brain className="w-5 h-5 text-sage" />
                  <h3 className="font-heading font-semibold text-lg text-gray-800">AI-Powered Insights</h3>
                </div>
                <div className="space-y-3">
                  {insights.patterns.map((pattern, idx) => (
                    <div key={idx} className="flex items-start space-x-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-sage mt-2" />
                      <p className="font-body text-gray-700">{pattern}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Recent Mood Timeline */}
            {recentMoods.length > 0 && (
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
                <h3 className="font-heading font-semibold text-lg text-gray-800 mb-6">Recent Mood Timeline</h3>
                <div className="space-y-3">
                  {recentMoods.map((entry, idx) => (
                    <div 
                      key={entry.id}
                      className="flex items-center space-x-4 p-3 bg-gradient-to-r from-gray-50 to-white rounded-xl hover:shadow-sm transition-all"
                    >
                      <div className="text-2xl">{getMoodEmoji(entry.mood)}</div>
                      <div className="flex-1">
                        <div className="flex items-center space-x-2">
                          <span className="font-body font-semibold capitalize text-gray-800">{entry.mood}</span>
                          <div className="flex items-center space-x-0.5">
                            {Array.from({ length: entry.intensity }).map((_, i) => (
                              <div key={i} className="w-1.5 h-1.5 rounded-full bg-sage" />
                            ))}
                          </div>
                        </div>
                        {entry.notes && (
                          <p className="text-sm text-gray-600 font-body mt-1">{entry.notes}</p>
                        )}
                      </div>
                      <span className="text-xs text-gray-500 font-body">{formatDate(entry.timestamp)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        ) : (
          /* Empty State */
          <div className="bg-white rounded-2xl p-12 shadow-sm border border-gray-200 text-center">
            <div className="w-20 h-20 bg-sage-light rounded-full flex items-center justify-center mx-auto mb-4">
              <Calendar className="w-10 h-10 text-sage" />
            </div>
            <h3 className="font-heading font-bold text-xl text-gray-800 mb-2">Start Your Journey</h3>
            <p className="text-gray-600 font-body mb-6 max-w-md mx-auto">
              Track your moods to see personalized insights and patterns. Your emotional wellness dashboard will appear here.
            </p>
            <button
              onClick={() => navigate('/mood-journal')}
              className="bg-sage hover:bg-sage-dark text-white rounded-full px-6 py-3 font-body font-semibold transition-all inline-flex items-center space-x-2"
            >
              <span>Create Your First Entry</span>
              <span>→</span>
            </button>
          </div>
        )}

        {/* Quick Actions */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            onClick={() => navigate('/chat')}
            className="bg-white hover:shadow-md rounded-xl p-4 border border-gray-200 transition-all text-left"
          >
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-sage-light rounded-lg flex items-center justify-center">
                <span className="text-xl">💬</span>
              </div>
              <div>
                <div className="font-body font-semibold text-gray-800">Chat with EmoCare</div>
                <div className="text-sm text-gray-600 font-body">Get emotional support</div>
              </div>
            </div>
          </button>
          
          <button
            onClick={() => navigate('/mood-journal')}
            className="bg-white hover:shadow-md rounded-xl p-4 border border-gray-200 transition-all text-left"
          >
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-sage-light rounded-lg flex items-center justify-center">
                <span className="text-xl">📖</span>
              </div>
              <div>
                <div className="font-body font-semibold text-gray-800">Mood Journal</div>
                <div className="text-sm text-gray-600 font-body">Track your emotions</div>
              </div>
            </div>
          </button>
          
          <button
            onClick={() => navigate('/chat')}
            className="bg-white hover:shadow-md rounded-xl p-4 border border-gray-200 transition-all text-left"
          >
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-sage-light rounded-lg flex items-center justify-center">
                <span className="text-xl">🧘</span>
              </div>
              <div>
                <div className="font-body font-semibold text-gray-800">Yoga & Breathing</div>
                <div className="text-sm text-gray-600 font-body">Find your calm</div>
              </div>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
