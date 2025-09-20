// Implementing the main App component, which orchestrates the UI and state management.
import React, { useState, useEffect } from 'react';
import { TripPreferences, Itinerary } from './types';
import { generateItinerary, refineItinerary } from './services/geminiService';
import * as storage from './services/storageService';
import TripForm from './components/TripForm';
import LoadingScreen from './components/LoadingScreen';
import ItineraryDisplay from './components/ItineraryDisplay';
import Auth from './components/Auth';
import SavedItinerariesModal from './components/SavedItinerariesModal';

function App() {
  const [preferences, setPreferences] = useState<TripPreferences | null>(null);
  const [itinerary, setItinerary] = useState<Itinerary | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<string | null>(null);
  const [savedItineraries, setSavedItineraries] = useState<Itinerary[]>([]);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

  useEffect(() => {
    const data = storage.loadData();
    if (data.currentUser) {
      setCurrentUser(data.currentUser);
      setSavedItineraries(data.itineraries[data.currentUser] || []);
    }
  }, []);

  const handleLogin = (email: string) => {
    const data = storage.login(email);
    setCurrentUser(data.currentUser);
    setSavedItineraries(data.itineraries[email] || []);
  };
  
  const handleLogout = () => {
    storage.logout();
    setCurrentUser(null);
    setItinerary(null);
    setPreferences(null);
    setSavedItineraries([]);
  };

  const handleFormSubmit = async (prefs: TripPreferences) => {
    setIsLoading(true);
    setError(null);
    setItinerary(null);
    setPreferences(prefs);

    try {
      const result = await generateItinerary(prefs);
      setItinerary(result);
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setItinerary(null);
    setPreferences(null);
    setError(null);
  };

  const handleSaveItinerary = () => {
    if (itinerary && currentUser) {
      try {
        const data = storage.saveItinerary(currentUser, itinerary);
        setSavedItineraries(data.itineraries[currentUser]);
        alert('Itinerary saved to your profile!');
      } catch (err) {
        console.error("Failed to save itinerary:", err);
        setError('Could not save the itinerary. Storage might be full.');
      }
    }
  };

  const handleLoadItinerary = (itineraryId: string) => {
    const itineraryToLoad = savedItineraries.find(it => it.id === itineraryId);
    if (itineraryToLoad) {
      setItinerary(itineraryToLoad);
      setError(null);
      setPreferences(null);
      setIsModalOpen(false);
    }
  };
  
  const handleDeleteItinerary = (itineraryId: string) => {
    if(currentUser && window.confirm('Are you sure you want to delete this itinerary?')) {
        const data = storage.deleteItinerary(currentUser, itineraryId);
        setSavedItineraries(data.itineraries[currentUser]);
    }
  }
  
  const handleRefineItinerary = async (currentItinerary: Itinerary, refinementRequest: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await refineItinerary(currentItinerary, refinementRequest);
      // Preserve the original ID so saving after refining acts as an update
      result.id = currentItinerary.id;
      setItinerary(result);
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred during refinement.');
    } finally {
      setIsLoading(false);
    }
  };

  const renderContent = () => {
    if (!currentUser) {
      return <Auth onLogin={handleLogin} />;
    }
    if (isLoading) {
      return <LoadingScreen />;
    }
    if (error) {
        return (
            <div className="text-center max-w-2xl mx-auto">
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg relative mb-6" role="alert">
                    <strong className="font-bold">Oh no! </strong>
                    <span className="block sm:inline">{error}</span>
                </div>
                <button onClick={handleReset} className="bg-blue-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
                    Try Again
                </button>
            </div>
        );
    }
    if (itinerary) {
      const isCurrentItinerarySaved = savedItineraries.some(it => it.id === itinerary.id);
      return <ItineraryDisplay 
        itinerary={itinerary} 
        onReset={handleReset} 
        onRefine={handleRefineItinerary} 
        onSave={handleSaveItinerary} 
        isSaved={isCurrentItinerarySaved}
      />;
    }
    return <TripForm onSubmit={handleFormSubmit} isLoading={isLoading} />;
  }

  return (
    <div className="bg-gray-100 min-h-screen font-sans">
      <header className="bg-white shadow-md">
        <nav className="container mx-auto px-6 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-800">AI Trip Planner 🗺️</h1>
          {currentUser && (
            <div className="flex items-center gap-4">
              <span className="text-gray-600 hidden sm:block">Welcome, {currentUser}</span>
              <button onClick={() => setIsModalOpen(true)} className="font-semibold text-blue-600 hover:text-blue-800">My Trips</button>
              <button onClick={handleLogout} className="font-semibold text-gray-600 hover:text-gray-800">Logout</button>
            </div>
          )}
        </nav>
      </header>
      <main className="container mx-auto px-6 py-12">
        {renderContent()}
      </main>
      <footer className="text-center py-6 text-gray-500 text-sm">
        <p>Powered by Google Gemini. Your next adventure awaits.</p>
      </footer>

      {isModalOpen && (
        <SavedItinerariesModal 
          itineraries={savedItineraries}
          onLoad={handleLoadItinerary}
          onDelete={handleDeleteItinerary}
          onClose={() => setIsModalOpen(false)}
        />
      )}
    </div>
  );
}

export default App;