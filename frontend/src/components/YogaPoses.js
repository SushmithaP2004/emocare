import React, { useState } from 'react';
import { X } from 'lucide-react';

const yogaPosesData = {
  sad: [
    {
      id: 1,
      name: "Child's Pose",
      sanskrit: "Balasana",
      description: "Gentle resting pose that calms the mind and provides comfort during sadness",
      duration: "2-3 minutes",
      difficulty: "beginner",
      steps: [
        "Kneel on the floor with your big toes touching",
        "Sit back on your heels",
        "Fold forward, resting your forehead on the floor",
        "Extend your arms forward or rest them alongside your body",
        "Breathe deeply and allow emotions to flow"
      ]
    },
    {
      id: 2,
      name: "Heart Opening Pose",
      sanskrit: "Ustrasana (Camel Pose)",
      description: "Opens the heart chakra and releases stored emotions",
      duration: "30-60 seconds",
      difficulty: "intermediate",
      steps: [
        "Kneel with knees hip-width apart",
        "Place hands on lower back for support",
        "Slowly arch back, opening the chest",
        "Drop head back gently if comfortable",
        "Breathe deeply into the heart space"
      ]
    },
    {
      id: 3,
      name: "Legs Up the Wall",
      sanskrit: "Viparita Karani",
      description: "Calming inversion that eases emotional heaviness",
      duration: "5-10 minutes",
      difficulty: "beginner",
      steps: [
        "Sit with one side against a wall",
        "Swing legs up as you lie back",
        "Rest arms by your sides",
        "Close eyes and breathe",
        "Allow sadness to gently release"
      ]
    }
  ],
  anxious: [
    {
      id: 4,
      name: "Mountain Pose",
      sanskrit: "Tadasana",
      description: "Grounding pose that helps calm anxiety and center your mind",
      duration: "1-2 minutes",
      difficulty: "beginner",
      steps: [
        "Stand with feet hip-width apart",
        "Ground through all four corners of feet",
        "Engage legs and lift through crown of head",
        "Arms relaxed by sides",
        "Focus on steady, deep breathing"
      ]
    },
    {
      id: 5,
      name: "Standing Forward Fold",
      sanskrit: "Uttanasana",
      description: "Calms the nervous system and releases tension",
      duration: "1-3 minutes",
      difficulty: "beginner",
      steps: [
        "Stand with feet hip-width apart",
        "Hinge at hips, folding forward",
        "Let arms and head hang heavy",
        "Bend knees if needed",
        "Breathe deeply, releasing anxiety"
      ]
    },
    {
      id: 6,
      name: "Tree Pose",
      sanskrit: "Vrksasana",
      description: "Balance pose that grounds energy and focuses the mind",
      duration: "30-60 seconds per side",
      difficulty: "intermediate",
      steps: [
        "Stand on one leg",
        "Place other foot on inner thigh or calf",
        "Hands in prayer at heart",
        "Find a focal point",
        "Breathe steadily"
      ]
    }
  ],
  angry: [
    {
      id: 7,
      name: "Warrior II Pose",
      sanskrit: "Virabhadrasana II",
      description: "Strong pose that channels anger into empowerment",
      duration: "30-60 seconds per side",
      difficulty: "intermediate",
      steps: [
        "Step feet wide apart",
        "Turn right foot out 90 degrees",
        "Bend right knee to 90 degrees",
        "Extend arms parallel to floor",
        "Channel energy through fingertips"
      ]
    },
    {
      id: 8,
      name: "Lion's Breath",
      sanskrit: "Simhasana",
      description: "Releases built-up tension and anger through breath",
      duration: "5-8 breaths",
      difficulty: "beginner",
      steps: [
        "Kneel comfortably",
        "Take a deep breath in",
        "Open mouth wide, stick out tongue",
        "Exhale forcefully with 'ha' sound",
        "Repeat to release anger"
      ]
    },
    {
      id: 9,
      name: "Pigeon Pose",
      sanskrit: "Eka Pada Rajakapotasana",
      description: "Hip opener that releases stored emotions and anger",
      duration: "2-3 minutes per side",
      difficulty: "intermediate",
      steps: [
        "From all fours, bring right knee forward",
        "Extend left leg back",
        "Square hips forward",
        "Fold forward over front leg",
        "Breathe into hip tension"
      ]
    }
  ],
  happy: [
    {
      id: 10,
      name: "Sun Salutation",
      sanskrit: "Surya Namaskar",
      description: "Energizing flow that celebrates joyful feelings",
      duration: "5-10 rounds",
      difficulty: "intermediate",
      steps: [
        "Mountain pose, arms up",
        "Forward fold",
        "Half lift",
        "Plank to chaturanga",
        "Upward dog to downward dog"
      ]
    },
    {
      id: 11,
      name: "Dancer's Pose",
      sanskrit: "Natarajasana",
      description: "Beautiful balance pose that expresses joy and grace",
      duration: "30-60 seconds per side",
      difficulty: "advanced",
      steps: [
        "Stand on left leg",
        "Bend right knee, hold right foot",
        "Reach left arm forward",
        "Lift right leg back and up",
        "Find your balance and smile"
      ]
    },
    {
      id: 12,
      name: "Happy Baby Pose",
      sanskrit: "Ananda Balasana",
      description: "Playful pose that maintains joyful energy",
      duration: "1-2 minutes",
      difficulty: "beginner",
      steps: [
        "Lie on back",
        "Bend knees to chest",
        "Hold outer edges of feet",
        "Gently rock side to side",
        "Enjoy the playful feeling"
      ]
    }
  ],
  calm: [
    {
      id: 13,
      name: "Corpse Pose",
      sanskrit: "Savasana",
      description: "Ultimate relaxation pose to maintain inner peace",
      duration: "5-15 minutes",
      difficulty: "beginner",
      steps: [
        "Lie flat on back",
        "Arms by sides, palms up",
        "Feet fall open naturally",
        "Close eyes",
        "Allow complete relaxation"
      ]
    },
    {
      id: 14,
      name: "Easy Seated Pose",
      sanskrit: "Sukhasana",
      description: "Simple meditation pose for peaceful reflection",
      duration: "5-10 minutes",
      difficulty: "beginner",
      steps: [
        "Sit cross-legged",
        "Spine tall, shoulders relaxed",
        "Hands on knees or in lap",
        "Close eyes softly",
        "Breathe naturally"
      ]
    },
    {
      id: 15,
      name: "Seated Forward Bend",
      sanskrit: "Paschimottanasana",
      description: "Calming stretch that deepens peace",
      duration: "2-5 minutes",
      difficulty: "beginner",
      steps: [
        "Sit with legs extended",
        "Inhale, lengthen spine",
        "Exhale, fold forward",
        "Hold feet or shins",
        "Breathe into the stretch"
      ]
    }
  ],
  tired: [
    {
      id: 16,
      name: "Legs Up the Wall",
      sanskrit: "Viparita Karani",
      description: "Restorative pose that restores energy",
      duration: "5-10 minutes",
      difficulty: "beginner",
      steps: [
        "Sit with side against wall",
        "Swing legs up wall",
        "Lie back comfortably",
        "Arms relaxed",
        "Let gravity restore you"
      ]
    },
    {
      id: 17,
      name: "Supported Bridge Pose",
      sanskrit: "Setu Bandhasana",
      description: "Gentle energizer that relieves fatigue",
      duration: "3-5 minutes",
      difficulty: "beginner",
      steps: [
        "Lie on back, knees bent",
        "Lift hips",
        "Place block under sacrum",
        "Rest in supported position",
        "Breathe deeply"
      ]
    },
    {
      id: 18,
      name: "Reclining Bound Angle",
      sanskrit: "Supta Baddha Konasana",
      description: "Restorative hip opener that rejuvenates",
      duration: "5-10 minutes",
      difficulty: "beginner",
      steps: [
        "Lie on back",
        "Bring soles of feet together",
        "Let knees fall open",
        "Arms by sides",
        "Rest and restore"
      ]
    }
  ]
};

