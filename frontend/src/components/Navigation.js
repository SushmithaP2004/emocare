import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { MessageCircle, BookHeart, Home } from 'lucide-react';

export const Navigation = () => {
  const location = useLocation();
  const isActive = (path) => location.pathname === path;

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-xl border-b border-sage-light">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center space-x-2" data-testid="nav-home-link">
            <div className="w-10 h-10 rounded-full bg-sage flex items-center justify-center">
              <span className="text-white font-heading font-bold text-lg">E</span>
            </div>
            <span className="font-heading font-bold text-xl text-sage tracking-tight">EmoCare</span>
          </Link>
          
          <div className="flex items-center space-x-2">
            <Link
              to="/"
              data-testid="nav-home-button"
              className={`flex items-center space-x-2 px-4 py-2 rounded-full transition-all duration-300 ${
                isActive('/')
                  ? 'bg-sage text-white'
                  : 'text-sage hover:bg-sage-light'
              }`}
            >
              <Home className="w-4 h-4" />
              <span className="font-body font-medium">Home</span>
            </Link>
            
            <Link
              to="/chat"
              data-testid="nav-chat-button"
              className={`flex items-center space-x-2 px-4 py-2 rounded-full transition-all duration-300 ${
                isActive('/chat')
                  ? 'bg-sage text-white'
                  : 'text-sage hover:bg-sage-light'
              }`}
            >
              <MessageCircle className="w-4 h-4" />
              <span className="font-body font-medium">Chat</span>
            </Link>
            
            <Link
              to="/mood-journal"
              data-testid="nav-mood-journal-button"
              className={`flex items-center space-x-2 px-4 py-2 rounded-full transition-all duration-300 ${
                isActive('/mood-journal')
                  ? 'bg-sage text-white'
                  : 'text-sage hover:bg-sage-light'
              }`}
            >
              <BookHeart className="w-4 h-4" />
              <span className="font-body font-medium">Mood Journal</span>
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navigation;
