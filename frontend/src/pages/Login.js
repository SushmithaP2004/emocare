import React, { useState } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { Heart, Sparkles, Eye, EyeOff } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Login = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [isNewUser, setIsNewUser] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!username.trim()) {
      toast.error('Please enter a username');
      return;
    }

    if (!password.trim()) {
      toast.error('Please enter a password');
      return;
    }

    if (password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    setIsLoading(true);

    try {
      if (isNewUser) {
        // Register new user
        const response = await axios.post(`${API}/users/register`, {
          username: username.trim(),
          password: password,
          name: name.trim() || username.trim()
        });
        
        toast.success(`Welcome to EmoCare, ${response.data.name}!`);
        onLogin(response.data);
      } else {
        // Login existing user
        const response = await axios.post(`${API}/users/login`, {
          username: username.trim(),
          password: password
        });
        
        toast.success(`Welcome back, ${response.data.name || username}!`);
        onLogin(response.data);
      }
    } catch (error) {
      console.error('Auth error:', error);
      if (error.response?.status === 400) {
        toast.error('Username already exists. Please login instead.');
        setIsNewUser(false);
      } else if (error.response?.status === 401) {
        toast.error('Invalid username or password');
      } else {
        toast.error('Failed to authenticate. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#D4E7E1] via-[#E8F4F0] to-[#C9E4DE] flex items-center justify-center px-4">
      {/* Decorative elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-32 h-32 bg-sage/10 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-10 w-40 h-40 bg-[#8DB4A0]/10 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/3 w-24 h-24 bg-sage/5 rounded-full blur-2xl" />
      </div>

      <div className="w-full max-w-md relative">
        {/* Logo and branding */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-sage to-sage-dark rounded-2xl mb-4 shadow-xl">
            <Heart className="w-10 h-10 text-white" fill="currentColor" />
          </div>
          <h1 className="font-heading font-bold text-4xl text-gray-800 mb-2">EmoCare</h1>
          <p className="font-body text-gray-700">Your Personal AI Companion for Emotional Wellness</p>
        </div>

        {/* Login form */}
        <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/50 p-8">
          <div className="flex items-center justify-center space-x-2 mb-6">
            <Sparkles className="w-5 h-5 text-sage" />
            <h2 className="font-heading font-semibold text-xl text-gray-800">
              {isNewUser ? 'Create Your Profile' : 'Welcome Back'}
            </h2>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-body font-medium text-gray-700 mb-2">
                Username
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter your username"
                data-testid="username-input"
                className="w-full px-4 py-3 bg-sage-light/30 border border-sage-light rounded-xl focus:outline-none focus:ring-2 focus:ring-sage focus:border-transparent font-body transition-all"
                disabled={isLoading}
              />
            </div>

            <div>
              <label className="block text-sm font-body font-medium text-gray-700 mb-2">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  data-testid="password-input"
                  className="w-full px-4 py-3 pr-12 bg-sage-light/30 border border-sage-light rounded-xl focus:outline-none focus:ring-2 focus:ring-sage focus:border-transparent font-body transition-all"
                  disabled={isLoading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              <p className="text-xs text-gray-500 font-body mt-1">Minimum 6 characters</p>
            </div>

            {isNewUser && (
              <div className="fade-in">
                <label className="block text-sm font-body font-medium text-gray-700 mb-2">
                  Name (optional)
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="What should we call you?"
                  data-testid="name-input"
                  className="w-full px-4 py-3 bg-sage-light/30 border border-sage-light rounded-xl focus:outline-none focus:ring-2 focus:ring-sage focus:border-transparent font-body transition-all"
                  disabled={isLoading}
                />
              </div>
            )}

            <button
              type="submit"
              data-testid="submit-button"
              disabled={isLoading || !username.trim() || !password.trim()}
              className="w-full bg-gradient-to-r from-sage to-sage-dark hover:from-sage-dark hover:to-sage text-white rounded-full px-6 py-3 font-body font-semibold transition-all duration-300 hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Please wait...' : (isNewUser ? 'Create Profile' : 'Login')}
            </button>
          </form>

          <div className="mt-6 text-center">
            <button
              onClick={() => {
                setIsNewUser(!isNewUser);
                setPassword('');
              }}
              className="text-sm font-body text-sage hover:text-sage-dark transition-colors"
            >
              {isNewUser ? 'Already have an account? Login' : "Don't have an account? Sign up"}
            </button>
          </div>
        </div>

        {/* Features */}
        <div className="mt-8 grid grid-cols-3 gap-4">
          <div className="text-center">
            <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center mx-auto mb-2 shadow-sm">
              <span className="text-2xl">🧠</span>
            </div>
            <p className="text-xs font-body text-gray-600">AI Memory</p>
          </div>
          <div className="text-center">
            <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center mx-auto mb-2 shadow-sm">
              <span className="text-2xl">📊</span>
            </div>
            <p className="text-xs font-body text-gray-600">Mood Tracking</p>
          </div>
          <div className="text-center">
            <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center mx-auto mb-2 shadow-sm">
              <span className="text-2xl">🧘</span>
            </div>
            <p className="text-xs font-body text-gray-600">Yoga & Wellness</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
