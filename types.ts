export interface TripPreferences {
  destination: string;
  startDate: string;
  endDate: string;
  budget: string;
  maxBudget?: number;
  interests: string[];
  travelers: number;
}

export enum ActivityType {
  FLIGHT = 'FLIGHT',
  HOTEL = 'HOTEL',
  SIGHTSEEING = 'SIGHTSEEING',
  MEAL = 'MEAL',
  TRANSPORT = 'TRANSPORT',
  ACTIVITY = 'ACTIVITY',
}

export interface Activity {
  time: string;
  description: string;
  type: ActivityType;
  details?: string;
  estimatedCost: number;
  lat?: number;
  lng?: number;
}

export interface Weather {
  highTemp: number;
  lowTemp: number;
  description: string;
  icon: string;
}

export interface ItineraryDay {
  day: number;
  date: string;
  title: string;
  summary: string;
  activities: Activity[];
  dailyCost: number;
  weather: Weather;
  transportDetails?: string;
}

export interface CostBreakdown {
  flights: number;
  accommodation: number;
  food: number;
  activities: number;
  transport: number;
}

export interface Itinerary {
  id?: string;
  tripTitle: string;
  totalEstimatedCost: number;
  costBreakdown: CostBreakdown;
  days: ItineraryDay[];
}