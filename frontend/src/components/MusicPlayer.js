import React, { useState, useRef, useEffect } from 'react';
import { Music, Play, Pause, Volume2, VolumeX, X, SkipForward } from 'lucide-react';

const ambientTracks = [
  {
    id: 1,
    name: "Peaceful Rain",
    emoji: "🌧️",
    description: "Gentle rain sounds for deep relaxation",
    url: "https://assets.mixkit.co/active_storage/sfx/2390/2390-preview.mp3",
    type: "nature",
    duration: "10:00"
  },
  {
    id: 2,
    name: "Ocean Waves",
    emoji: "🌊",
    description: "Calming ocean waves and seagulls",
    url: "https://assets.mixkit.co/active_storage/sfx/2393/2393-preview.mp3",
    type: "nature",
    duration: "8:30"
  },
  {
    id: 3,
    name: "Forest Ambience",
    emoji: "🌲",
    description: "Peaceful forest with birds chirping",
    url: "https://assets.mixkit.co/active_storage/sfx/2449/2449-preview.mp3",
    type: "nature",
    duration: "12:00"
  },
  {
    id: 4,
    name: "Gentle Stream",
    emoji: "💧",
    description: "Flowing water and nature sounds",
    url: "https://assets.mixkit.co/active_storage/sfx/2398/2398-preview.mp3",
    type: "nature",
    duration: "15:00"
  },
  {
    id: 5,
    name: "Wind Chimes",
    emoji: "🎐",
    description: "Peaceful wind chimes melody",
    url: "https://assets.mixkit.co/active_storage/sfx/2380/2380-preview.mp3",
    type: "meditation",
    duration: "6:45"
  },
  {
    id: 6,
    name: "Zen Garden",
    emoji: "🧘",
    description: "Meditative ambient soundscape",
    url: "https://assets.mixkit.co/active_storage/sfx/2378/2378-preview.mp3",
    type: "meditation",
    duration: "20:00"
  },
  {
    id: 7,
    name: "Night Crickets",
    emoji: "🦗",
    description: "Soothing cricket sounds at night",
    url: "https://assets.mixkit.co/active_storage/sfx/2394/2394-preview.mp3",
    type: "nature",
    duration: "18:00"
  },
  {
    id: 8,
    name: "Campfire Crackle",
    emoji: "🔥",
    description: "Warm fireplace crackling sounds",
    url: "https://assets.mixkit.co/active_storage/sfx/2385/2385-preview.mp3",
    type: "cozy",
    duration: "25:00"
  }
];

