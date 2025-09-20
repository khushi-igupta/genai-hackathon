// Implementing the ItineraryDisplay component to render the AI-generated trip plan.
import React, { useState } from 'react';
import { Itinerary, ActivityType, CostBreakdown } from '../types';
import MapView from './MapView';

declare var jspdf: any;

interface ItineraryDisplayProps {
  itinerary: Itinerary;
  onReset: () => void;
  onRefine: (currentItinerary: Itinerary, refinementRequest: string) => void;
  onSave: () => void;
  isSaved: boolean;
}

const activityIcons: Record<ActivityType, string> = {
  [ActivityType.FLIGHT]: '✈️',
  [ActivityType.HOTEL]: '🏨',
  [ActivityType.SIGHTSEEING]: '🏰',
  [ActivityType.MEAL]: '🍔',
  [ActivityType.TRANSPORT]: '🚌',
  [ActivityType.ACTIVITY]: '🧗',
};

const weatherIcons: Record<string, string> = {
  SUNNY: '☀️',
  CLOUDY: '☁️',
  RAIN: '🌧️',
  SNOW: '❄️',
  PARTLY_CLOUDY: '⛅️',
  DEFAULT: '🌡️',
};

const costCategoryDetails: Record<keyof CostBreakdown, { label: string; icon: string }> = {
  flights: { label: 'Flights', icon: '✈️' },
  accommodation: { label: 'Accommodation', icon: '🏨' },
  food: { label: 'Food', icon: '🍔' },
  activities: { label: 'Activities', icon: '🎟️' },
  transport: { label: 'Transport', icon: '🚌' },
};

