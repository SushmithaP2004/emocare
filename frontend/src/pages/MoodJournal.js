import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'sonner';
import { Smile, Frown, Meh, Cloud, Zap, Heart, ArrowLeft } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const moodOptions = [
  { value: 'happy', label: 'Happy', icon: Smile, color: '#68D391' },
  { value: 'calm', label: 'Calm', icon: Heart, color: '#4A7C59' },
  { value: 'neutral', label: 'Neutral', icon: Meh, color: '#A0AEC0' },
  { value: 'anxious', label: 'Anxious', icon: Zap, color: '#F6AD55' },
  { value: 'sad', label: 'Sad', icon: Frown, color: '#FC8181' },
  { value: 'stressed', label: 'Stressed', icon: Cloud, color: '#718096' },
];

const MoodJournal = ({ user, onLogout }) => {
  const navigate = useNavigate();
  const [selectedMood, setSelectedMood] = useState('');
  const [intensity, setIntensity] = useState(3);
  const [notes, setNotes] = useState('');
  const [entries, setEntries] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    fetchEntries();
  }, []);

  const fetchEntries = async () => {
    try {
      const response = await axios.get(`${API}/mood-journal/${user.id}`);
      setEntries(response.data.entries);
    } catch (error) {
      console.error('Failed to fetch mood entries:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!selectedMood) {
      toast.error('Please select a mood');
      return;
    }

    setIsLoading(true);

    try {
      await axios.post(`${API}/mood-journal`, {
        user_id: user.id,
        mood: selectedMood,
        intensity: intensity,
        notes: notes || null
      });

      toast.success('Mood entry saved!');
      
      setSelectedMood('');
      setIntensity(3);
      setNotes('');
      
      fetchEntries();
    } catch (error) {
      console.error('Failed to save mood entry:', error);
      toast.error('Failed to save mood entry');
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getMoodIcon = (mood) => {
    const moodOption = moodOptions.find(m => m.value === mood);
    if (!moodOption) return null;
    const Icon = moodOption.icon;
    return <Icon className="w-6 h-6" style={{ color: moodOption.color }} />;
  };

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
                <svg className="w-6 h-6 text-white" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M17 8C8 10 5.9 16.17 3.82 21.34l1.89.66.54-2c1.67.48 3.35.82 5.05.82C16.3 21 21 16.3 21 11.23c0-2-1.18-3.76-3.08-4.65-1.41-2.5-4.17-4.58-7.42-4.58-2.42 0-4.64 1.04-6.17 2.7 1.57-1.06 3.44-1.7 5.46-1.7 3.36 0 6.24 1.73 7.92 4.34.65-.1 1.32-.14 2-.14 1.62 0 3.18.39 4.54 1.09z"/>
                </svg>
              </div>
              <span className="text-xl font-heading font-semibold">Emocare - Mood Journal</span>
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

      <div className="max-w-6xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Entry form */}
          <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-200">
            <h2 className="font-heading font-bold text-2xl text-gray-800 mb-6">How are you feeling?</h2>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Mood selection */}
              <div>
                <label className="block text-sm font-body font-medium text-gray-700 mb-3">
                  Select your mood
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {moodOptions.map((mood) => {
                    const Icon = mood.icon;
                    return (
                      <button
                        key={mood.value}
                        type="button"
                        data-testid={`mood-selector-${mood.value}`}
                        onClick={() => setSelectedMood(mood.value)}
                        className={`p-4 rounded-2xl border-2 transition-all duration-300 flex flex-col items-center space-y-2 ${
                          selectedMood === mood.value
                            ? 'border-sage bg-sage-light shadow-md'
                            : 'border-gray-200 hover:border-sage-light'
                        }`}
                      >
                        <Icon className="w-8 h-8" style={{ color: mood.color }} />
                        <span className="text-sm font-body font-medium text-gray-800">{mood.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Intensity slider */}
              <div>
                <label className="block text-sm font-body font-medium text-gray-700 mb-3">
                  Intensity: <span className="text-sage font-bold">{intensity}/5</span>
                </label>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={intensity}
                  data-testid="intensity-slider"
                  onChange={(e) => setIntensity(parseInt(e.target.value))}
                  className="w-full h-2 bg-sage-light rounded-full appearance-none cursor-pointer accent-sage"
                />
              </div>

              {/* Notes */}
              <div>
                <label className="block text-sm font-body font-medium text-gray-700 mb-3">
                  Notes (optional)
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  data-testid="mood-notes-textarea"
                  placeholder="Share more about how you're feeling..."
                  rows="4"
                  className="w-full px-4 py-3 bg-white border border-gray-300 focus:border-sage focus:ring-2 focus:ring-sage/20 rounded-xl font-body text-gray-800 placeholder:text-gray-400 transition-all resize-none"
                />
              </div>

              <button
                type="submit"
                data-testid="save-mood-entry-button"
                disabled={isLoading || !selectedMood}
                className="w-full bg-sage hover:bg-sage-dark text-white rounded-full px-8 py-4 font-body font-semibold transition-all duration-300 hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? 'Saving...' : 'Save Entry'}
              </button>
            </form>
          </div>

          {/* Entries history */}
          <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-200">
            <h2 className="font-heading font-bold text-2xl text-gray-800 mb-6">Recent Entries</h2>
            
            <div className="space-y-4 max-h-[600px] overflow-y-auto" data-testid="mood-entries-list">
              {entries.length === 0 ? (
                <div className="text-center py-12">
                  <div className="w-20 h-20 rounded-full bg-sage-light flex items-center justify-center mx-auto mb-4">
                    <Heart className="w-10 h-10 text-sage" />
                  </div>
                  <p className="text-gray-500 font-body">No entries yet. Start tracking your mood!</p>
                </div>
              ) : (
                entries.map((entry) => (
                  <div
                    key={entry.id}
                    data-testid="mood-entry"
                    className="p-4 bg-gradient-to-br from-sage-light/20 to-white rounded-2xl border border-gray-200 hover:border-sage-light hover:shadow-sm transition-all duration-300"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center space-x-3">
                        {getMoodIcon(entry.mood)}
                        <div>
                          <p className="font-body font-semibold text-gray-800 capitalize">{entry.mood}</p>
                          <p className="text-xs text-gray-500 font-body">{formatDate(entry.timestamp)}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-1">
                        {Array.from({ length: entry.intensity }).map((_, i) => (
                          <div key={i} className="w-2 h-2 rounded-full bg-sage" />
                        ))}
                      </div>
                    </div>
                    {entry.notes && (
                      <p className="text-sm text-gray-600 font-body mt-2 pl-9">{entry.notes}</p>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MoodJournal;
