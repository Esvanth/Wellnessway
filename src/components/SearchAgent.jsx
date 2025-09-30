import { useState, useEffect } from 'react';
import { Search, Sparkles, MapPin, Clock, Compass, Info } from 'lucide-react';

const SearchAgent = ({ 
  query, 
  setQuery, 
  onSearch, 
  loading, 
  timeOfDay, 
  userLocation,
  personalizedSuggestions,
  onSuggestionClick 
}) => {
  const [searchSuggestions, setSearchSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Enhanced NLP suggestions based on current context
  useEffect(() => {
    if (query.length > 2) {
      const suggestions = generateSmartSuggestions(query, timeOfDay, userLocation);
      setSearchSuggestions(suggestions);
      setShowSuggestions(true);
    } else {
      setShowSuggestions(false);
    }
  }, [query, timeOfDay, userLocation]);

  const generateSmartSuggestions = (userQuery, time, location) => {
    const baseSuggestions = [
      `${userQuery} with quiet atmosphere`,
      `${userQuery} near me with parking`,
      `${userQuery} with vegan options`,
      `${userQuery} for ${time} time`,
      `organic ${userQuery} places`,
      `${userQuery} with outdoor seating`
    ];

    // Context-aware suggestions based on time
    if (time === 'morning') {
      baseSuggestions.push(`${userQuery} perfect for morning meditation`);
    } else if (time === 'evening') {
      baseSuggestions.push(`${userQuery} for relaxing evening`);
    }

    // Location-aware suggestions
    if (location) {
      baseSuggestions.push(`${userQuery} within walking distance`);
      baseSuggestions.push(`best rated ${userQuery} nearby`);
    } else {
      baseSuggestions.push(`${userQuery} in Chennai area`);
    }

    return baseSuggestions.slice(0, 4);
  };

  const handleSuggestionClick = (suggestion) => {
    setQuery(suggestion);
    setShowSuggestions(false);
    setTimeout(() => onSearch(), 100);
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 mb-6 border border-gray-200">
      <h2 className="text-xl font-semibold mb-4 flex items-center">
        <Sparkles className="w-5 h-5 mr-2 text-green-500" />
        Enhanced Wellness Discovery Agent
      </h2>
      
      <div className="relative">
        <div className="flex space-x-3 mb-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && onSearch()}
              onFocus={() => setShowSuggestions(query.length > 2)}
              placeholder="E.g., 'Find me a peaceful café with vegan options for morning meditation'"
              className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
            
            {/* Smart Suggestions Dropdown */}
            {showSuggestions && searchSuggestions.length > 0 && (
              <div className="absolute top-full left-0 right-0 bg-white border border-gray-200 rounded-lg shadow-lg z-10 mt-1">
                {searchSuggestions.map((suggestion, index) => (
                  <button
                    key={index}
                    onClick={() => handleSuggestionClick(suggestion)}
                    className="w-full text-left px-4 py-2 hover:bg-gray-50 border-b border-gray-100 last:border-b-0 text-sm"
                  >
                    <div className="flex items-center space-x-2">
                      <Sparkles className="w-3 h-3 text-green-500" />
                      <span>{suggestion}</span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
          
          <button
            onClick={onSearch}
            disabled={loading}
            className="px-6 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg hover:from-green-600 hover:to-green-700 transition-all duration-200 disabled:opacity-50 shadow-md"
          >
            {loading ? (
              <div className="flex items-center space-x-2">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Analyzing...</span>
              </div>
            ) : (
              'Discover'
            )}
          </button>
        </div>

        {/* Context Info */}
        <div className="flex items-center space-x-4 text-xs text-gray-500 mb-4">
          <div className="flex items-center space-x-1">
            <Clock className="w-3 h-3" />
            <span className="capitalize">{timeOfDay}</span>
          </div>
          <div className="flex items-center space-x-1">
            <MapPin className="w-3 h-3" />
            <span>{userLocation ? 'Location Detected' : 'Chennai (Default)'}</span>
          </div>
          {userLocation && (
            <div className="flex items-center space-x-1">
              <Compass className="w-3 h-3" />
              <span>GPS Enabled</span>
            </div>
          )}
          <div className="flex items-center space-x-1 bg-blue-50 px-2 py-1 rounded">
            <Info className="w-3 h-3 text-blue-600" />
            <span className="text-blue-600">AI-Powered Search</span>
          </div>
        </div>
      </div>

      {/* Smart Suggestions Based on Time */}
      <div className="mt-4">
        <h3 className="text-sm font-medium text-gray-700 mb-3">Smart Suggestions for {timeOfDay}</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {personalizedSuggestions.map((suggestion, index) => (
            <button
              key={index}
              onClick={() => onSuggestionClick(suggestion)}
              className="text-left p-3 text-sm text-gray-700 hover:bg-gradient-to-r hover:from-green-50 hover:to-blue-50 rounded-lg transition-all duration-200 border border-transparent hover:border-green-200"
            >
              <div className="flex items-center space-x-2">
                <Sparkles className="w-4 h-4 text-green-500" />
                <span>{suggestion}</span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SearchAgent;