const ItineraryDisplay: React.FC<ItineraryDisplayProps> = ({ itinerary, onReset, onRefine, onSave, isSaved }) => {
  const allActivities = itinerary.days.flatMap(day => day.activities);
  const [isRefining, setIsRefining] = useState(false);
  const [refinementText, setRefinementText] = useState('');
  const [isExporting, setIsExporting] = useState(false);
  const [activeFilters, setActiveFilters] = useState<ActivityType[]>([]);
  const MAX_REFINEMENT_CHARS = 500;

  const handleRefineSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (refinementText.trim()) {
      onRefine(itinerary, refinementText);
      setIsRefining(false);
      setRefinementText('');
    }
  };
  
  const findBookingLink = (details: string | undefined): string | null => {
    if (!details) return null;
    const urlRegex = /(https?:\/\/[^\s]+)/;
    const match = details.match(urlRegex);
    return match ? match[0] : null;
  };

  const handleExportPDF = async () => {
    if (typeof jspdf === 'undefined') {
      alert("PDF generation library is not available. Please try refreshing the page.");
      return;
    }
    setIsExporting(true);
    try {
        const { jsPDF } = jspdf;
        const doc = new jsPDF({ orientation: 'p', unit: 'pt', format: 'a4' });

        const margin = 40;
        const pageWidth = doc.internal.pageSize.getWidth();
        const pageHeight = doc.internal.pageSize.getHeight();
        let yPos = margin;

        const checkAndAddPage = () => {
            if (yPos >= pageHeight - margin) {
                doc.addPage();
                yPos = margin;
            }
        };

        // --- Title ---
        doc.setFontSize(22).setFont(undefined, 'bold');
        doc.text(itinerary.tripTitle, pageWidth / 2, yPos, { align: 'center' });
        yPos += 30;

        // --- Total Cost ---
        doc.setFontSize(14).setFont(undefined, 'normal');
        doc.text(`Total Estimated Cost: $${itinerary.totalEstimatedCost.toLocaleString()}`, pageWidth / 2, yPos, { align: 'center' });
        yPos += 40;
        
        // --- Cost Breakdown ---
        doc.setFontSize(16).setFont(undefined, 'bold');
        doc.text('Cost Breakdown', margin, yPos);
        yPos += 25;
        
        doc.setFontSize(10).setFont(undefined, 'normal');
        Object.entries(itinerary.costBreakdown).forEach(([key, value]) => {
            const details = costCategoryDetails[key as keyof CostBreakdown];
            doc.text(`${details.icon} ${details.label}`, margin, yPos);
            doc.text(`$${value.toLocaleString()}`, pageWidth - margin, yPos, { align: 'right' });
            yPos += 18;
        });
        yPos += 20;

        // --- Daily Plan ---
        doc.setFontSize(18).setFont(undefined, 'bold');
        doc.text('Daily Plan', margin, yPos);
        yPos += 10;
        
        for (const day of itinerary.days) {
            checkAndAddPage();
            doc.setDrawColor(200, 200, 200);
            doc.line(margin, yPos, pageWidth - margin, yPos);
            yPos += 25;
            checkAndAddPage();
            
            doc.setFontSize(16).setFont(undefined, 'bold');
            doc.text(`Day ${day.day}: ${day.title}`, margin, yPos);
            yPos += 18;

            doc.setFontSize(10).setFont(undefined, 'normal').setTextColor(100);
            const dateStr = new Date(day.date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
            doc.text(dateStr, margin, yPos);
            yPos += 15;
            
            const summaryLines = doc.splitTextToSize(day.summary, pageWidth - margin * 2);
            doc.text(summaryLines, margin, yPos);
            yPos += summaryLines.length * 12 + 10;
            doc.setTextColor(0);

            for (const activity of day.activities) {
                checkAndAddPage();
                
                const timeAndIcon = `${activityIcons[activity.type]} ${activity.time}`;
                const activityX = margin + 80;
                let currentYOffset = 0;

                doc.setFontSize(12).setFont(undefined, 'bold');
                doc.text(timeAndIcon, margin, yPos);
                
                const descriptionLines = doc.splitTextToSize(activity.description, pageWidth - activityX - margin);
                doc.setFontSize(12).setFont(undefined, 'normal');
                doc.text(descriptionLines, activityX, yPos);
                currentYOffset += descriptionLines.length * 14;

                if (activity.details) {
                    doc.setFontSize(9).setTextColor(120);
                    const detailLines = doc.splitTextToSize(`Details: ${activity.details}`, pageWidth - activityX - margin);
                    doc.text(detailLines, activityX, yPos + currentYOffset);
                    currentYOffset += detailLines.length * 11;
                }
                
                doc.setFontSize(10).setFont(undefined, 'bold').setTextColor(26, 133, 26);
                doc.text(`$${activity.estimatedCost.toLocaleString()}`, pageWidth - margin, yPos, { align: 'right' });
                doc.setTextColor(0);
                
                yPos += currentYOffset + 15;
            }
        }

        const fileName = `${itinerary.tripTitle.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_itinerary.pdf`;
        doc.save(fileName);
    } catch (err) {
        console.error("Failed to generate PDF:", err);
        alert("An error occurred while creating the PDF.");
    } finally {
        setIsExporting(false);
    }
  };

  const uniqueActivityTypes = [...new Set(
    itinerary.days.flatMap(day => day.activities.map(activity => activity.type))
  )].sort();

  const handleFilterToggle = (type: ActivityType) => {
    setActiveFilters(prev => 
      prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]
    );
  };
  
  const clearFilters = () => {
    setActiveFilters([]);
  };

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <div className="bg-white p-6 rounded-xl shadow-lg mb-8 text-center">
        <h2 className="text-4xl font-extrabold text-gray-800 mb-2">{itinerary.tripTitle}</h2>
        <p className="text-lg text-gray-600">
          Total Estimated Cost: <span className="font-bold text-green-600">${itinerary.totalEstimatedCost.toLocaleString()}</span>
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-4">
          <button onClick={onSave} className="bg-green-600 text-white font-bold py-2 px-6 rounded-lg hover:bg-green-700 transition">
            {isSaved ? '💾 Update Plan' : '💾 Save Plan'}
          </button>
          <button onClick={() => setIsRefining(!isRefining)} className="bg-blue-600 text-white font-bold py-2 px-6 rounded-lg hover:bg-blue-700 transition">
            {isRefining ? 'Cancel Edit' : '✍️ Edit Plan'}
          </button>
          <button onClick={handleExportPDF} disabled={isExporting} className="bg-purple-600 text-white font-bold py-2 px-6 rounded-lg hover:bg-purple-700 transition disabled:bg-purple-300">
            {isExporting ? 'Exporting...' : '📄 Export PDF'}
          </button>
           <button onClick={onReset} className="bg-gray-200 text-gray-800 font-bold py-2 px-6 rounded-lg hover:bg-gray-300 transition">
            New Trip
          </button>
        </div>
      </div>

      {/* Refinement Form */}
      {isRefining && (
        <div className="bg-white p-6 rounded-xl shadow-lg mb-8 transition-all duration-300 ease-in-out">
          <h3 className="text-xl font-bold mb-4 text-gray-800">What would you like to change?</h3>
          <form onSubmit={handleRefineSubmit}>
            <div className="relative">
              <textarea
                value={refinementText}
                onChange={(e) => setRefinementText(e.target.value)}
                className="w-full p-4 pr-20 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 transition-shadow duration-200 focus:shadow-sm"
                rows={5}
                maxLength={MAX_REFINEMENT_CHARS}
                placeholder="e.g., 'Can you find some cheaper hotels?' or 'Add more outdoor activities on Day 2.'"
                aria-label="Refinement request input"
              />
              <div className="absolute bottom-3 right-3 text-sm text-gray-400">
                {refinementText.length} / {MAX_REFINEMENT_CHARS}
              </div>
            </div>
            <button
              type="submit"
              disabled={!refinementText.trim()}
              className="mt-4 w-full flex items-center justify-center gap-2 bg-green-600 text-white font-bold py-3 rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-all transform hover:scale-[1.02] disabled:bg-green-300 disabled:cursor-not-allowed disabled:scale-100"
            >
              <span role="img" aria-hidden="true">✨</span>
              Refine Itinerary
            </button>
          </form>
        </div>
      )}

      {/* Cost Breakdown & Map View */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        <div className="lg:col-span-1 bg-white p-6 rounded-xl shadow-lg">
          <h3 className="text-xl font-bold text-gray-800 mb-4 border-b pb-2">Cost Breakdown</h3>
          <div className="space-y-3">
            {Object.entries(itinerary.costBreakdown).map(([key, value]) => {
              const details = costCategoryDetails[key as keyof CostBreakdown];
              return (
                <div key={key} className="flex justify-between items-center text-gray-700">
                  <span className="flex items-center gap-2">
                    <span className="text-xl" aria-hidden="true">{details.icon}</span>
                    <span>{details.label}</span>
                  </span>
                  <span className="font-semibold">${value.toLocaleString()}</span>
                </div>
              );
            })}
          </div>
        </div>
        <div className="lg:col-span-2 bg-white p-4 rounded-xl shadow-lg">
            <h3 className="text-xl font-bold text-gray-800 mb-2 px-2">Trip Map</h3>
            <MapView activities={allActivities} />
        </div>
      </div>

      {/* Daily Itinerary */}
      <div>
        <h3 className="text-3xl font-bold text-gray-800 mb-6 text-center">Daily Plan</h3>
        
        {/* Activity Filter UI */}
        <div className="bg-white p-4 rounded-xl shadow-lg mb-8">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-gray-700 mr-2">Filter by type:</span>
            <button 
              onClick={clearFilters}
              className={`px-4 py-2 text-sm rounded-full transition-colors duration-200 ${activeFilters.length === 0 ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
            >
              Show All
            </button>
            {uniqueActivityTypes.map(type => (
              <button 
                key={type} 
                onClick={() => handleFilterToggle(type)}
                className={`px-4 py-2 text-sm rounded-full transition-colors duration-200 flex items-center gap-2 ${activeFilters.includes(type) ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
              >
                <span aria-hidden="true">{activityIcons[type]}</span>
                {type.charAt(0).toUpperCase() + type.slice(1).toLowerCase()}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-8">
          {itinerary.days.map((day) => {
            const filteredActivities = day.activities.filter(activity => 
              activeFilters.length === 0 || activeFilters.includes(activity.type)
            );

            return (
              <div key={day.day} className="bg-white rounded-xl shadow-lg overflow-hidden">
                <div className="p-6 bg-gray-50 border-b border-gray-200">
                  <div className="flex justify-between items-start">
                      <div>
                          <h4 className="text-2xl font-bold text-blue-700">Day {day.day}: {day.title}</h4>
                          <p className="text-sm text-gray-500">{new Date(day.date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' })}</p>
                          <p className="mt-2 text-gray-600">{day.summary}</p>
                      </div>
                      <div className="text-right flex-shrink-0 ml-4">
                          <div className="bg-blue-100 text-blue-800 rounded-lg p-3 text-center">
                              <div className="text-4xl" aria-label={`Weather: ${day.weather.description}`}>{weatherIcons[day.weather.icon] || weatherIcons.DEFAULT}</div>
                              <div className="font-bold">{day.weather.highTemp}° / {day.weather.lowTemp}°C</div>
                              <div className="text-xs capitalize">{day.weather.description.toLowerCase()}</div>
                          </div>
                      </div>
                  </div>
                </div>
                
                <div className="p-6">
                  {filteredActivities.length > 0 ? (
                    <ul>
                      {filteredActivities.map((activity, index) => {
                        const bookingLink = findBookingLink(activity.details);
                        return (
                          <li key={index} className="flex gap-4 group">
                            {/* Left side: Time */}
                            <div className="flex-shrink-0 w-24 text-right pr-4 pt-1">
                              <div className="font-bold text-gray-800">{activity.time}</div>
                            </div>
                            {/* Right side: Timeline and Content */}
                            <div className="flex-grow relative pl-8">
                              {/* Vertical line for the timeline */}
                              <div className="absolute top-0 left-0 h-full w-0.5 bg-blue-200 group-last:h-4"></div>
                              {/* Icon on the timeline */}
                              <div className="absolute top-1 left-[-15px] bg-white h-8 w-8 rounded-full flex items-center justify-center border-2 border-blue-200">
                                <span className="text-xl" aria-label={activity.type}>{activityIcons[activity.type]}</span>
                              </div>
                              {/* Activity Content */}
                              <div className="pt-1 pb-8">
                                <p className="font-semibold text-gray-800">{activity.description}</p>
                                {activity.details && <p className="text-sm text-gray-500 mt-1">{activity.details}</p>}
                                <div className="flex justify-between items-center mt-2">
                                  <span className="text-sm font-medium text-green-600 bg-green-100 px-2 py-1 rounded">
                                      Cost: ${activity.estimatedCost.toLocaleString()}
                                  </span>
                                  {bookingLink && (
                                      <a href={bookingLink} target="_blank" rel="noopener noreferrer" className="text-sm text-blue-600 hover:text-blue-800 font-semibold">
                                      Book Now &rarr;
                                      </a>
                                  )}
                                </div>
                              </div>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  ) : (
                    <div className="text-center py-4 text-gray-500">
                      <p>No activities match the current filter for this day.</p>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default ItineraryDisplay;