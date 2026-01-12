import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, Activity, TrendingUp, AlertCircle, CheckCircle, Brain, Calendar, Download } from 'lucide-react';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const mentalHealthCategories = [
  {
    id: 'sleep',
    name: 'Sleep Quality',
    icon: '😴',
    scale: { min: 1, max: 10, labels: ['Very Poor', 'Excellent'] }
  },
  {
    id: 'stress',
    name: 'Stress Level',
    icon: '😰',
    scale: { min: 1, max: 10, labels: ['No Stress', 'Extremely Stressed'] }
  },
  {
    id: 'anxiety',
    name: 'Anxiety',
    icon: '😨',
    scale: { min: 1, max: 10, labels: ['Calm', 'Very Anxious'] }
  },
  {
    id: 'depression',
    name: 'Mood/Depression',
    icon: '😔',
    scale: { min: 1, max: 10, labels: ['Very Low', 'Very High'] }
  },
  {
    id: 'energy',
    name: 'Energy Level',
    icon: '⚡',
    scale: { min: 1, max: 10, labels: ['Exhausted', 'Energized'] }
  },
  {
    id: 'social',
    name: 'Social Connection',
    icon: '👥',
    scale: { min: 1, max: 10, labels: ['Isolated', 'Connected'] }
  }
];