const MusicPlayer = ({ isOpen, onClose, currentEmotion }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTrack, setCurrentTrack] = useState(ambientTracks[0]);
  const [volume, setVolume] = useState(0.5);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [showTracks, setShowTracks] = useState(false);
  const [filterType, setFilterType] = useState('all'); // all, nature, meditation, cozy
  
  const audioRef = useRef(null);

  // Get emotion-specific tracks
  const getEmotionTracks = () => {
    const emotionMapping = {
      sad: ['nature', 'meditation'], // Calming nature sounds
      anxious: ['nature', 'meditation'], // Soothing, grounding sounds
      angry: ['meditation', 'cozy'], // Calming, peaceful sounds
      happy: ['nature', 'cozy'], // Uplifting, energetic sounds
      calm: ['meditation', 'nature'], // Peaceful, serene sounds
      tired: ['cozy', 'meditation'] // Gentle, restful sounds
    };
    
    const types = emotionMapping[currentEmotion] || ['all'];
    if (types.includes('all')) return ambientTracks;
    return ambientTracks.filter(track => types.includes(track.type));
  };

  const emotionTracks = currentEmotion ? getEmotionTracks() : ambientTracks;
  const filteredTracks = filterType === 'all' 
    ? emotionTracks
    : emotionTracks.filter(track => track.type === filterType);

  // Auto-suggest track based on emotion
  useEffect(() => {
    if (currentEmotion && isOpen && !isPlaying) {
      const suggestedTracks = getEmotionTracks();
      if (suggestedTracks.length > 0) {
        setCurrentTrack(suggestedTracks[0]);
      }
    }
  }, [currentEmotion, isOpen]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const updateTime = () => setCurrentTime(audio.currentTime);
    const updateDuration = () => setDuration(audio.duration);
    const handleEnded = () => {
      setIsPlaying(false);
      setCurrentTime(0);
    };

    audio.addEventListener('timeupdate', updateTime);
    audio.addEventListener('loadedmetadata', updateDuration);
    audio.addEventListener('ended', handleEnded);

    return () => {
      audio.removeEventListener('timeupdate', updateTime);
      audio.removeEventListener('loadedmetadata', updateDuration);
      audio.removeEventListener('ended', handleEnded);
    };
  }, []);

  const togglePlayPause = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play().catch(err => console.log("Audio play error:", err));
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleVolumeChange = (e) => {
    const newVolume = parseFloat(e.target.value);
    setVolume(newVolume);
    if (newVolume === 0) {
      setIsMuted(true);
    } else if (isMuted) {
      setIsMuted(false);
    }
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
  };

  const changeTrack = (track) => {
    const wasPlaying = isPlaying;
    if (audioRef.current) {
      audioRef.current.pause();
    }
    setCurrentTrack(track);
    setCurrentTime(0);
    setIsPlaying(false);
    setShowTracks(false);
    
    // Auto-play new track if previous was playing
    if (wasPlaying) {
      setTimeout(() => {
        if (audioRef.current) {
          audioRef.current.play().catch(err => console.log("Audio play error:", err));
          setIsPlaying(true);
        }
      }, 100);
    }
  };

  const nextTrack = () => {
    const currentIndex = ambientTracks.findIndex(t => t.id === currentTrack.id);
    const nextIndex = (currentIndex + 1) % ambientTracks.length;
    changeTrack(ambientTracks[nextIndex]);
  };

  const formatTime = (seconds) => {
    if (isNaN(seconds)) return "0:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const handleSeek = (e) => {
    const seekTime = parseFloat(e.target.value);
    setCurrentTime(seekTime);
    if (audioRef.current) {
      audioRef.current.currentTime = seekTime;
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50">
      <div className="bg-white rounded-2xl shadow-2xl border border-gray-200 w-80 overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-sage to-sage-dark px-4 py-3 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Music className="w-5 h-5 text-white" />
            <span className="font-heading font-semibold text-white">Ambient Sounds</span>
          </div>
          <button
            onClick={onClose}
            data-testid="close-music-player"
            className="p-1 hover:bg-white/20 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-white" />
          </button>
        </div>

        {/* Current Track Display */}
        <div className="p-4 bg-gradient-to-br from-sage-light/30 to-white border-b border-gray-100">
          <div className="flex items-center space-x-3 mb-3">
            <div className="w-12 h-12 bg-sage-light rounded-xl flex items-center justify-center text-2xl">
              {currentTrack.emoji}
            </div>
            <div className="flex-1">
              <h4 className="font-body font-semibold text-gray-800">{currentTrack.name}</h4>
              <p className="text-xs text-gray-600 font-body">{currentTrack.description}</p>
            </div>
            <button
              onClick={() => setShowTracks(!showTracks)}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              data-testid="show-tracks-button"
            >
              <span className="text-xl">🎵</span>
            </button>
          </div>

          {/* Progress Bar */}
          <div className="space-y-1">
            <input
              type="range"
              min="0"
              max={duration || 100}
              value={currentTime}
              onChange={handleSeek}
              className="w-full h-1 bg-gray-200 rounded-full appearance-none cursor-pointer accent-sage"
              style={{
                background: `linear-gradient(to right, #4A7C59 0%, #4A7C59 ${(currentTime / (duration || 100)) * 100}%, #E5E7EB ${(currentTime / (duration || 100)) * 100}%, #E5E7EB 100%)`
              }}
            />
            <div className="flex justify-between text-xs text-gray-500 font-body">
              <span>{formatTime(currentTime)}</span>
              <span>{formatTime(duration)}</span>
            </div>
          </div>
        </div>

        {/* Track List */}
        {showTracks && (
          <div className="border-b border-gray-100">
            {/* Category Filter */}
            <div className="px-4 py-3 bg-gray-50 border-b border-gray-100">
              <div className="flex items-center space-x-2 overflow-x-auto">
                <button
                  onClick={() => setFilterType('all')}
                  className={`px-3 py-1.5 rounded-full text-xs font-body font-medium transition-all whitespace-nowrap ${
                    filterType === 'all' 
                      ? 'bg-sage text-white' 
                      : 'bg-white text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  All Sounds
                </button>
                <button
                  onClick={() => setFilterType('nature')}
                  className={`px-3 py-1.5 rounded-full text-xs font-body font-medium transition-all whitespace-nowrap ${
                    filterType === 'nature' 
                      ? 'bg-sage text-white' 
                      : 'bg-white text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  🌲 Nature
                </button>
                <button
                  onClick={() => setFilterType('meditation')}
                  className={`px-3 py-1.5 rounded-full text-xs font-body font-medium transition-all whitespace-nowrap ${
                    filterType === 'meditation' 
                      ? 'bg-sage text-white' 
                      : 'bg-white text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  🧘 Meditation
                </button>
                <button
                  onClick={() => setFilterType('cozy')}
                  className={`px-3 py-1.5 rounded-full text-xs font-body font-medium transition-all whitespace-nowrap ${
                    filterType === 'cozy' 
                      ? 'bg-sage text-white' 
                      : 'bg-white text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  🔥 Cozy
                </button>
              </div>
            </div>

            {/* Track List */}
            <div className="max-h-64 overflow-y-auto">
              {filteredTracks.map((track) => (
                <button
                  key={track.id}
                  onClick={() => changeTrack(track)}
                  data-testid={`track-${track.id}`}
                  className={`w-full p-3 flex items-center space-x-3 hover:bg-sage-light/20 transition-colors ${
                    currentTrack.id === track.id ? 'bg-sage-light/30' : ''
                  }`}
                >
                  <span className="text-2xl">{track.emoji}</span>
                  <div className="flex-1 text-left">
                    <div className="font-body font-medium text-gray-800 text-sm">{track.name}</div>
                    <div className="text-xs text-gray-600 font-body">{track.description}</div>
                  </div>
                  {currentTrack.id === track.id && isPlaying && (
                    <div className="flex space-x-0.5">
                      <div className="w-1 h-4 bg-sage rounded-full animate-pulse" style={{animationDelay: '0ms'}}></div>
                      <div className="w-1 h-4 bg-sage rounded-full animate-pulse" style={{animationDelay: '150ms'}}></div>
                      <div className="w-1 h-4 bg-sage rounded-full animate-pulse" style={{animationDelay: '300ms'}}></div>
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Controls */}
        <div className="p-4 bg-gray-50">
          <div className="flex items-center justify-between mb-3">
            {/* Play/Pause */}
            <button
              onClick={togglePlayPause}
              data-testid="play-pause-button"
              className="w-12 h-12 rounded-full bg-sage hover:bg-sage-dark text-white flex items-center justify-center transition-all shadow-lg hover:shadow-xl"
            >
              {isPlaying ? (
                <Pause className="w-6 h-6" fill="currentColor" />
              ) : (
                <Play className="w-6 h-6 ml-0.5" fill="currentColor" />
              )}
            </button>

            {/* Next Track */}
            <button
              onClick={nextTrack}
              data-testid="next-track-button"
              className="p-3 hover:bg-gray-200 rounded-full transition-colors"
            >
              <SkipForward className="w-5 h-5 text-gray-700" />
            </button>

            {/* Volume Control */}
            <div className="flex items-center space-x-2 flex-1 max-w-[140px]">
              <button
                onClick={toggleMute}
                data-testid="mute-button"
                className="p-2 hover:bg-gray-200 rounded-lg transition-colors"
              >
                {isMuted || volume === 0 ? (
                  <VolumeX className="w-5 h-5 text-gray-600" />
                ) : (
                  <Volume2 className="w-5 h-5 text-gray-600" />
                )}
              </button>
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={isMuted ? 0 : volume}
                onChange={handleVolumeChange}
                data-testid="volume-slider"
                className="flex-1 h-1 bg-gray-200 rounded-full appearance-none cursor-pointer accent-sage"
              />
            </div>
          </div>

          <div className="text-center">
            <p className="text-xs text-gray-500 font-body">
              {isPlaying ? '🎵 Playing...' : '⏸ Paused'}
            </p>
          </div>
        </div>

        {/* Hidden Audio Element */}
        <audio
          ref={audioRef}
          src={currentTrack.url}
          loop
          preload="metadata"
        />
      </div>

      {/* Minimized Indicator (when tracks list is closed) */}
      {!showTracks && isPlaying && (
        <div className="absolute -top-2 -left-2 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center shadow-lg animate-pulse">
          <Music className="w-3 h-3 text-white" />
        </div>
      )}
    </div>
  );
};

export default MusicPlayer;
