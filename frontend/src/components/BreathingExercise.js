import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';

const BreathingExercise = ({ onClose }) => {
  const [phase, setPhase] = useState('inhale'); // inhale, hold, exhale, rest
  const [count, setCount] = useState(4);
  const [isActive, setIsActive] = useState(false);

  useEffect(() => {
    let interval;
    if (isActive) {
      interval = setInterval(() => {
        setCount((prev) => {
          if (prev <= 1) {
            // Move to next phase
            if (phase === 'inhale') {
              setPhase('hold');
              return 7;
            } else if (phase === 'hold') {
              setPhase('exhale');
              return 8;
            } else if (phase === 'exhale') {
              setPhase('rest');
              return 2;
            } else {
              setPhase('inhale');
              return 4;
            }
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isActive, phase]);

  const getPhaseInfo = () => {
    switch (phase) {
      case 'inhale':
        return { text: 'Breathe In', color: 'from-blue-400 to-blue-500', emoji: '😌' };
      case 'hold':
        return { text: 'Hold', color: 'from-yellow-400 to-yellow-500', emoji: '🤲' };
      case 'exhale':
        return { text: 'Breathe Out', color: 'from-green-400 to-green-500', emoji: '😮' };
      case 'rest':
        return { text: 'Rest', color: 'from-purple-400 to-purple-500', emoji: '😊' };
      default:
        return { text: 'Start', color: 'from-gray-400 to-gray-500', emoji: '🧘' };
    }
  };

  const info = getPhaseInfo();

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl p-8 max-w-md w-full shadow-2xl" onClick={(e) => e.stopPropagation()} data-testid="breathing-exercise-modal">
        <div className="flex items-start justify-between mb-6">
          <div>
            <h3 className="font-heading font-bold text-2xl text-gray-800">4-7-8 Breathing</h3>
            <p className="text-sm text-gray-600 font-body mt-1">A calming breathing technique</p>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-lg transition-colors">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div className="flex flex-col items-center space-y-6">
          <div className={`w-48 h-48 rounded-full bg-gradient-to-br ${info.color} flex items-center justify-center text-white shadow-2xl transition-all duration-1000 ${isActive ? 'scale-110' : 'scale-100'}`}>
            <div className="text-center">
              <div className="text-6xl mb-2">{info.emoji}</div>
              <div className="text-3xl font-heading font-bold">{count}</div>
              <div className="text-sm font-body mt-1 opacity-90">{info.text}</div>
            </div>
          </div>

          <button
            onClick={() => setIsActive(!isActive)}
            data-testid="breathing-start-stop-button"
            className={`px-8 py-3 rounded-full font-body font-semibold transition-all shadow-lg ${
              isActive
                ? 'bg-red-500 hover:bg-red-600 text-white'
                : 'bg-sage hover:bg-sage-dark text-white'
            }`}
          >
            {isActive ? 'Stop' : 'Start Breathing Exercise'}
          </button>

          <div className="bg-sage-light/20 rounded-xl p-4 w-full">
            <h4 className="font-body font-semibold text-gray-800 mb-2">How it works:</h4>
            <ul className="space-y-1 text-sm text-gray-700 font-body">
              <li>• <strong>Inhale</strong> for 4 seconds through your nose</li>
              <li>• <strong>Hold</strong> your breath for 7 seconds</li>
              <li>• <strong>Exhale</strong> for 8 seconds through your mouth</li>
              <li>• <strong>Rest</strong> for 2 seconds and repeat</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BreathingExercise;