const MentalHealthTracker = ({ user, onLogout }) => {
  const navigate = useNavigate();
  const [scores, setScores] = useState({});
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [trackingHistory, setTrackingHistory] = useState([]);
  const [insights, setInsights] = useState(null);
  const [isExporting, setIsExporting] = useState(false);

  useEffect(() => {
    fetchTrackingHistory();
    fetchInsights();
  }, [user.id]);

  const fetchTrackingHistory = async () => {
    try {
      const response = await axios.get(`${API}/mental-health/${user.id}`);
      setTrackingHistory(response.data.entries || []);
    } catch (error) {
      console.error('Failed to fetch tracking history:', error);
    }
  };

  const fetchInsights = async () => {
    try {
      const response = await axios.get(`${API}/mental-health/insights/${user.id}`);
      setInsights(response.data);
    } catch (error) {
      console.error('Failed to fetch insights:', error);
    }
  };

  const handleScoreChange = (category, value) => {
    setScores(prev => ({ ...prev, [category]: value }));
  };

  const handleSubmit = async () => {
    if (Object.keys(scores).length === 0) {
      toast.error('Please rate at least one category');
      return;
    }

    setIsSubmitting(true);
    try {
      await axios.post(`${API}/mental-health`, {
        user_id: user.id,
        scores: scores,
        notes: notes
      });

      toast.success('Mental health check-in recorded!');
      setScores({});
      setNotes('');
      fetchTrackingHistory();
      fetchInsights();
    } catch (error) {
      console.error('Failed to submit:', error);
      toast.error('Failed to save check-in');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleExportPDF = async () => {
    setIsExporting(true);
    try {
      const response = await axios.get(`${API}/mental-health/export/${user.id}`, {
        responseType: 'blob'
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `EmoCare_Report_${new Date().toISOString().split('T')[0]}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      
      toast.success('PDF report downloaded!');
    } catch (error) {
      console.error('Failed to export PDF:', error);
      toast.error('Failed to download report');
    } finally {
      setIsExporting(false);
    }
  };

  const getScoreColor = (score) => {
    if (score >= 8) return 'text-green-600 bg-green-100';
    if (score >= 5) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  const getAlertLevel = () => {
    if (!insights) return null;
    const avgScore = insights.average_score;
    if (avgScore >= 7) return { level: 'good', icon: CheckCircle, color: 'green', message: 'Your mental health is in good shape' };
    if (avgScore >= 4) return { level: 'moderate', icon: AlertCircle, color: 'yellow', message: 'Consider some self-care activities' };
    return { level: 'concern', icon: AlertCircle, color: 'red', message: 'Consider speaking with a professional' };
  };

  const alert = getAlertLevel();

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#D4E7E1] via-[#E8F4F0] to-[#C9E4DE]">
      <header className="bg-[#2C5F4F] text-white">
        <div className="max-w-full px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <button
                onClick={() => navigate('/dashboard')}
                className="p-2 hover:bg-white/10 rounded-lg transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                <Activity className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-heading font-semibold">Mental Health Tracker</span>
            </div>
            
            <div className="flex items-center space-x-3">
              <button
                onClick={handleExportPDF}
                disabled={isExporting || !insights || insights.total_entries === 0}
                className="px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg font-body transition-all flex items-center space-x-2 disabled:opacity-50"
                data-testid="export-pdf-button"
              >
                <Download className="w-4 h-4" />
                <span>{isExporting ? 'Exporting...' : 'Export PDF'}</span>
              </button>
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
        {alert && insights && (
          <div className={`mb-6 bg-${alert.color}-50 border border-${alert.color}-200 rounded-2xl p-4 flex items-center space-x-3`}>
            <alert.icon className={`w-6 h-6 text-${alert.color}-600`} />
            <div className="flex-1">
              <h3 className={`font-body font-semibold text-${alert.color}-800`}>{alert.message}</h3>
              <p className={`text-sm text-${alert.color}-700 font-body`}>
                Your average mental health score: {insights.average_score.toFixed(1)}/10
              </p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white/60 backdrop-blur-xl rounded-2xl shadow-lg border border-white/40 p-6">
            <div className="flex items-center space-x-2 mb-6">
              <Brain className="w-6 h-6 text-sage" />
              <h2 className="font-heading font-bold text-xl text-gray-800">Today's Check-in</h2>
            </div>

            <div className="space-y-6">
              {mentalHealthCategories.map((category) => (
                <div key={category.id} className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <span className="text-2xl">{category.icon}</span>
                      <span className="font-body font-semibold text-gray-800">{category.name}</span>
                    </div>
                    {scores[category.id] && (
                      <span className={`px-3 py-1 rounded-full text-sm font-body font-medium ${getScoreColor(scores[category.id])}`}>
                        {scores[category.id]}/10
                      </span>
                    )}
                  </div>
                  
                  <input
                    type="range"
                    min="1"
                    max="10"
                    value={scores[category.id] || 5}
                    onChange={(e) => handleScoreChange(category.id, parseInt(e.target.value))}
                    className="w-full h-2 bg-sage-light/30 rounded-full appearance-none cursor-pointer accent-sage"
                  />
                  
                  <div className="flex justify-between text-xs text-gray-600 font-body">
                    <span>{category.scale.labels[0]}</span>
                    <span>{category.scale.labels[1]}</span>
                  </div>
                </div>
              ))}

              <div>
                <label className="block text-sm font-body font-medium text-gray-700 mb-2">
                  Additional Notes (optional)
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="How are you feeling today? Any specific concerns?"
                  rows="3"
                  className="w-full px-4 py-3 bg-sage-light/30 border border-sage-light rounded-xl focus:outline-none focus:ring-2 focus:ring-sage font-body text-sm resize-none"
                />
              </div>

              <button
                onClick={handleSubmit}
                disabled={isSubmitting || Object.keys(scores).length === 0}
                className="w-full bg-sage hover:bg-sage-dark text-white rounded-full px-6 py-3 font-body font-semibold transition-all shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? 'Saving...' : 'Save Check-in'}
              </button>
            </div>
          </div>

          <div className="space-y-6">
            {insights && (
              <div className="bg-white/60 backdrop-blur-xl rounded-2xl shadow-lg border border-white/40 p-6">
                <div className="flex items-center space-x-2 mb-4">
                  <TrendingUp className="w-5 h-5 text-sage" />
                  <h3 className="font-heading font-semibold text-lg text-gray-800">Your Insights</h3>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-sage-light/20 rounded-xl p-4">
                    <div className="text-2xl font-heading font-bold text-sage">{insights.total_entries}</div>
                    <div className="text-sm font-body text-gray-700">Total Check-ins</div>
                  </div>
                  <div className="bg-sage-light/20 rounded-xl p-4">
                    <div className="text-2xl font-heading font-bold text-sage">{insights.average_score.toFixed(1)}</div>
                    <div className="text-sm font-body text-gray-700">Average Score</div>
                  </div>
                </div>

                {insights.trends && insights.trends.length > 0 && (
                  <div className="mt-4 space-y-2">
                    <h4 className="font-body font-semibold text-gray-800 text-sm">Trends:</h4>
                    {insights.trends.map((trend, idx) => (
                      <div key={idx} className="flex items-start space-x-2 text-sm font-body text-gray-700">
                        <span>•</span>
                        <span>{trend}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="bg-white/60 backdrop-blur-xl rounded-2xl shadow-lg border border-white/40 p-6">
              <div className="flex items-center space-x-2 mb-4">
                <Calendar className="w-5 h-5 text-sage" />
                <h3 className="font-heading font-semibold text-lg text-gray-800">Recent Check-ins</h3>
              </div>

              <div className="space-y-3 max-h-96 overflow-y-auto">
                {trackingHistory.length === 0 ? (
                  <div className="text-center py-8 text-gray-500 font-body">
                    No check-ins yet. Start tracking your mental health today!
                  </div>
                ) : (
                  trackingHistory.slice(0, 5).map((entry, idx) => (
                    <div key={idx} className="bg-sage-light/10 rounded-xl p-4 border border-sage-light/30">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-body text-gray-600">
                          {new Date(entry.timestamp).toLocaleDateString('en-US', { 
                            month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' 
                          })}
                        </span>
                        <span className="font-body font-semibold text-sage">
                          Avg: {(Object.values(entry.scores).reduce((a, b) => a + b, 0) / Object.values(entry.scores).length).toFixed(1)}/10
                        </span>
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        {Object.entries(entry.scores).map(([key, value]) => (
                          <div key={key} className="text-center">
                            <div className="text-xs font-body text-gray-600 capitalize">{key}</div>
                            <div className={`text-sm font-body font-semibold ${getScoreColor(value)}`}>{value}</div>
                          </div>
                        ))}
                      </div>
                      {entry.notes && (
                        <p className="mt-2 text-sm font-body text-gray-700 italic">"{entry.notes}"</p>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MentalHealthTracker;
