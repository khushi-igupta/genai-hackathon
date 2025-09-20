import { Itinerary } from '../types';

const STORAGE_KEY = 'tripPlannerData';

interface UserData {
  users: { email: string }[];
  itineraries: Record<string, Itinerary[]>;
  currentUser: string | null;
}

const getInitialData = (): UserData => ({
  users: [],
  itineraries: {},
  currentUser: null,
});

export const loadData = (): UserData => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    // Basic validation to ensure the loaded data has the expected structure
    if (data) {
        const parsed = JSON.parse(data);
        if ('users' in parsed && 'itineraries' in parsed) {
            return parsed;
        }
    }
    return getInitialData();
  } catch {
    // If parsing fails, return fresh data to prevent app crash
    return getInitialData();
  }
};

export const saveData = (data: UserData) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    console.error("Error saving data to localStorage:", error);
    // Optionally, alert the user that data could not be saved
    alert("Could not save your data. Your browser's storage might be full or disabled.");
  }
};

export const login = (email: string): UserData => {
    const data = loadData();
    const userExists = data.users.some(user => user.email === email);
    if (!userExists) {
        data.users.push({ email });
        data.itineraries[email] = [];
    }
    data.currentUser = email;
    saveData(data);
    return data;
}

export const logout = (): UserData => {
    const data = loadData();
    data.currentUser = null;
    saveData(data);
    return data;
}

export const saveItinerary = (email: string, itinerary: Itinerary): UserData => {
    const data = loadData();
    if (!itinerary.id) {
        // This is a fallback, but IDs should be assigned by geminiService
        itinerary.id = `trip-${Date.now()}`;
    }
    
    if (!data.itineraries[email]) {
        data.itineraries[email] = [];
    }
    
    const index = data.itineraries[email].findIndex(it => it.id === itinerary.id);
    if (index > -1) {
        // Update existing itinerary
        data.itineraries[email][index] = itinerary;
    } else {
        // Add new itinerary
        data.itineraries[email].push(itinerary);
    }
    saveData(data);
    return data;
}

export const deleteItinerary = (email: string, itineraryId: string): UserData => {
    const data = loadData();
    if (data.itineraries[email]) {
        data.itineraries[email] = data.itineraries[email].filter(it => it.id !== itineraryId);
    }
    saveData(data);
    return data;
}
