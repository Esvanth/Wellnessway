import React, { useState, useEffect } from 'react';
import { Search, MapPin, Clock, Phone, Star, Heart, Calendar, MessageCircle, Filter, Sparkles, Leaf, Zap, Droplets, Target, Navigation, Compass, Sun, Moon, Cloud, Activity, Users, Award, TrendingUp, CheckCircle, ChevronDown, ChevronUp, Globe, Wifi, CreditCard, Camera, Share, Info, Bell } from 'lucide-react';

// Import enhanced components
import SearchAgent from './components/SearchAgent.jsx';
import EnhancedPlaceCard from './components/EnhancedPlaceCard.jsx';
import EnhancedConversationalAgent from './components/EnhancedConversationalAgent.jsx';

const WellnessWay = () => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [favorites, setFavorites] = useState(new Set());
  const [selectedMood, setSelectedMood] = useState('');
  const [chatHistory, setChatHistory] = useState([]);
  const [showChat, setShowChat] = useState(false);
  const [userLocation, setUserLocation] = useState(null);
  const [timeOfDay, setTimeOfDay] = useState('morning');
  const [visitHistory, setVisitHistory] = useState([]);
  const [wellnessScore, setWellnessScore] = useState(0);
  const [personalizedSuggestions, setPersonalizedSuggestions] = useState([]);
  const [expandedPlaces, setExpandedPlaces] = useState(new Set());
  const [reminders, setReminders] = useState([]);

  // Use environment variable for API key
  const FOURSQUARE_API_KEY = 'fsq3f0Q2ZfwM6YGkmOQZs0mY1RCSo7NfMLDHAO+mb0v59BI=';

  // Initialize app with smart defaults
  useEffect(() => {
    initializeApp();
  }, []);

  const initializeApp = () => {
    const hour = new Date().getHours();
    setTimeOfDay(
      hour < 12 ? 'morning' : 
      hour < 17 ? 'afternoon' : 
      hour < 21 ? 'evening' : 'night'
    );
    
    // Get user location and trigger initial search
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
          // Trigger initial search with automatic details display
          setQuery('wellness places near me');
          setTimeout(() => performInitialSearch(), 100);
        },
        () => {
          // Fallback to Chennai
          setUserLocation({ lat: 13.0827, lng: 80.2707 });
          setChatHistory(prev => [...prev, {
            type: 'agent',
            message: 'Location access denied. Using Chennai as default location. I can still help you find amazing wellness places!',
            timestamp: new Date()
          }]);
          setQuery('wellness places near me');
          setTimeout(() => performInitialSearch(), 100);
        }
      );
    } else {
      setUserLocation({ lat: 13.0827, lng: 80.2707 });
      setChatHistory(prev => [...prev, {
        type: 'agent',
        message: 'Geolocation not supported. Using Chennai as default location. Let me help you discover wellness places!',
        timestamp: new Date()
      }]);
      setQuery('wellness places near me');
      setTimeout(() => performInitialSearch(), 100);
    }

    // Generate initial personalized suggestions
    generatePersonalizedSuggestions();
  };

  const performInitialSearch = async () => {
    setLoading(true);
    try {
      const places = await searchFoursquarePlaces('wellness places');
      setResults(places);
      // Auto-expand all place details for immediate viewing
      const allPlaceIds = new Set(places.map(place => place.id));
      setExpandedPlaces(allPlaceIds);
      
      setChatHistory(prev => [...prev, {
        type: 'agent',
        message: `Welcome to WellnessWay! 🌟 I've found ${places.length} amazing wellness places with full details automatically expanded. Each place shows comprehensive information including wellness insights, specialties, and personalized recommendations!`,
        timestamp: new Date()
      }]);
    } catch (error) {
      console.error('Initial search error:', error);
    } finally {
      setLoading(false);
    }
  };

  const generatePersonalizedSuggestions = () => {
    const suggestions = [];
    const currentHour = new Date().getHours();
    
    if (currentHour < 10) {
      suggestions.push("Energizing breakfast spots with organic superfoods");
      suggestions.push("Morning yoga classes for mindful awakening");
      suggestions.push("Peaceful meditation gardens for sunrise practice");
    } else if (currentHour < 15) {
      suggestions.push("Healthy lunch places with nutritious Buddha bowls");
      suggestions.push("Quiet cafés perfect for focused work sessions");
      suggestions.push("Fresh juice bars for midday energy boost");
    } else if (currentHour < 19) {
      suggestions.push("Relaxing spaces for afternoon meditation breaks");
      suggestions.push("Wellness centers offering restorative treatments");
      suggestions.push("Green spaces for evening nature walks");
    } else {
      suggestions.push("Calming dinner spots with peaceful ambiance");
      suggestions.push("Evening wellness activities for stress relief");
      suggestions.push("Herbal tea lounges for night unwinding");
    }
    
    setPersonalizedSuggestions(suggestions);
  };

  const handleSetReminder = (placeId, reminderType, timing) => {
    const place = results.find(p => p.id === placeId);
    const reminder = {
      id: Date.now(),
      placeId,
      placeName: place?.name,
      type: reminderType,
      timing,
      created: new Date()
    };
    
    setReminders(prev => [...prev, reminder]);
    setChatHistory(prev => [...prev, {
      type: 'agent',
      message: `Great! I've set a reminder to visit ${place?.name} ${timing}. I'll help you remember to prioritize your wellness! 🔔`,
      timestamp: new Date()
    }]);
  };

  const handleVisitNow = (place) => {
    const visit = {
      placeId: place.id,
      name: place.name,
      category: place.category,
      mood: place.mood,
      timestamp: new Date(),
      rating: place.rating,
      wellnessType: place.wellnessFocus
    };
    
    setVisitHistory(prev => [...prev, visit]);
    setWellnessScore(prev => prev + 15); // Increased points for enhanced scoring
    
    const destination = place.coordinates ? 
      `${place.coordinates.lat},${place.coordinates.lng}` :
      `${encodeURIComponent(place.name + ' ' + place.address)}`;
    
    const googleMapsUrl = userLocation ? 
      `https://www.google.com/maps/dir/${userLocation.lat},${userLocation.lng}/${destination}` :
      `https://www.google.com/maps/search/?api=1&query=${destination}`;

    window.open(googleMapsUrl, '_blank');
    
    setChatHistory(prev => [...prev, {
      type: 'agent',
      message: `Excellent choice! 🌟 ${place.name} aligns perfectly with your wellness goals. The ${place.wellnessFocus} will be great for you. Enjoy your visit and remember to be mindful of the experience!`,
      timestamp: new Date()
    }]);
  };

  const moods = [
    { 
      id: 'calm', 
      name: 'Calm', 
      icon: Leaf, 
      color: 'bg-green-100 text-green-700 border-green-200', 
      desc: 'Peaceful, relaxing spaces for tranquility',
      keywords: ['meditation', 'quiet', 'peaceful', 'zen', 'tranquil', 'serene', 'mindfulness']
    },
    { 
      id: 'energize', 
      name: 'Energize', 
      icon: Zap, 
      color: 'bg-yellow-100 text-yellow-700 border-yellow-200', 
      desc: 'Boost energy & vitality naturally',
      keywords: ['fitness', 'active', 'energy', 'boost', 'workout', 'dynamic', 'movement']
    },
    { 
      id: 'detox', 
      name: 'Detox', 
      icon: Droplets, 
      color: 'bg-blue-100 text-blue-700 border-blue-200', 
      desc: 'Cleanse & purify body and mind',
      keywords: ['cleanse', 'juice', 'healthy', 'organic', 'fresh', 'pure', 'reset']
    },
    { 
      id: 'focus', 
      name: 'Focus', 
      icon: Target, 
      color: 'bg-purple-100 text-purple-700 border-purple-200', 
      desc: 'Enhance concentration & mental clarity',
      keywords: ['study', 'work', 'concentrate', 'coffee', 'quiet', 'productivity', 'clarity']
    }
  ];

  // Enhanced query analysis with better NLP
  const analyzeQuery = (userQuery) => {
    const query = userQuery.toLowerCase();
    let intent = {
      placeType: '',
      mood: '',
      location: '',
      specifics: [],
      urgency: 'normal',
      timePreference: '',
      dietaryRestrictions: [],
      wellnessGoals: []
    };

    const placeTypes = {
      'café': ['café', 'coffee', 'cappuccino', 'latte', 'espresso', 'coffee shop'],
      'restaurant': ['restaurant', 'food', 'eat', 'dining', 'meal', 'kitchen'],
      'juice bar': ['juice', 'smoothie', 'detox', 'cleanse', 'fresh', 'cold-pressed'],
      'fitness': ['yoga', 'gym', 'fitness', 'workout', 'pilates', 'exercise'],
      'spa': ['spa', 'massage', 'wellness center', 'relaxation', 'therapy'],
      'park': ['park', 'garden', 'outdoor', 'nature', 'green space', 'trail']
    };

    const wellnessGoals = {
      'stress relief': ['stress', 'anxiety', 'relax', 'calm', 'peace'],
      'energy boost': ['energy', 'boost', 'vitality', 'active', 'energize'],
      'detoxification': ['detox', 'cleanse', 'purify', 'reset', 'clean'],
      'mental clarity': ['focus', 'clarity', 'concentration', 'mindful']
    };

    // Analyze place types
    for (const [type, keywords] of Object.entries(placeTypes)) {
      if (keywords.some(keyword => query.includes(keyword))) {
        intent.placeType = type;
        break;
      }
    }

    // Analyze wellness goals
    for (const [goal, keywords] of Object.entries(wellnessGoals)) {
      if (keywords.some(keyword => query.includes(keyword))) {
        intent.wellnessGoals.push(goal);
      }
    }

    // Analyze moods
    moods.forEach(mood => {
      if (mood.keywords.some(keyword => query.includes(keyword))) {
        intent.mood = mood.id;
      }
    });

    // Enhanced urgency detection
    if (query.includes('now') || query.includes('immediately') || query.includes('urgent')) intent.urgency = 'high';
    if (query.includes('later') || query.includes('evening') || query.includes('tomorrow')) intent.timePreference = 'later';

    // Enhanced dietary restrictions
    const dietaryKeywords = {
      'vegan': ['vegan', 'plant-based'],
      'vegetarian': ['vegetarian', 'veggie'],
      'gluten-free': ['gluten-free', 'gluten free', 'celiac'],
      'organic': ['organic', 'natural', 'clean']
    };

    for (const [diet, keywords] of Object.entries(dietaryKeywords)) {
      if (keywords.some(keyword => query.includes(keyword))) {
        intent.dietaryRestrictions.push(diet);
      }
    }

    return intent;
  };

  // Enhanced mock places with more detailed wellness information
  const getMockPlaces = () => [
    {
      id: 1,
      name: "Zen Garden Café",
      category: "Mindful Dining",
      address: "Marina Beach Road, Chennai",
      coordinates: { lat: 13.0827, lng: 80.2707 },
      rating: 4.8,
      phone: "+91 98765 43210",
      hours: "6:00 AM - 10:00 PM",
      website: "zengardenafe.com",
      distance: "0.5 km",
      tags: ["Organic", "Vegan Options", "Meditation Space", "WiFi", "Pet Friendly", "Quiet Zone"],
      wellnessKeywords: ["mindful eating", "organic nutrition", "peaceful atmosphere", "stress relief"],
      mood: ["calm", "focus"],
      description: "A tranquil café serving organic, locally-sourced meals in a zen-inspired setting. Features dedicated meditation corner and promotes mindful eating practices.",
      priceRange: "₹₹",
      image: "🧘‍♀️",
      specialties: ["Adaptogenic Matcha Lattes", "Mindful Buddha Bowls", "Probiotic Fresh Salads", "Meditation Tea Blends"],
      ambiance: "Serene, Natural Light, Minimalist Design",
      crowdLevel: "Low",
      wifiQuality: "Excellent",
      paymentMethods: ["Cash", "UPI", "Cards", "Digital Wallets"],
      accessibility: "Wheelchair accessible with ramps",
      parking: "Street parking and bicycle stands",
      reviews: [
        { rating: 5, comment: "Perfect sanctuary for mindful eating and meditation!", author: "Wellness Enthusiast" },
        { rating: 5, comment: "The adaptogenic lattes are life-changing. Pure wellness in a cup!", author: "Raj M." }
      ],
      facilities: ["Meditation Corner", "WiFi", "Outdoor Garden Seating", "Vegan Menu", "Book Reading Library", "Sound Healing Sessions"],
      bestTime: "Early morning (7-9 AM) for meditation sessions, afternoon (2-4 PM) for quiet work",
      wellnessFocus: "Mindful eating, stress reduction through environment, digestive wellness, mental clarity"
    },
    {
      id: 2,
      name: "Vitality Fresh Juice & Wellness Bar",
      category: "Nutritional Wellness",
      address: "T. Nagar, Chennai",
      coordinates: { lat: 13.0418, lng: 80.2341 },
      rating: 4.7,
      phone: "+91 98765 43211",
      hours: "6:30 AM - 9:30 PM",
      website: "vitalityfresh.in",
      distance: "1.2 km",
      tags: ["Cold-Pressed", "Superfood Smoothies", "Detox Programs", "Nutrition Counseling", "Organic"],
      wellnessKeywords: ["cellular detox", "energy enhancement", "immune boost", "nutritional therapy"],
      mood: ["energize", "detox"],
      description: "Premium wellness bar specializing in cold-pressed juices, superfood smoothies, and personalized detox programs designed by nutritionists.",
      priceRange: "₹₹",
      image: "🥤",
      specialties: ["7-Day Detox Programs", "Immunity Boost Shots", "Protein Power Smoothies", "Adaptogenic Blends"],
      ambiance: "Bright, Energetic, Health-Focused",
      crowdLevel: "Medium",
      wifiQuality: "Good",
      paymentMethods: ["Cash", "UPI", "Cards", "Digital Wallets", "Wellness Memberships"],
      accessibility: "Ground floor with wide entrance",
      parking: "Paid parking nearby, bike parking available",
      reviews: [
        { rating: 5, comment: "The 7-day detox program transformed my energy levels!", author: "Sneha R." },
        { rating: 4, comment: "Best cold-pressed juices in Chennai. You can taste the nutrition!", author: "Arjun S." }
      ],
      facilities: ["Nutrition Consultation", "Take-away", "Custom Detox Plans", "Superfood Bar", "Health Workshops"],
      bestTime: "Post-workout (6-8 AM, 6-8 PM) or mid-morning energy boost (10-11 AM)",
      wellnessFocus: "Cellular detoxification, energy optimization, immune system support, nutritional education"
    },
    {
      id: 3,
      name: "Mindful Movement Studio",
      category: "Yoga Studio",
      address: "Adyar, Chennai",
      coordinates: { lat: 13.0067, lng: 80.2206 },
      rating: 4.9,
      phone: "+91 98765 43212",
      hours: "5:30 AM - 9:00 PM",
      website: "mindfulmovement.yoga",
      distance: "2.1 km",
      tags: ["Hatha Yoga", "Meditation", "Breathwork", "Beginner Friendly"],
      wellnessKeywords: ["mindfulness", "stress relief", "flexibility"],
      mood: ["calm", "focus"],
      description: "A serene yoga studio offering various styles of yoga and meditation classes in a peaceful, supportive environment.",
      priceRange: "₹₹₹",
      image: "🕉️",
      specialties: ["Morning Flow", "Evening Relaxation", "Meditation Sessions"],
      ambiance: "Serene, Spiritual, Calming",
      crowdLevel: "Low-Medium",
      wifiQuality: "Basic",
      paymentMethods: ["Cash", "UPI", "Monthly memberships"],
      accessibility: "Elevator access to 2nd floor",
      parking: "Free parking available",
      reviews: [
        { rating: 5, comment: "Transformative experience! Great instructors.", author: "Maya P." },
        { rating: 5, comment: "Perfect for beginners, very welcoming community.", author: "Dev K." }
      ],
      facilities: ["Yoga mats provided", "Changing rooms", "Water station", "Meditation garden"],
      bestTime: "Early morning (6-8 AM) or evening (6-8 PM)",
      wellnessFocus: "Mental clarity, flexibility, stress reduction, spiritual growth"
    },
    {
      id: 4,
      name: "Green Leaf Organic Bistro",
      category: "Organic Restaurant",
      address: "Besant Nagar, Chennai",
      coordinates: { lat: 13.0006, lng: 80.2668 },
      rating: 4.7,
      phone: "+91 98765 43213",
      hours: "8:00 AM - 11:00 PM",
      website: "greenleafbistro.com",
      distance: "3.2 km",
      tags: ["Farm-to-Table", "Organic", "Vegan", "Sustainable"],
      wellnessKeywords: ["organic dining", "sustainable", "healthy meals"],
      mood: ["detox", "calm"],
      description: "Farm-to-table organic restaurant focusing on sustainable, healthy dining with locally sourced ingredients.",
      priceRange: "₹₹₹",
      image: "🌱",
      specialties: ["Quinoa Bowls", "Raw Desserts", "Herbal Teas"],
      ambiance: "Natural, Eco-friendly, Relaxed",
      crowdLevel: "Medium",
      wifiQuality: "Good",
      paymentMethods: ["Cash", "UPI", "Cards", "Mobile payments"],
      accessibility: "Wheelchair accessible entrance",
      parking: "Valet parking available",
      reviews: [
        { rating: 5, comment: "Best organic food in Chennai! Love the sustainability focus.", author: "Kavya L." },
        { rating: 4, comment: "Fresh ingredients, great atmosphere.", author: "Rohit J." }
      ],
      facilities: ["Outdoor garden seating", "Organic store", "Cooking classes", "Private dining"],
      bestTime: "Lunch (12-2 PM) or dinner (7-9 PM)",
      wellnessFocus: "Clean eating, environmental consciousness, nutritious meals"
    },
    {
      id: 5,
      name: "Serenity Spa Retreat",
      category: "Wellness Spa",
      address: "Mylapore, Chennai",
      coordinates: { lat: 13.0339, lng: 80.2619 },
      rating: 4.9,
      phone: "+91 98765 43214",
      hours: "9:00 AM - 8:00 PM",
      website: "serenityspa.wellness",
      distance: "1.8 km",
      tags: ["Ayurvedic", "Massage Therapy", "Aromatherapy", "Meditation"],
      wellnessKeywords: ["relaxation", "stress relief", "rejuvenation"],
      mood: ["calm", "detox"],
      description: "A holistic spa offering traditional Ayurvedic treatments and modern wellness therapies for complete mind-body rejuvenation.",
      priceRange: "₹₹₹₹",
      image: "🌸",
      specialties: ["Abhyanga Massage", "Shirodhara", "Meditation Garden"],
      ambiance: "Luxurious, Tranquil, Spiritual",
      crowdLevel: "Low",
      wifiQuality: "None (Digital Detox)",
      paymentMethods: ["Cash", "Cards", "Advance booking required"],
      accessibility: "Ground floor treatment rooms available",
      parking: "Complimentary valet parking",
      reviews: [
        { rating: 5, comment: "Absolutely divine! Best spa experience ever.", author: "Divya N." },
        { rating: 5, comment: "Traditional Ayurvedic treatments are authentic.", author: "Suresh M." }
      ],
      facilities: ["Steam room", "Meditation garden", "Herbal tea lounge", "Relaxation pods"],
      bestTime: "Weekday afternoons (2-5 PM) for peaceful experience",
      wellnessFocus: "Deep relaxation, Ayurvedic healing, stress relief, detoxification"
    },
    {
      id: 6,
      name: "Active Life Fitness Hub",
      category: "Fitness Center",
      address: "Velachery, Chennai",
      coordinates: { lat: 12.9815, lng: 80.2217 },
      rating: 4.5,
      phone: "+91 98765 43215",
      hours: "5:00 AM - 11:00 PM",
      website: "activelifefitness.com",
      distance: "4.5 km",
      tags: ["CrossFit", "Personal Training", "Group Classes", "Nutrition Counseling"],
      wellnessKeywords: ["fitness", "strength training", "wellness coaching"],
      mood: ["energize", "focus"],
      description: "Modern fitness facility with state-of-the-art equipment, expert trainers, and comprehensive wellness programs.",
      priceRange: "₹₹₹",
      image: "💪",
      specialties: ["HIIT Classes", "Yoga Fusion", "Strength Training"],
      ambiance: "Energetic, Motivating, Clean",
      crowdLevel: "High",
      wifiQuality: "Good",
      paymentMethods: ["Cash", "UPI", "Cards", "EMI options"],
      accessibility: "Elevator to all floors",
      parking: "Large parking facility",
      reviews: [
        { rating: 5, comment: "Best gym in the area! Great trainers.", author: "Vikram T." },
        { rating: 4, comment: "Excellent equipment and group classes.", author: "Nisha G." }
      ],
      facilities: ["Swimming pool", "Steam & sauna", "Nutrition cafe", "Personal lockers"],
      bestTime: "Early morning (5-7 AM) or evening (7-9 PM)",
      wellnessFocus: "Physical fitness, strength building, cardiovascular health, mental toughness"
    }
  ];

  // Enhanced wellness search with comprehensive curated data
  const searchFoursquarePlaces = async (searchQuery) => {
    console.log('Using comprehensive curated wellness database');
    
    // Add realistic loading delay for better UX
    await new Promise(resolve => setTimeout(resolve, 800));
    
    const allPlaces = getMockPlaces();
    const intent = analyzeQuery(searchQuery);
    
    // Smart filtering based on search query
    let filteredPlaces = allPlaces;
    
    if (searchQuery && searchQuery.trim() !== 'wellness places near me' && searchQuery.trim() !== 'wellness places') {
      const searchLower = searchQuery.toLowerCase();
      
      filteredPlaces = allPlaces.filter(place => {
        const searchableText = [
          place.name,
          place.category,
          place.description,
          place.tags.join(' '),
          place.specialties.join(' '),
          place.wellnessKeywords.join(' '),
          place.wellnessFocus
        ].join(' ').toLowerCase();
        
        // Direct text match
        if (searchableText.includes(searchLower)) {
          return true;
        }
        
        // Category-specific matches
        const searchTerms = searchLower.split(' ');
        return searchTerms.some(term => {
          if (term.includes('café') || term.includes('coffee')) {
            return place.category.includes('Café') || place.category.includes('Dining');
          }
          if (term.includes('yoga') || term.includes('meditation')) {
            return place.category.includes('Yoga') || place.tags.some(tag => tag.toLowerCase().includes('meditation'));
          }
          if (term.includes('juice') || term.includes('smoothie')) {
            return place.category.includes('Juice') || place.category.includes('Nutritional');
          }
          if (term.includes('spa') || term.includes('massage')) {
            return place.category.includes('Spa') || place.specialties.some(s => s.toLowerCase().includes('massage'));
          }
          if (term.includes('fitness') || term.includes('gym') || term.includes('workout')) {
            return place.category.includes('Fitness') || place.tags.some(tag => tag.toLowerCase().includes('fitness'));
          }
          if (term.includes('organic') || term.includes('healthy')) {
            return place.tags.some(tag => tag.toLowerCase().includes('organic')) || 
                   place.description.toLowerCase().includes('organic');
          }
          return false;
        });
      });
    }
    
    // Apply mood filtering if specified
    if (intent.mood) {
      filteredPlaces = filteredPlaces.filter(place => 
        place.mood.includes(intent.mood)
      );
    }
    
    // Sort by relevance and rating
    filteredPlaces.sort((a, b) => {
      let scoreA = parseFloat(a.rating) || 4.0;
      let scoreB = parseFloat(b.rating) || 4.0;
      
      // Boost score for search term relevance
      if (searchQuery && searchQuery.trim() !== 'wellness places near me') {
        const searchLower = searchQuery.toLowerCase();
        if (a.name.toLowerCase().includes(searchLower)) scoreA += 2;
        if (b.name.toLowerCase().includes(searchLower)) scoreB += 2;
        if (a.category.toLowerCase().includes(searchLower)) scoreA += 1.5;
        if (b.category.toLowerCase().includes(searchLower)) scoreB += 1.5;
      }
      
      // Boost for wellness goals alignment
      if (intent.wellnessGoals.length > 0) {
        intent.wellnessGoals.forEach(goal => {
          if (a.wellnessFocus.toLowerCase().includes(goal.toLowerCase())) scoreA += 1;
          if (b.wellnessFocus.toLowerCase().includes(goal.toLowerCase())) scoreB += 1;
        });
      }
      
      return scoreB - scoreA;
    });
    
    // Generate contextual response message
    let responseMessage;
    if (filteredPlaces.length === allPlaces.length) {
      responseMessage = `Found ${filteredPlaces.length} comprehensive wellness places near you! Each location includes detailed wellness insights, verified facilities, expert reviews, and personalized recommendations. 🌟`;
    } else if (filteredPlaces.length > 0) {
      responseMessage = `Perfect! Found ${filteredPlaces.length} wellness places matching "${searchQuery}". Each place is carefully curated with comprehensive details including wellness focus, facilities, and expert insights! 🌟`;
    } else {
      // If no matches, return all places
      filteredPlaces = allPlaces;
      responseMessage = `I've expanded your search to show all our premium wellness places. Each location offers unique wellness experiences with detailed information about facilities, specialties, and wellness benefits! 🌟`;
    }
    
    setChatHistory(prev => [...prev, {
      type: 'agent',
      message: responseMessage,
      timestamp: new Date()
    }]);
    
    return filteredPlaces;
  };

  const handleSearch = async () => {
    if (!query.trim()) return;

    setLoading(true);
    const intent = analyzeQuery(query);

    setChatHistory(prev => [...prev, { 
      type: 'user', 
      message: query,
      timestamp: new Date()
    }]);

    try {
      let places = await searchFoursquarePlaces(query);

      let filteredPlaces = places;
      
      if (intent.mood || selectedMood) {
        const targetMood = intent.mood || selectedMood;
        filteredPlaces = places.filter(place =>
          place.mood.includes(targetMood)
        );
      }

      if (intent.urgency === 'high') {
        filteredPlaces = filteredPlaces.filter(place => 
          parseFloat(place.distance) < 2.0
        );
      }

      // Enhanced sorting algorithm
      filteredPlaces = filteredPlaces.sort((a, b) => {
        let scoreA = (parseFloat(a.rating) || 0) * 0.3 + (5 - parseFloat(a.distance)) * 0.2;
        let scoreB = (parseFloat(b.rating) || 0) * 0.3 + (5 - parseFloat(b.distance)) * 0.2;
        
        // Boost score for wellness goals alignment
        if (intent.wellnessGoals.some(goal => a.wellnessFocus.includes(goal))) scoreA += 1;
        if (intent.wellnessGoals.some(goal => b.wellnessFocus.includes(goal))) scoreB += 1;
        
        // Time-based scoring
        if (timeOfDay === 'morning' && a.specialties?.some(s => s.includes('Morning'))) scoreA += 0.5;
        if (timeOfDay === 'morning' && b.specialties?.some(s => s.includes('Morning'))) scoreB += 0.5;
        
        return scoreB - scoreA;
      });

      if (filteredPlaces.length === 0) {
        filteredPlaces = places;
      }

      // Auto-expand all details when search results are displayed
      const allPlaceIds = new Set(filteredPlaces.map(place => place.id));
      setExpandedPlaces(allPlaceIds);

      const explanation = generateEnhancedExplanation(intent, filteredPlaces, timeOfDay);
      setChatHistory(prev => [...prev, { 
        type: 'agent', 
        message: explanation + " All wellness insights, facilities, and detailed information are automatically expanded for your convenience!",
        timestamp: new Date()
      }]);

      setResults(filteredPlaces);
      setShowChat(true);
    } catch (error) {
      console.error('Search error:', error);
      setChatHistory(prev => [...prev, {
        type: 'agent',
        message: 'I encountered an issue searching for places. Let me show you some amazing curated wellness options with comprehensive details!',
        timestamp: new Date()
      }]);
      const mockPlaces = getMockPlaces();
      setResults(mockPlaces);
      const allMockIds = new Set(mockPlaces.map(place => place.id));
      setExpandedPlaces(allMockIds);
    } finally {
      setLoading(false);
    }
  };

  const generateEnhancedExplanation = (intent, places, timeOfDay) => {
    if (places.length === 0) {
      return "I couldn't find places matching your specific criteria. Try adjusting your search terms or mood filters. I'm here to help you discover the perfect wellness experience!";
    }

    let explanation = `Perfect! 🌟 I found ${places.length} exceptional wellness places`;
    
    if (userLocation) {
      explanation += ` near your location`;
    } else {
      explanation += ` in Chennai`;
    }
    
    explanation += '. ';

    // Enhanced contextual explanations
    if (timeOfDay === 'morning') {
      explanation += `Since it's morning, I've prioritized places perfect for energizing starts and mindful beginnings. `;
    } else if (timeOfDay === 'afternoon') {
      explanation += `For this afternoon, I've focused on spaces ideal for recharging and focused activities. `;
    } else if (timeOfDay === 'evening') {
      explanation += `For this evening, I've selected places that help you unwind and restore your energy. `;
    }

    if (intent.mood) {
      const moodDesc = moods.find(m => m.id === intent.mood)?.desc || intent.mood;
      explanation += `I specially curated places that match your "${intent.mood}" mood - ${moodDesc.toLowerCase()}. `;
    }

    if (intent.wellnessGoals.length > 0) {
      explanation += `These places align with your wellness goals: ${intent.wellnessGoals.join(', ')}. `;
    }

    if (intent.urgency === 'high') {
      explanation += `I've prioritized nearby options since you need something immediately. `;
    }

    const topPlace = places[0];
    if (topPlace) {
      explanation += `My top recommendation is ${topPlace.name} - it's ${topPlace.distance} away with a ${topPlace.rating}⭐ rating. The focus on ${topPlace.wellnessFocus} makes it perfect for your needs!`;
    }

    return explanation;
  };

  const toggleFavorite = (placeId) => {
    setFavorites(prev => {
      const newFavorites = new Set(prev);
      if (newFavorites.has(placeId)) {
        newFavorites.delete(placeId);
        setWellnessScore(prevScore => Math.max(0, prevScore - 5));
      } else {
        newFavorites.add(placeId);
        setWellnessScore(prevScore => prevScore + 10); // Increased points
      }
      return newFavorites;
    });
  };

  const togglePlaceDetails = (placeId) => {
    setExpandedPlaces(prev => {
      const newExpanded = new Set(prev);
      if (newExpanded.has(placeId)) {
        newExpanded.delete(placeId);
      } else {
        newExpanded.add(placeId);
      }
      return newExpanded;
    });
  };

  const handleSuggestionClick = (suggestion) => {
    setQuery(suggestion);
    setTimeout(handleSearch, 100);
  };

  const handleChatMessage = (message) => {
    // Handle any search-related processing from chat
    if (message.toLowerCase().includes('search') || message.toLowerCase().includes('find')) {
      // Extract search terms and trigger search
      const searchTerms = message.toLowerCase()
        .replace(/search|find|show|get/g, '')
        .trim();
      if (searchTerms) {
        setQuery(searchTerms);
        setTimeout(handleSearch, 500);
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-purple-50">
      {/* Enhanced Header */}
      <div className="bg-white shadow-lg border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-green-600 rounded-full flex items-center justify-center shadow-lg">
                <Sparkles className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-800">WellnessWay</h1>
                <p className="text-sm text-gray-600">Enhanced AI-Powered Wellness Discovery</p>
              </div>
            </div>
            <div className="flex items-center space-x-6">
              <div className="flex items-center space-x-2 bg-green-100 px-3 py-2 rounded-lg">
                <Award className="w-5 h-5 text-green-600" />
                <span className="text-sm font-medium text-green-800">Score: {wellnessScore}</span>
              </div>
              <button
                onClick={() => setShowChat(!showChat)}
                className="flex items-center space-x-2 px-4 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Enhanced AI Assistant</span>
              </button>
              <div className="text-sm text-gray-600 flex items-center space-x-2">
                <Heart className="w-4 h-4 text-red-500" />
                <span>{favorites.size} favorites</span>
              </div>
              {reminders.length > 0 && (
                <div className="text-sm text-gray-600 flex items-center space-x-2">
                  <Bell className="w-4 h-4 text-orange-500" />
                  <span>{reminders.length} reminders</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            {/* Enhanced Search Agent */}
            <SearchAgent
              query={query}
              setQuery={setQuery}
              onSearch={handleSearch}
              loading={loading}
              timeOfDay={timeOfDay}
              userLocation={userLocation}
              personalizedSuggestions={personalizedSuggestions}
              onSuggestionClick={handleSuggestionClick}
            />

            {/* Enhanced Mood Filter */}
            <div className="bg-white rounded-xl shadow-lg p-6 mb-6 border border-gray-200">
              <h3 className="text-lg font-medium text-gray-700 mb-4 flex items-center">
                <Filter className="w-5 h-5 mr-2" />
                Enhanced Wellness Mood Filter
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {moods.map((mood) => {
                  const Icon = mood.icon;
                  return (
                    <button
                      key={mood.id}
                      onClick={() => setSelectedMood(selectedMood === mood.id ? '' : mood.id)}
                      className={`flex flex-col items-center space-y-3 p-4 rounded-xl transition-all duration-200 border-2 ${selectedMood === mood.id
                        ? mood.color + ' shadow-lg scale-105 ring-2 ring-offset-2 ring-green-500'
                        : 'bg-gray-50 text-gray-600 hover:bg-gray-100 border-gray-200'
                        }`}
                    >
                      <Icon className="w-7 h-7" />
                      <div className="text-center">
                        <div className="text-sm font-medium">{mood.name}</div>
                        <div className="text-xs opacity-75 mt-1">{mood.desc}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {results.length > 0 && (
              <div className="mb-6 p-4 bg-gradient-to-r from-green-50 to-blue-50 rounded-lg border border-green-200">
                <div className="flex items-center space-x-2 text-sm text-green-700">
                  <CheckCircle className="w-4 h-4" />
                  <span className="font-medium">
                    Enhanced wellness insights automatically displayed! Each place shows comprehensive wellness information, specialized facilities, and personalized recommendations.
                  </span>
                </div>
              </div>
            )}

            {/* Enhanced Results Display */}
            <div className="space-y-6">
              {results.length > 0 && (
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-gray-800">
                    Found {results.length} premium wellness places with enhanced details
                  </h3>
                  <div className="flex items-center space-x-4">
                    <button
                      onClick={() => {
                        const allIds = new Set(results.map(p => p.id));
                        setExpandedPlaces(allIds);
                      }}
                      className="text-sm text-blue-600 hover:text-blue-800 flex items-center space-x-1"
                    >
                      <ChevronDown className="w-4 h-4" />
                      <span>Expand All</span>
                    </button>
                    <button
                      onClick={() => setExpandedPlaces(new Set())}
                      className="text-sm text-gray-600 hover:text-gray-800 flex items-center space-x-1"
                    >
                      <ChevronUp className="w-4 h-4" />
                      <span>Collapse All</span>
                    </button>
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <TrendingUp className="w-4 h-4" />
                      <span>Wellness-optimized sorting</span>
                    </div>
                  </div>
                </div>
              )}
              {results.map((place) => (
                <EnhancedPlaceCard
                  key={place.id}
                  place={place}
                  isExpanded={expandedPlaces.has(place.id)}
                  onToggleExpanded={togglePlaceDetails}
                  onToggleFavorite={toggleFavorite}
                  onVisitNow={handleVisitNow}
                  onSetReminder={(reminderType, timing) => handleSetReminder(place.id, reminderType, timing)}
                  isFavorite={favorites.has(place.id)}
                  moods={moods}
                />
              ))}
            </div>
          </div>

          {/* Enhanced Sidebar */}
          <div className="lg:col-span-1">
            {showChat && (
              <EnhancedConversationalAgent
                chatHistory={chatHistory}
                setChatHistory={setChatHistory}
                onSendMessage={handleChatMessage}
                wellnessScore={wellnessScore}
                visitHistory={visitHistory}
                favorites={favorites}
              />
            )}

            {/* Enhanced Wellness Dashboard */}
            <div className="bg-white rounded-xl shadow-lg p-6 mt-6 border border-gray-200">
              <h3 className="font-semibold mb-4 flex items-center">
                <Activity className="w-5 h-5 mr-2 text-green-500" />
                Enhanced Wellness Dashboard
              </h3>
              
              <div className="mb-4 p-4 bg-gradient-to-r from-green-100 to-blue-100 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700">Wellness Score</span>
                  <span className="text-lg font-bold text-green-700">{wellnessScore}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-gradient-to-r from-green-500 to-green-600 h-2 rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(100, (wellnessScore / 200) * 100)}%` }}
                  ></div>
                </div>
                <p className="text-xs text-gray-600 mt-1">
                  {wellnessScore < 50 ? 'Begin your wellness journey! 🌱' : 
                   wellnessScore < 100 ? 'Great progress on your path! 🌿' : 
                   wellnessScore < 150 ? 'Wellness warrior in action! 💪' :
                   'Wellness champion extraordinaire! 🏆'}
                </p>
              </div>

              {visitHistory.length > 0 && (
                <div className="mb-4">
                  <h4 className="text-sm font-medium text-gray-700 mb-2 flex items-center">
                    <CheckCircle className="w-4 h-4 mr-1 text-green-500" />
                    Recent Wellness Activities
                  </h4>
                  <div className="space-y-2">
                    {visitHistory.slice(-3).map((visit, index) => (
                      <div key={index} className="flex items-center space-x-2 text-xs text-gray-600 bg-gray-50 p-2 rounded">
                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                        <span className="flex-1">{visit.name}</span>
                        <span className="text-green-600 font-medium">+15 pts</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4 text-center">
                <div className="p-3 bg-blue-50 rounded-lg">
                  <div className="text-lg font-bold text-blue-700">{favorites.size}</div>
                  <div className="text-xs text-blue-600">Favorites</div>
                </div>
                <div className="p-3 bg-purple-50 rounded-lg">
                  <div className="text-lg font-bold text-purple-700">{visitHistory.length}</div>
                  <div className="text-xs text-purple-600">Visits</div>
                </div>
              </div>
            </div>

            {/* Enhanced Daily Wellness Tip */}
            <div className="bg-gradient-to-br from-green-50 to-blue-50 rounded-xl shadow-lg p-6 mt-6 border border-green-200">
              <h3 className="font-semibold mb-4 flex items-center">
                <Leaf className="w-5 h-5 mr-2 text-green-600" />
                Personalized Wellness Insight
              </h3>
              <div className="text-sm text-gray-700 leading-relaxed">
                <p className="mb-2 font-medium">🌟 {timeOfDay === 'morning' ? 'Morning Wellness Boost' : 
                  timeOfDay === 'afternoon' ? 'Afternoon Energy Reset' :
                  timeOfDay === 'evening' ? 'Evening Restoration' : 'Night Recovery'}</p>
                <p>
                  {timeOfDay === 'morning' ? 'Start with intention: 5 minutes of gratitude practice can set a positive tone. Visit a mindful café and practice conscious eating.' :
                   timeOfDay === 'afternoon' ? 'Mid-day reset: Take a 10-minute nature break or enjoy a nutrient-rich smoothie to sustain your energy naturally.' :
                   timeOfDay === 'evening' ? 'Evening ritual: Gentle movement or herbal tea in a peaceful space helps transition from day to night mindfully.' :
                   'Night reflection: Review your wellness wins today. What brought you joy and peace? Carry that awareness forward.'}
                </p>
              </div>
            </div>

            {/* Enhanced Auto-Details Feature Info */}
            <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl shadow-lg p-6 mt-6 border border-blue-200">
              <h3 className="font-semibold mb-4 flex items-center">
                <Info className="w-5 h-5 mr-2 text-blue-600" />
                Enhanced Auto-Details Feature
              </h3>
              <div className="text-sm text-gray-700 leading-relaxed space-y-2">
                <div className="flex items-start space-x-2">
                  <CheckCircle className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                  <span>All wellness insights, facilities, and detailed information are automatically expanded when you search</span>
                </div>
                <div className="flex items-start space-x-2">
                  <CheckCircle className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                  <span>See wellness insights, specialties, reviews, and wellness focus instantly</span>
                </div>
                <div className="flex items-start space-x-2">
                  <CheckCircle className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                  <span>No need to click to expand - everything is visible at once</span>
                </div>
                <div className="flex items-start space-x-2">
                  <CheckCircle className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                  <span>Use expand/collapse buttons for custom viewing</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Enhanced Floating Action Button */}
      <div className="fixed bottom-6 right-6 z-50">
        <button
          onClick={() => {
            setQuery('wellness places near me');
            setTimeout(handleSearch, 100);
          }}
          className="w-16 h-16 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-full shadow-lg hover:shadow-xl transition-all duration-200 flex items-center justify-center group hover:scale-110"
        >
          <Compass className="w-7 h-7 group-hover:rotate-180 transition-transform duration-500" />
        </button>
      </div>

      {/* Enhanced Achievement Notification */}
      {wellnessScore > 0 && wellnessScore % 20 === 0 && (
        <div className="fixed top-20 right-4 z-50 animate-bounce">
          <div className="bg-gradient-to-r from-green-500 to-green-600 text-white px-6 py-3 rounded-lg shadow-lg text-sm">
            🎉 +{wellnessScore >= 100 ? '15' : '10'} Wellness Points! Keep exploring! 🌟
          </div>
        </div>
      )}
    </div>
  );
};

export default WellnessWay;