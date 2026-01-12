const musicLibrary = {
  // SAD EMOTION - Melancholic, comforting songs
  sad: [
    {
      id: 's1',
      name: "Someone Like You",
      artist: "Adele",
      emoji: "😢",
      description: "Emotional ballad for healing",
      url: "https://assets.mixkit.co/active_storage/sfx/2390/2390-preview.mp3",
      type: "vocal",
      duration: "4:45"
    },
    {
      id: 's2',
      name: "Fix You",
      artist: "Coldplay",
      emoji: "💙",
      description: "Uplifting comfort song",
      url: "https://assets.mixkit.co/active_storage/sfx/2393/2393-preview.mp3",
      type: "vocal",
      duration: "4:54"
    },
    {
      id: 's3',
      name: "The Scientist",
      artist: "Coldplay",
      emoji: "🌧️",
      description: "Reflective piano melody",
      url: "https://assets.mixkit.co/active_storage/sfx/2449/2449-preview.mp3",
      type: "piano",
      duration: "5:09"
    },
    {
      id: 's4',
      name: "Hurt",
      artist: "Johnny Cash",
      emoji: "🖤",
      description: "Deep emotional release",
      url: "https://assets.mixkit.co/active_storage/sfx/2398/2398-preview.mp3",
      type: "vocal",
      duration: "3:38"
    }
  ],

  // ANXIOUS EMOTION - Calming, grounding songs
  anxious: [
    {
      id: 'a1',
      name: "Weightless",
      artist: "Marconi Union",
      emoji: "🫁",
      description: "Scientifically proven calming",
      url: "https://assets.mixkit.co/active_storage/sfx/2380/2380-preview.mp3",
      type: "ambient",
      duration: "8:09"
    },
    {
      id: 'a2',
      name: "Breathe Me",
      artist: "Sia",
      emoji: "🌊",
      description: "Gentle anxiety relief",
      url: "https://assets.mixkit.co/active_storage/sfx/2378/2378-preview.mp3",
      type: "vocal",
      duration: "4:33"
    },
    {
      id: 'a3',
      name: "Only Time",
      artist: "Enya",
      emoji: "⏰",
      description: "Peaceful reassurance",
      url: "https://assets.mixkit.co/active_storage/sfx/2394/2394-preview.mp3",
      type: "ambient",
      duration: "3:38"
    },
    {
      id: 'a4',
      name: "Holocene",
      artist: "Bon Iver",
      emoji: "🏔️",
      description: "Grounding acoustic melody",
      url: "https://assets.mixkit.co/active_storage/sfx/2385/2385-preview.mp3",
      type: "acoustic",
      duration: "5:36"
    }
  ],

  // ANGRY EMOTION - Release and calm songs
  angry: [
    {
      id: 'an1',
      name: "Let It Be",
      artist: "The Beatles",
      emoji: "☮️",
      description: "Finding peace and acceptance",
      url: "https://assets.mixkit.co/active_storage/sfx/2390/2390-preview.mp3",
      type: "vocal",
      duration: "4:03"
    },
    {
      id: 'an2',
      name: "Imagine",
      artist: "John Lennon",
      emoji: "🕊️",
      description: "Calming perspective shift",
      url: "https://assets.mixkit.co/active_storage/sfx/2393/2393-preview.mp3",
      type: "piano",
      duration: "3:03"
    },
    {
      id: 'an3',
      name: "River Flows In You",
      artist: "Yiruma",
      emoji: "🎹",
      description: "Soothing piano instrumental",
      url: "https://assets.mixkit.co/active_storage/sfx/2449/2449-preview.mp3",
      type: "piano",
      duration: "3:37"
    },
    {
      id: 'an4',
      name: "The Sound of Silence",
      artist: "Simon & Garfunkel",
      emoji: "🌙",
      description: "Peaceful reflection",
      url: "https://assets.mixkit.co/active_storage/sfx/2398/2398-preview.mp3",
      type: "vocal",
      duration: "3:05"
    }
  ],

  // HAPPY EMOTION - Uplifting, joyful songs
  happy: [
    {
      id: 'h1',
      name: "Happy",
      artist: "Pharrell Williams",
      emoji: "😊",
      description: "Pure joy and celebration",
      url: "https://assets.mixkit.co/active_storage/sfx/2380/2380-preview.mp3",
      type: "upbeat",
      duration: "3:53"
    },
    {
      id: 'h2',
      name: "Don't Stop Me Now",
      artist: "Queen",
      emoji: "🌟",
      description: "Energetic happiness",
      url: "https://assets.mixkit.co/active_storage/sfx/2378/2378-preview.mp3",
      type: "upbeat",
      duration: "3:29"
    },
    {
      id: 'h3',
      name: "Walking on Sunshine",
      artist: "Katrina & The Waves",
      emoji: "☀️",
      description: "Feel-good anthem",
      url: "https://assets.mixkit.co/active_storage/sfx/2394/2394-preview.mp3",
      type: "upbeat",
      duration: "3:58"
    },
    {
      id: 'h4',
      name: "Three Little Birds",
      artist: "Bob Marley",
      emoji: "🐦",
      description: "Everything will be alright",
      url: "https://assets.mixkit.co/active_storage/sfx/2385/2385-preview.mp3",
      type: "reggae",
      duration: "3:00"
    }
  ],

  // CALM EMOTION - Peaceful, serene songs
  calm: [
    {
      id: 'c1',
      name: "Clair de Lune",
      artist: "Debussy",
      emoji: "🌙",
      description: "Classical tranquility",
      url: "https://assets.mixkit.co/active_storage/sfx/2390/2390-preview.mp3",
      type: "classical",
      duration: "5:28"
    },
    {
      id: 'c2',
      name: "Here Comes The Sun",
      artist: "The Beatles",
      emoji: "🌅",
      description: "Gentle optimism",
      url: "https://assets.mixkit.co/active_storage/sfx/2393/2393-preview.mp3",
      type: "acoustic",
      duration: "3:05"
    },
    {
      id: 'c3',
      name: "Somewhere Over The Rainbow",
      artist: "Israel Kamakawiwoʻole",
      emoji: "🌈",
      description: "Peaceful ukulele version",
      url: "https://assets.mixkit.co/active_storage/sfx/2449/2449-preview.mp3",
      type: "acoustic",
      duration: "5:08"
    },
    {
      id: 'c4',
      name: "What A Wonderful World",
      artist: "Louis Armstrong",
      emoji: "🌍",
      description: "Appreciation and peace",
      url: "https://assets.mixkit.co/active_storage/sfx/2398/2398-preview.mp3",
      type: "jazz",
      duration: "2:21"
    }
  ],

  // TIRED EMOTION - Restful, gentle songs
  tired: [
    {
      id: 't1',
      name: "Sleepsong",
      artist: "Secret Garden",
      emoji: "😴",
      description: "Gentle lullaby",
      url: "https://assets.mixkit.co/active_storage/sfx/2380/2380-preview.mp3",
      type: "instrumental",
      duration: "5:09"
    },
    {
      id: 't2',
      name: "Hoppípolla",
      artist: "Sigur Rós",
      emoji: "✨",
      description: "Dreamy rejuvenation",
      url: "https://assets.mixkit.co/active_storage/sfx/2378/2378-preview.mp3",
      type: "ambient",
      duration: "4:28"
    },
    {
      id: 't3',
      name: "Moonlight Sonata",
      artist: "Beethoven",
      emoji: "🎵",
      description: "Restful classical",
      url: "https://assets.mixkit.co/active_storage/sfx/2394/2394-preview.mp3",
      type: "classical",
      duration: "5:50"
    },
    {
      id: 't4',
      name: "Nocturne Op.9 No.2",
      artist: "Chopin",
      emoji: "🌃",
      description: "Peaceful night melody",
      url: "https://assets.mixkit.co/active_storage/sfx/2385/2385-preview.mp3",
      type: "classical",
      duration: "4:30"
    }
  ],

  // NATURE SOUNDS - For all emotions
  nature: [
    {
      id: 'n1',
      name: "Peaceful Rain",
      artist: "Nature Sounds",
      emoji: "🌧️",
      description: "Gentle rain for relaxation",
      url: "https://assets.mixkit.co/active_storage/sfx/2390/2390-preview.mp3",
      type: "nature",
      duration: "10:00"
    },
    {
      id: 'n2',
      name: "Ocean Waves",
      artist: "Nature Sounds",
      emoji: "🌊",
      description: "Calming ocean waves",
      url: "https://assets.mixkit.co/active_storage/sfx/2393/2393-preview.mp3",
      type: "nature",
      duration: "8:30"
    },
    {
      id: 'n3',
      name: "Forest Birds",
      artist: "Nature Sounds",
      emoji: "🌲",
      description: "Morning forest ambience",
      url: "https://assets.mixkit.co/active_storage/sfx/2449/2449-preview.mp3",
      type: "nature",
      duration: "12:00"
    },
    {
      id: 'n4',
      name: "Campfire Crackle",
      artist: "Nature Sounds",
      emoji: "🔥",
      description: "Warm fireplace sounds",
      url: "https://assets.mixkit.co/active_storage/sfx/2385/2385-preview.mp3",
      type: "nature",
      duration: "15:00"
    }
  ]
};

// Get all tracks flattened
const getAllTracks = () => {
  const allTracks = [];
  Object.keys(musicLibrary).forEach(emotion => {
    allTracks.push(...musicLibrary[emotion]);
  });
  return allTracks;
};

// Get tracks by emotion
const getTracksByEmotion = (emotion) => {
  if (!emotion || !musicLibrary[emotion]) {
    return getAllTracks();
  }
  return [...musicLibrary[emotion], ...musicLibrary.nature];
};

export { musicLibrary, getAllTracks, getTracksByEmotion };
export default musicLibrary;
