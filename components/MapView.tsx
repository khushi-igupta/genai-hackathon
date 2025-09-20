import React, { useEffect, useRef } from 'react';
import { Activity } from '../types';

// Leaflet is loaded from a CDN, so we need to declare its global variable `L` to satisfy TypeScript.
declare var L: any;

interface MapViewProps {
  activities: Activity[];
}

const MapView: React.FC<MapViewProps> = ({ activities }) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null); // To hold the map instance
  const markerLayerRef = useRef<any>(null); // To hold the marker layer group

  // Effect for initializing and cleaning up the map instance
  useEffect(() => {
    if (mapContainerRef.current && !mapInstanceRef.current) {
      // Initialize the map
      mapInstanceRef.current = L.map(mapContainerRef.current).setView([20, 0], 2); // A generic initial view

      // Add the tile layer from OpenStreetMap
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      }).addTo(mapInstanceRef.current);

      // Initialize the marker layer group
      markerLayerRef.current = L.layerGroup().addTo(mapInstanceRef.current);
    }

    // Cleanup function: remove the map instance when the component unmounts
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []); // Empty dependency array ensures this runs only once on mount

  // Effect for updating markers when activities change
  useEffect(() => {
    if (!mapInstanceRef.current || !markerLayerRef.current) {
      return; // Map not ready yet
    }

    // 1. Clear existing markers from the layer
    markerLayerRef.current.clearLayers();

    // 2. Filter for activities that have coordinates
    const locationsWithCoords = activities.filter(
      (a) => typeof a.lat === 'number' && typeof a.lng === 'number'
    );

    if (locationsWithCoords.length === 0) {
      // If there are no locations, reset the view to a default state
      mapInstanceRef.current.setView([20, 0], 2);
      return;
    }

    // 3. Add new markers for each activity with a popup
    locationsWithCoords.forEach((activity) => {
      L.marker([activity.lat!, activity.lng!])
        .addTo(markerLayerRef.current)
        .bindPopup(`<b>${activity.time}</b><br>${activity.description.substring(0, 100)}...`);
    });

    // 4. Adjust the map's view to fit all the new markers
    const bounds = L.latLngBounds(locationsWithCoords.map((a) => [a.lat!, a.lng!]));
    mapInstanceRef.current.fitBounds(bounds, { padding: [50, 50] });

  }, [activities]); // Re-run this effect whenever the activities prop changes

  return <div ref={mapContainerRef} className="h-96 w-full rounded-lg mt-4 shadow-inner border border-gray-200" />;
};

export default MapView;
