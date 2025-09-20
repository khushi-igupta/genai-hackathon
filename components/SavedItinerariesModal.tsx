import React, { useState } from 'react';
import { Itinerary } from '../types';

interface SavedItinerariesModalProps {
  itineraries: Itinerary[];
  onLoad: (id: string) => void;
  onDelete: (id: string) => void;
  onClose: () => void;
}

const SavedItinerariesModal: React.FC<SavedItinerariesModalProps> = ({ itineraries, onLoad, onDelete, onClose }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredItineraries = itineraries.filter(itinerary =>
    itinerary.tripTitle.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
      aria-modal="true"
      role="dialog"
    >
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[80vh] flex flex-col">
        <div className="flex justify-between items-center p-4 border-b">
          <h2 className="text-2xl font-bold text-gray-800">My Saved Trips</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-800" aria-label="Close modal">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
          </button>
        </div>

        <div className="p-6 overflow-y-auto">
          {itineraries.length > 0 && (
            <div className="mb-4">
              <label htmlFor="search-trips" className="sr-only">Search Trips</label>
              <input
                type="text"
                id="search-trips"
                placeholder="Search by trip title..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                aria-label="Search saved trips by title"
              />
            </div>
          )}
          
          {itineraries.length === 0 ? (
            <div className="text-center py-12">
                <p className="text-gray-500">You haven't saved any trips yet.</p>
                <p className="text-gray-400 text-sm mt-2">Once you generate and save an itinerary, it will appear here.</p>
            </div>
          ) : filteredItineraries.length === 0 ? (
             <div className="text-center py-12">
                <p className="text-gray-500">No trips found matching your search.</p>
            </div>
          ) : (
            <ul className="space-y-4">
              {filteredItineraries.map((itinerary) => (
                <li key={itinerary.id} className="p-4 border rounded-lg flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:bg-gray-50 transition-colors">
                  <div className="flex-grow">
                    <p className="font-bold text-gray-800">{itinerary.tripTitle}</p>
                    <p className="text-sm text-gray-500">
                        {itinerary.days.length} days | Total Cost: ${itinerary.totalEstimatedCost.toLocaleString()}
                    </p>
                  </div>
                  <div className="flex-shrink-0 flex items-center gap-2 mt-2 sm:mt-0">
                    <button onClick={() => onLoad(itinerary.id!)} className="bg-blue-600 text-white font-semibold py-1 px-4 rounded-md hover:bg-blue-700 text-sm">
                      Load
                    </button>
                    <button onClick={() => onDelete(itinerary.id!)} className="bg-red-500 text-white font-semibold py-1 px-4 rounded-md hover:bg-red-600 text-sm">
                      Delete
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
         <div className="p-4 border-t text-right">
            <button onClick={onClose} className="bg-gray-200 text-gray-800 font-bold py-2 px-6 rounded-lg hover:bg-gray-300 transition">
                Close
            </button>
        </div>
      </div>
    </div>
  );
};

export default SavedItinerariesModal;