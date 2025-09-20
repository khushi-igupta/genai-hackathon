
import React from 'react';

const LoadingScreen: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center text-center p-8 bg-white rounded-lg shadow-xl max-w-2xl mx-auto">
      <div className="w-16 h-16 border-4 border-blue-500 border-dashed rounded-full animate-spin mb-6"></div>
      <h2 className="text-2xl font-bold text-gray-800 mb-2">Crafting Your Perfect Journey...</h2>
      <p className="text-gray-600">Our AI is analyzing your preferences to build a personalized itinerary. This might take a moment.</p>
    </div>
  );
};

export default LoadingScreen;
