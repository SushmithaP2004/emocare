import React, { useState } from 'react';
import { X } from 'lucide-react';

const yogaPoses = [
  {
    id: 1,
    name: "Warrior II Pose",
    sanskrit: "Virabhadrasana II",
    description: "Powerful standing pose that builds confidence and strength",
    duration: "30-60 seconds per side",
    difficulty: "intermediate",
    steps: [
      "Step feet wide apart",
      "Turn right foot out 90 degrees",
      "Bend right knee to 90 degrees",
      "Extend arms parallel to floor",
      "Gaze over right fingertips"
    ]
  },
  {
    id: 2,
    name: "Child's Pose",
    sanskrit: "Balasana",
    description: "Gentle resting pose that calms the mind and relieves stress",
    duration: "2-3 minutes",
    difficulty: "beginner",
    steps: [
      "Kneel on the floor with your big toes touching",
      "Sit back on your heels",
      "Fold forward, resting your forehead on the floor",
      "Extend your arms forward or rest them alongside your body",
      "Breathe deeply and relax"
    ]
  },
  {
    id: 3,
    name: "Legs Up the Wall",
    sanskrit: "Viparita Karani",
    description: "Restorative inversion that calms the nervous system",
    duration: "5-10 minutes",
    difficulty: "beginner",
    steps: [
      "Sit with one leg against a wall",
      "Swing legs up the wall as you lie back",
      "Rest arms alongside your body",
      "Relax and breathe deeply",
      "Let gravity do the work"
    ]
  },
  {
    id: 4,
    name: "Bridge Pose",
    sanskrit: "Setu Bandhasana",
    description: "Gentle backbend that energizes and reduces stress",
    duration: "30-60 seconds",
    difficulty: "beginner",
    steps: [
      "Lie on your back with knees bent",
      "Feet hip-width apart, flat on floor",
      "Lift hips off the floor",
      "Clasp hands under back",
      "Hold and breathe deeply"
    ]
  }
];

const YogaPoses = ({ onClose }) => {
  const [selectedPose, setSelectedPose] = useState(null);

  return (
    <div className="h-full flex flex-col">
      <div className="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-sage-light to-white flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-sage-light rounded-full flex items-center justify-center">
            <span className="text-xl">🧘</span>
          </div>
          <h2 className="font-heading font-semibold text-lg text-gray-800">Yoga for Your Emotion</h2>
        </div>
        <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-lg transition-colors">
          <X className="w-5 h-5 text-gray-500" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {yogaPoses.map((pose) => (
          <div
            key={pose.id}
            data-testid={`yoga-pose-${pose.id}`}
            className="bg-gradient-to-br from-sage-light/30 to-white rounded-2xl p-5 border border-sage-light/50 hover:shadow-md transition-all"
          >
            <div className="mb-3">
              <h3 className="font-heading font-bold text-lg text-gray-800">{pose.name}</h3>
              <p className="text-sm text-gray-600 font-body italic">{pose.sanskrit}</p>
            </div>
            
            <p className="text-gray-700 font-body text-sm mb-3">{pose.description}</p>
            
            <div className="flex items-center space-x-4 mb-3 text-sm text-gray-600">
              <div className="flex items-center space-x-1">
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <circle cx="12" cy="12" r="10" strokeWidth="2"/>
                  <path d="M12 6v6l4 2" strokeWidth="2" strokeLinecap="round"/>
                </svg>
                <span className="font-body">{pose.duration}</span>
              </div>
              <div className="flex items-center space-x-1">
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path d="M4 20h4v-4H4v4zm0-6h4v-4H4v4zm6 6h4v-4h-4v4zm0-6h4v-4h-4v4zm6 6h4v-4h-4v4zm0-6h4V4h-4v10z" strokeWidth="2"/>
                </svg>
                <span className="font-body capitalize">{pose.difficulty}</span>
              </div>
            </div>

            <button
              onClick={() => setSelectedPose(pose)}
              data-testid={`watch-video-${pose.id}`}
              className="mb-3 px-4 py-2 bg-gradient-to-r from-pink-400 to-pink-500 hover:from-pink-500 hover:to-pink-600 text-white rounded-lg font-body text-sm font-medium transition-all flex items-center space-x-2"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                <path d="M8 5v14l11-7z"/>
              </svg>
              <span>Watch video</span>
            </button>

            <div className="bg-white/50 rounded-xl p-3">
              <p className="font-body font-semibold text-sm text-gray-800 mb-2">Steps:</p>
              <ul className="space-y-1">
                {pose.steps.map((step, idx) => (
                  <li key={idx} className="text-sm text-gray-700 font-body flex items-start">
                    <span className="mr-2">•</span>
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>

      {/* Modal for selected pose */}
      {selectedPose && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setSelectedPose(null)}>
          <div className="bg-white rounded-2xl p-6 max-w-lg w-full shadow-2xl" onClick={(e) => e.stopPropagation()} data-testid="yoga-pose-modal">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="font-heading font-bold text-xl text-gray-800">{selectedPose.name}</h3>
                <p className="text-sm text-gray-600 font-body italic">{selectedPose.sanskrit}</p>
              </div>
              <button onClick={() => setSelectedPose(null)} className="p-1 hover:bg-gray-100 rounded-lg transition-colors">
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
            
            <p className="text-gray-700 font-body mb-4">{selectedPose.description}</p>
            
            <div className="flex items-center space-x-4 mb-4 text-sm text-gray-600">
              <div className="flex items-center space-x-1">
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <circle cx="12" cy="12" r="10" strokeWidth="2"/>
                  <path d="M12 6v6l4 2" strokeWidth="2" strokeLinecap="round"/>
                </svg>
                <span className="font-body">{selectedPose.duration}</span>
              </div>
              <div className="flex items-center space-x-1">
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path d="M4 20h4v-4H4v4zm0-6h4v-4H4v4zm6 6h4v-4h-4v4zm0-6h4v-4h-4v4zm6 6h4v-4h-4v4zm0-6h4V4h-4v10z" strokeWidth="2"/>
                </svg>
                <span className="font-body capitalize">{selectedPose.difficulty}</span>
              </div>
            </div>

            <div className="bg-sage-light/20 rounded-xl p-4">
              <p className="font-body font-semibold text-gray-800 mb-3">Steps:</p>
              <ul className="space-y-2">
                {selectedPose.steps.map((step, idx) => (
                  <li key={idx} className="text-sm text-gray-700 font-body flex items-start">
                    <span className="mr-2">•</span>
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default YogaPoses;
