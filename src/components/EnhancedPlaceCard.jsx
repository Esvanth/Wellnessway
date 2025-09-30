import React, { useState } from 'react';
import {
  Star, Heart, Calendar, MessageCircle, Navigation, Share,
  MapPin, Clock, Phone, Globe, Info, Wifi, CreditCard,
  Sun, Users, Target, ChevronDown, ChevronUp, Bell,
  Leaf, Zap, Droplets, Focus
} from 'lucide-react';

const EnhancedPlaceCard = ({ 
  place, 
  isExpanded, 
  onToggleExpanded, 
  onToggleFavorite, 
  onVisitNow, 
  onSetReminder,
  isFavorite,
  moods 
}) => {
  const [showReminderModal, setShowReminderModal] = useState(false);

  const getMoodIcon = (moodId) => {
    const moodIcons = {
      calm: Leaf,
      energize: Zap,
      detox: Droplets,
      focus: Target
    };
    return moodIcons[moodId] || Leaf;
  };

  const WellnessInsights = ({ place }) => (
    <div className="bg-gradient-to-r from-green-50 to-blue-50 p-4 rounded-lg border border-green-200 mb-4">
      <h4 className="text-sm font-medium text-gray-800 mb-2 flex items-center">
        <Target className="w-4 h-4 mr-2 text-green-600" />
        Wellness Insights
      </h4>
      <div className="space-y-2 text-sm">
        <p className="text-gray-700">
          <span className="font-medium">Primary Benefits:</span> {place.wellnessFocus}
        </p>
        <p className="text-gray-700">
          <span className="font-medium">Best Experience:</span> {place.bestTime}
        </p>
        <div className="flex flex-wrap gap-1 mt-2">
          {place.wellnessKeywords?.map((keyword, index) => (
            <span key={index} className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs">
              {keyword}
            </span>
          ))}
        </div>
      </div>
    </div>
  );

  const ReminderModal = ({ onClose, onSetReminder }) => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
        <h3 className="text-lg font-semibold mb-4">Set Visit Reminder</h3>
        <div className="space-y-4">
          <button
            onClick={() => {
              onSetReminder('today', '1 hour');
              onClose();
            }}
            className="w-full p-3 text-left hover:bg-gray-50 rounded-lg border"
          >
            Remind me in 1 hour
          </button>
          <button
            onClick={() => {
              onSetReminder('tomorrow', 'morning');
              onClose();
            }}
            className="w-full p-3 text-left hover:bg-gray-50 rounded-lg border"
          >
            Tomorrow morning
          </button>
          <button
            onClick={() => {
              onSetReminder('weekend', 'Saturday');
              onClose();
            }}
            className="w-full p-3 text-left hover:bg-gray-50 rounded-lg border"
          >
            This weekend
          </button>
        </div>
        <button
          onClick={onClose}
          className="mt-4 w-full p-2 bg-gray-200 rounded-lg"
        >
          Cancel
        </button>
      </div>
    </div>
  );

  return (
    <>
      <div className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100 hover:border-green-200 transform hover:-translate-y-1">
        {/* Header Section */}
        <div className="p-6 pb-4">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center space-x-3">
              <div className="text-3xl">{place.image}</div>
              <div>
                <h3 className="font-bold text-lg text-gray-800">{place.name}</h3>
                <p className="text-sm text-gray-500">{place.category}</p>
                <div className="flex items-center mt-1">
                  <Star className="w-4 h-4 text-yellow-500 fill-current" />
                  <span className="text-sm text-gray-600 ml-1">{place.rating}</span>
                  <span className="text-xs text-gray-400 ml-2">{place.priceRange}</span>
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => onToggleFavorite(place.id)}
                className={`p-2 rounded-full transition-colors ${isFavorite
                  ? 'bg-red-100 text-red-500'
                  : 'bg-gray-100 text-gray-400 hover:bg-red-100 hover:text-red-500'
                  }`}
              >
                <Heart className="w-5 h-5" fill={isFavorite ? "currentColor" : "none"} />
              </button>
              <button
                onClick={() => setShowReminderModal(true)}
                className="p-2 rounded-full bg-blue-100 text-blue-600 hover:bg-blue-200 transition-colors"
              >
                <Bell className="w-5 h-5" />
              </button>
              <button
                onClick={() => onToggleExpanded(place.id)}
                className="p-2 rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors"
              >
                {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Basic Info */}
          <div className="space-y-3 mb-4">
            <div className="flex items-center text-sm text-gray-600">
              <MapPin className="w-4 h-4 mr-2" />
              {place.address} • {place.distance}
            </div>
            <div className="flex items-center text-sm text-gray-600">
              <Clock className="w-4 h-4 mr-2" />
              {place.hours}
            </div>
            <div className="flex items-center text-sm text-gray-600">
              <Phone className="w-4 h-4 mr-2" />
              {place.phone}
            </div>
          </div>

          <p className="text-sm text-gray-700 mb-4">{place.description}</p>

          {/* Mood Tags */}
          <div className="flex flex-wrap gap-2 mb-4">
            {place.mood?.map((mood, index) => {
              const moodConfig = moods.find(m => m.id === mood);
              const MoodIcon = getMoodIcon(mood);
              return (
                <span key={index} className={`px-3 py-1 rounded-full text-xs border flex items-center space-x-1 ${moodConfig?.color}`}>
                  <MoodIcon className="w-3 h-3" />
                  <span>{moodConfig?.name}</span>
                </span>
              );
            })}
          </div>
        </div>

        {/* Expanded Details */}
        {isExpanded && (
          <div className="px-6 pb-4 border-t border-gray-100">
            <div className="pt-4 space-y-6">
              {/* Wellness Insights */}
              <WellnessInsights place={place} />

              {/* Specialties */}
              {place.specialties && (
                <div>
                  <h4 className="text-sm font-medium text-gray-800 mb-2 flex items-center">
                    <Star className="w-4 h-4 mr-2 text-yellow-500" />
                    Specialties
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {place.specialties.map((specialty, index) => (
                      <span key={index} className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs">
                        {specialty}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Enhanced Facilities */}
              {place.facilities && (
                <div>
                  <h4 className="text-sm font-medium text-gray-800 mb-2 flex items-center">
                    <Info className="w-4 h-4 mr-2 text-blue-500" />
                    Facilities & Amenities
                  </h4>
                  <div className="grid grid-cols-2 gap-2">
                    {place.facilities.map((facility, index) => (
                      <div key={index} className="flex items-center space-x-2 text-xs text-gray-600">
                        <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                        <span>{facility}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Enhanced Information Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-3">
                  <div className="flex items-center text-sm text-gray-600">
                    <Sun className="w-4 h-4 mr-2 text-orange-500" />
                    <span className="font-medium">Ambiance:</span>
                    <span className="ml-2">{place.ambiance}</span>
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <Users className="w-4 h-4 mr-2 text-purple-500" />
                    <span className="font-medium">Crowd Level:</span>
                    <span className="ml-2">{place.crowdLevel}</span>
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <Wifi className="w-4 h-4 mr-2 text-blue-500" />
                    <span className="font-medium">WiFi:</span>
                    <span className="ml-2">{place.wifiQuality}</span>
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="bg-green-50 p-3 rounded-lg">
                    <div className="flex items-center text-sm text-green-700 mb-1">
                      <Clock className="w-4 h-4 mr-2" />
                      <span className="font-medium">Optimal Visit Time</span>
                    </div>
                    <p className="text-xs text-green-600">{place.bestTime}</p>
                  </div>
                </div>
              </div>

              {/* Payment & Accessibility */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h4 className="text-sm font-medium text-gray-800 mb-2 flex items-center">
                    <CreditCard className="w-4 h-4 mr-2 text-green-500" />
                    Payment Options
                  </h4>
                  <div className="flex flex-wrap gap-1">
                    {place.paymentMethods?.map((method, index) => (
                      <span key={index} className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs">
                        {method}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-gray-800 mb-2">
                    Accessibility & Parking
                  </h4>
                  <p className="text-xs text-gray-600">{place.accessibility}</p>
                  <p className="text-xs text-gray-600 mt-1">{place.parking}</p>
                </div>
              </div>

              {/* Website */}
              {place.website && place.website !== 'N/A' && (
                <div className="flex items-center text-sm text-blue-600">
                  <Globe className="w-4 h-4 mr-2" />
                  <a href={`https://${place.website}`} target="_blank" rel="noopener noreferrer" className="hover:underline">
                    {place.website}
                  </a>
                </div>
              )}

              {/* Enhanced Reviews */}
              {place.reviews && place.reviews.length > 0 && (
                <div>
                  <h4 className="text-sm font-medium text-gray-800 mb-2 flex items-center">
                    <MessageCircle className="w-4 h-4 mr-2 text-blue-500" />
                    Wellness Reviews
                  </h4>
                  <div className="space-y-2">
                    {place.reviews.slice(0, 2).map((review, index) => (
                      <div key={index} className="bg-gray-50 p-3 rounded-lg">
                        <div className="flex items-center mb-1">
                          <div className="flex">
                            {[...Array(review.rating)].map((_, i) => (
                              <Star key={i} className="w-3 h-3 text-yellow-500 fill-current" />
                            ))}
                          </div>
                          <span className="text-xs text-gray-500 ml-2">- {review.author}</span>
                        </div>
                        <p className="text-xs text-gray-700">{review.comment}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Tags */}
              <div className="flex flex-wrap gap-2">
                {place.tags?.map((tag, index) => (
                  <span key={index} className="px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-xs">
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Enhanced Action Buttons */}
        <div className="p-6 pt-4 bg-gray-50 rounded-b-xl">
          <div className="flex space-x-2">
            <button
              onClick={() => onVisitNow(place)}
              className="flex-1 bg-gradient-to-r from-green-500 to-green-600 text-white px-4 py-3 rounded-lg text-sm hover:from-green-600 hover:to-green-700 transition-all duration-200 flex items-center justify-center space-x-2 shadow-md"
            >
              <Navigation className="w-4 h-4" />
              <span>Get Directions</span>
            </button>
            <button
              onClick={() => setShowReminderModal(true)}
              className="px-4 py-3 border border-gray-300 rounded-lg text-sm hover:bg-gray-100 transition-colors flex items-center justify-center"
            >
              <Bell className="w-4 h-4" />
            </button>
            <button
              className="px-4 py-3 border border-gray-300 rounded-lg text-sm hover:bg-gray-100 transition-colors flex items-center justify-center"
            >
              <Share className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Reminder Modal */}
      {showReminderModal && (
        <ReminderModal
          onClose={() => setShowReminderModal(false)}
          onSetReminder={onSetReminder}
        />
      )}
    </>
  );
};

export default EnhancedPlaceCard;