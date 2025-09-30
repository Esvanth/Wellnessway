import React, { useState, useEffect, useRef } from 'react';
import { 
  MessageCircle, Sparkles, Send, User, Bot, 
  ThumbsUp, ThumbsDown, Copy 
} from 'lucide-react';

const EnhancedConversationalAgent = ({ 
  chatHistory, 
  setChatHistory, 
  onSendMessage,
  wellnessScore,
  visitHistory,
  favorites 
}) => {
  const [message, setMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatHistory]);

  const generatePersonalizedResponse = (userMessage, context) => {
    const msg = userMessage.toLowerCase();
    
    // Analyze user intent and provide contextual responses
    if (msg.includes('recommend') || msg.includes('suggest')) {
      return generateRecommendationResponse(context);
    } else if (msg.includes('favorite') || msg.includes('save')) {
      return generateFavoriteResponse(context);
    } else if (msg.includes('wellness') || msg.includes('health')) {
      return generateWellnessAdviceResponse(context);
    } else if (msg.includes('near me') || msg.includes('nearby')) {
      return generateLocationResponse(context);
    } else {
      return generateGenericHelpfulResponse(context);
    }
  };

  const generateRecommendationResponse = (context) => {
    const responses = [
      `Based on your wellness score of ${context.wellnessScore}, I'd recommend exploring places that align with your current goals. `,
      `Given your visit history, you seem to enjoy ${context.visitHistory.length > 0 ? 'discovering new wellness spots' : 'wellness experiences'}. `,
      `I notice you have ${context.favorites.size} favorites! Let me find similar places that match your preferences. `
    ];
    
    return responses[Math.floor(Math.random() * responses.length)] + 
           "Would you like me to search for specific types of wellness places?";
  };

  const generateFavoriteResponse = (context) => {
    return `You currently have ${context.favorites.size} favorite wellness spots! Managing your favorites helps me understand your preferences better. Would you like me to find places similar to your favorites?`;
  };

  const generateWellnessAdviceResponse = (context) => {
    const advice = [
      "Regular wellness activities can boost both physical and mental health. Even 15 minutes of mindful breathing can make a difference!",
      "Consider creating a wellness routine that includes both active and calming activities throughout the week.",
      "Your wellness journey is unique - listen to your body and choose activities that bring you joy and peace."
    ];
    
    const baseAdvice = advice[Math.floor(Math.random() * advice.length)];
    const scoreBonus = context.wellnessScore > 50 ? " You're making great progress with your wellness score!" : " Keep building those healthy habits!";
    
    return baseAdvice + scoreBonus;
  };

  const generateLocationResponse = (context) => {
    const hasVisits = context.visitHistory.length > 0;
    const suggestion = hasVisits ? "Based on your visit history, " : "";
    return `${suggestion}I can help you find wellness places in your area! Just tell me what kind of experience you're looking for - calming, energizing, detox, or focus-oriented.`;
  };

  const generateGenericHelpfulResponse = (context) => {
    const hasFavorites = context.favorites.size > 0;
    const personalTouch = hasFavorites ? ` I see you have ${context.favorites.size} favorites, which helps me understand your preferences!` : "";
    return `I'm here to help you discover amazing wellness places! You can ask me about specific types of places, get recommendations based on your mood, or let me know what wellness goals you have in mind.${personalTouch}`;
  };

  const handleSendMessage = async () => {
    if (!message.trim()) return;

    const userMessage = {
      type: 'user',
      message: message.trim(),
      timestamp: new Date()
    };

    setChatHistory(prev => [...prev, userMessage]);
    setMessage('');
    setIsTyping(true);

    // Simulate AI thinking time
    setTimeout(() => {
      const context = { wellnessScore, visitHistory, favorites };
      const aiResponse = generatePersonalizedResponse(message, context);
      
      const botMessage = {
        type: 'agent',
        message: aiResponse,
        timestamp: new Date(),
        helpful: null // For feedback
      };

      setChatHistory(prev => [...prev, botMessage]);
      setIsTyping(false);
    }, 1000 + Math.random() * 1000);

    // Call the parent handler for any search-related processing
    if (onSendMessage) {
      onSendMessage(message);
    }
  };

  const handleFeedback = (messageIndex, isHelpful) => {
    setChatHistory(prev => 
      prev.map((msg, index) => 
        index === messageIndex ? { ...msg, helpful: isHelpful } : msg
      )
    );
  };

  const copyMessage = (messageText) => {
    navigator.clipboard.writeText(messageText);
  };

  const MessageBubble = ({ chat, index }) => (
    <div className={`p-4 rounded-lg ${chat.type === 'user'
      ? 'bg-blue-100 text-blue-800 ml-4 rounded-tl-none'
      : 'bg-green-100 text-green-800 mr-4 rounded-tr-none'
      } shadow-sm group`}>
      <div className="flex items-center justify-between mb-1">
        <div className="flex items-center space-x-2">
          {chat.type === 'user' ? (
            <User className="w-4 h-4" />
          ) : (
            <Bot className="w-4 h-4" />
          )}
          <span className="text-xs font-medium opacity-70">
            {chat.type === 'user' ? 'You' : 'WellnessWay AI'}
          </span>
          <span className="text-xs opacity-50">
            {chat.timestamp ? new Date(chat.timestamp).toLocaleTimeString() : ''}
          </span>
        </div>
        
        <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => copyMessage(chat.message)}
            className="p-1 hover:bg-white hover:bg-opacity-50 rounded"
          >
            <Copy className="w-3 h-3" />
          </button>
        </div>
      </div>
      
      <div className="text-sm leading-relaxed">{chat.message}</div>
      
      {/* Feedback for AI messages */}
      {chat.type === 'agent' && (
        <div className="flex items-center space-x-2 mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <span className="text-xs text-gray-600">Was this helpful?</span>
          <button
            onClick={() => handleFeedback(index, true)}
            className={`p-1 rounded ${chat.helpful === true ? 'bg-green-200' : 'hover:bg-green-200'}`}
          >
            <ThumbsUp className="w-3 h-3" />
          </button>
          <button
            onClick={() => handleFeedback(index, false)}
            className={`p-1 rounded ${chat.helpful === false ? 'bg-red-200' : 'hover:bg-red-200'}`}
          >
            <ThumbsDown className="w-3 h-3" />
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 sticky top-8 border border-gray-200">
      <h3 className="font-semibold mb-4 flex items-center">
        <MessageCircle className="w-5 h-5 mr-2 text-blue-500" />
        Enhanced AI Wellness Assistant
      </h3>
      
      <div className="space-y-4 max-h-96 overflow-y-auto mb-4">
        {chatHistory.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            <Sparkles className="w-12 h-12 mx-auto mb-3 text-green-300" />
            <p className="mb-2">Hi! I'm your enhanced AI Wellness Assistant 🌟</p>
            <p className="text-xs">I provide personalized recommendations and understand your wellness journey!</p>
          </div>
        )}
        
        {chatHistory.map((chat, index) => (
          <MessageBubble key={index} chat={chat} index={index} />
        ))}
        
        {isTyping && (
          <div className="bg-green-100 text-green-800 mr-4 rounded-tr-none p-4 rounded-lg">
            <div className="flex items-center space-x-2">
              <Bot className="w-4 h-4" />
              <span className="text-xs font-medium">WellnessWay AI is thinking...</span>
            </div>
            <div className="flex space-x-1 mt-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-bounce"></div>
              <div className="w-2 h-2 bg-green-500 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
              <div className="w-2 h-2 bg-green-500 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>
      
      {/* Enhanced Message Input */}
      <div className="flex space-x-2">
        <input
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
          placeholder="Ask me about wellness places, get recommendations..."
          className="flex-1 px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
        />
        <button
          onClick={handleSendMessage}
          disabled={!message.trim() || isTyping}
          className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
      
      {/* Quick Actions */}
      <div className="mt-3 flex flex-wrap gap-2">
        {[
          "Find calm places near me",
          "Show energizing wellness spots",
          "Recommend detox locations",
          "Focus-friendly places"
        ].map((suggestion, index) => (
          <button
            key={index}
            onClick={() => {
              setMessage(suggestion);
              setTimeout(handleSendMessage, 100);
            }}
            className="px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded hover:bg-gray-200 transition-colors"
          >
            {suggestion}
          </button>
        ))}
      </div>
    </div>
  );
};

export default EnhancedConversationalAgent;