const YogaPoses = ({ emotion, onClose }) => {
  const [selectedPose, setSelectedPose] = useState(null);
  
  // Get poses for the current emotion or default to calm
  const poses = yogaPosesData[emotion] || yogaPosesData.calm;

  const getEmotionTitle = (emotion) => {
    const titles = {
      sad: 'Yoga for Sadness',
      anxious: 'Yoga for Anxiety',
      angry: 'Yoga for Anger',
      happy: 'Yoga for Joy',
      calm: 'Yoga for Calmness',
      tired: 'Yoga for Fatigue'
    };
    return titles[emotion] || 'Yoga for Your Emotion';
  };

  const getEmotionEmoji = (emotion) => {
    const emojis = {
      sad: '😢',
      anxious: '😰',
      angry: '😠',
      happy: '😊',
      calm: '😌',
      tired: '😴'
    };
    return emojis[emotion] || '🧘';
  };

  return (
    <div className="h-full flex flex-col">
      <div className="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-sage-light to-white flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-sage-light rounded-full flex items-center justify-center">
            <span className="text-xl">{getEmotionEmoji(emotion)}</span>
          </div>
          <h2 className="font-heading font-semibold text-lg text-gray-800">{getEmotionTitle(emotion)}</h2>
        </div>
        <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-lg transition-colors">
          <X className="w-5 h-5 text-gray-500" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {emotion ? (
          poses.map((pose) => (
            <div
              key={pose.id}
              data-testid={`yoga-pose-${pose.id}`}
              className="bg-gradient-to-br from-sage-light/30 to-white rounded-2xl p-5 border border-sage-light/50 hover:shadow-md transition-all cursor-pointer"
              onClick={() => setSelectedPose(pose)}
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
          ))
        ) : (
          <div className="text-center py-12">
            <div className="w-20 h-20 rounded-full bg-sage-light flex items-center justify-center mx-auto mb-4">
              <span className="text-4xl">🧘</span>
            </div>
            <p className="text-gray-600 font-body">Share your feelings in the chat to see personalized yoga poses</p>
          </div>
        )}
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
