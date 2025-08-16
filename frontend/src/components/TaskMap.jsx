import { useEffect, useRef, useState } from 'react';
// Note: You'll need to add your Mapbox access token to the .env file

const TaskMap = ({ tasks = [] }) => {
  const mapContainer = useRef(null);
  const map = useRef(null);
  const [lng, setLng] = useState(-70.9);
  const [lat, setLat] = useState(42.35);
  const [zoom, setZoom] = useState(9);

  useEffect(() => {
    // TODO: Initialize Mapbox GL JS map
    // This is a placeholder for now
    console.log('Map container ready:', mapContainer.current);
    console.log('Tasks to display:', tasks);
  }, [tasks]);

  return (
    <div className="w-full h-96 bg-gray-200 rounded-lg relative">
      <div 
        ref={mapContainer} 
        className="map-container w-full h-full rounded-lg"
        style={{ minHeight: '400px' }}
      >
        {/* Placeholder for map */}
        <div className="flex items-center justify-center h-full text-gray-500">
          <div className="text-center">
            <svg className="w-16 h-16 mx-auto mb-4" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
            </svg>
            <p>Map will be displayed here</p>
            <p className="text-sm">Add your Mapbox token to .env</p>
          </div>
        </div>
      </div>
      
      {/* Map controls overlay */}
      <div className="absolute top-4 left-4 bg-white rounded-lg shadow-md p-2">
        <div className="text-sm">
          <div>Lng: {lng.toFixed(4)}</div>
          <div>Lat: {lat.toFixed(4)}</div>
          <div>Zoom: {zoom.toFixed(2)}</div>
        </div>
      </div>
    </div>
  );
};

export default TaskMap;

// sameer shaik
// Note: This component is a placeholder for the map functionality.
// You will need to integrate Mapbox GL JS or another mapping library to display tasks on a map.
// Ensure you have the necessary API keys and styles set up in your environment.
// This component currently does not render any actual map or tasks, but sets up the structure for