import React, { useState } from 'react';
import { TripPreferences } from '../types';

interface TripFormProps {
  onSubmit: (preferences: TripPreferences) => void;
  isLoading: boolean;
}

const interestOptions = [
  'Adventure', 'Relaxation', 'Culture', 'Foodie', 'History', 'Nature', 'Nightlife', 'Shopping', 'Family Friendly'
];

const TripForm: React.FC<TripFormProps> = ({ onSubmit, isLoading }) => {
  const [destination, setDestination] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [budget, setBudget] = useState('Moderate');
  const [maxBudget, setMaxBudget] = useState('');
  const [interests, setInterests] = useState<string[]>([]);
  const [travelers, setTravelers] = useState(2);
  const [error, setError] = useState<string | null>(null);

  const handleInterestChange = (interest: string) => {
    setInterests(prev =>
      prev.includes(interest) ? prev.filter(i => i !== interest) : [...prev, interest]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!destination || !startDate || !endDate || interests.length === 0) {
        setError('Please fill in all required fields: Destination, Dates, and at least one Interest.');
        return;
    }
    setError(null);
    onSubmit({ 
      destination, 
      startDate, 
      endDate, 
      budget, 
      interests, 
      travelers,
      maxBudget: maxBudget ? parseInt(maxBudget, 10) : undefined
    });
  };

  return (
    <div className="max-w-3xl mx-auto bg-white p-8 rounded-2xl shadow-2xl">
      <h2 className="text-3xl font-bold text-gray-800 mb-2">Plan Your Dream Trip</h2>
      <p className="text-gray-500 mb-8">Tell us your preferences, and our AI will craft the perfect itinerary for you.</p>

      {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg relative mb-6" role="alert">{error}</div>}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="destination" className="block text-sm font-medium text-gray-700 mb-1">Destination</label>
            <input type="text" id="destination" value={destination} onChange={e => setDestination(e.target.value)} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500" placeholder="e.g., Paris, France" required />
          </div>
           <div>
            <label htmlFor="travelers" className="block text-sm font-medium text-gray-700 mb-1">Travelers</label>
            <input type="number" id="travelers" value={travelers} onChange={e => setTravelers(parseInt(e.target.value))} min="1" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500" required />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="start-date" className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
            <input type="date" id="start-date" value={startDate} onChange={e => setStartDate(e.target.value)} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500" required />
          </div>
          <div>
            <label htmlFor="end-date" className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
            <input type="date" id="end-date" value={endDate} onChange={e => setEndDate(e.target.value)} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500" required />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="budget" className="block text-sm font-medium text-gray-700 mb-1">Budget Level</label>
            <select id="budget" value={budget} onChange={e => setBudget(e.target.value)} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500">
              <option>Economy</option>
              <option>Moderate</option>
              <option>Luxury</option>
            </select>
          </div>
          <div>
            <label htmlFor="max-budget" className="block text-sm font-medium text-gray-700 mb-1">Maximum Budget (USD, Optional)</label>
            <input type="number" id="max-budget" value={maxBudget} onChange={e => setMaxBudget(e.target.value)} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500" placeholder="e.g., 2000" min="0" />
          </div>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Interests (select at least one)</label>
          <div className="flex flex-wrap gap-2">
            {interestOptions.map(interest => (
              <button key={interest} type="button" onClick={() => handleInterestChange(interest)} className={`px-4 py-2 text-sm rounded-full transition-colors duration-200 ${interests.includes(interest) ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}>
                {interest}
              </button>
            ))}
          </div>
        </div>

        <div>
          <button type="submit" disabled={isLoading} className="w-full bg-blue-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-blue-300 transition-transform transform hover:scale-105 disabled:scale-100">
            {isLoading ? 'Generating...' : 'Generate Itinerary'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default TripForm;