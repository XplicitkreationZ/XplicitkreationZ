import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Badge } from './ui/badge';

// Fix for default markers in React-Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom marker icons for different activity types
const createCustomIcon = (color) => {
  return L.divIcon({
    className: 'custom-marker',
    html: `
      <div style="
        background-color: ${color};
        width: 25px;
        height: 25px;
        border-radius: 50%;
        border: 3px solid white;
        box-shadow: 0 2px 4px rgba(0,0,0,0.3);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 12px;
        color: white;
        font-weight: bold;
      ">!</div>
    `,
    iconSize: [25, 25],
    iconAnchor: [12, 12],
    popupAnchor: [0, -12]
  });
};

const getActivityColor = (activityType) => {
  const colors = {
    patrol: '#3B82F6',      // Blue
    arrest: '#DC2626',      // Red  
    raid: '#7C3AED',        // Purple
    checkpoint: '#F59E0B',  // Yellow/Orange
    detention: '#EA580C',   // Orange
    surveillance: '#10B981', // Green
    other: '#6B7280'        // Gray
  };
  return colors[activityType] || colors.other;
};

const getActivityColor2 = (activityType) => {
  const colors = {
    patrol: 'bg-blue-600/20 text-blue-400 border-blue-600/30',
    arrest: 'bg-red-600/20 text-red-400 border-red-600/30',
    raid: 'bg-purple-600/20 text-purple-400 border-purple-600/30',
    checkpoint: 'bg-yellow-600/20 text-yellow-400 border-yellow-600/30',
    detention: 'bg-orange-600/20 text-orange-400 border-orange-600/30',
    surveillance: 'bg-green-600/20 text-green-400 border-green-600/30',
    other: 'bg-gray-600/20 text-gray-400 border-gray-600/30'
  };
  return colors[activityType] || colors.other;
};

// Component to fit map to markers
const FitBounds = ({ reports }) => {
  const map = useMap();
  
  useEffect(() => {
    if (reports.length > 0) {
      const validReports = reports.filter(report => 
        report.latitude !== null && report.longitude !== null
      );
      
      if (validReports.length > 0) {
        const bounds = validReports.map(report => [report.latitude, report.longitude]);
        map.fitBounds(bounds, { padding: [20, 20] });
      }
    }
  }, [reports, map]);
  
  return null;
};

const InteractiveMap = ({ reports = [], selectedReport, onReportSelect }) => {
  const [center, setCenter] = useState([39.8283, -98.5795]); // Center of USA
  const [zoom, setZoom] = useState(4);

  // Generate random coordinates for reports without lat/lng (for demo purposes)
  const reportsWithCoords = reports.map(report => {
    if (report.latitude === null || report.longitude === null) {
      // Generate random coordinates around major US cities for demo
      const cities = [
        { lat: 40.7128, lng: -74.0060, name: 'NYC' },
        { lat: 34.0522, lng: -118.2437, name: 'LA' },
        { lat: 41.8781, lng: -87.6298, name: 'Chicago' },
        { lat: 29.7604, lng: -95.3698, name: 'Houston' },
        { lat: 33.4484, lng: -112.0740, name: 'Phoenix' },
        { lat: 39.9526, lng: -75.1652, name: 'Philadelphia' },
        { lat: 32.7767, lng: -96.7970, name: 'Dallas' }
      ];
      
      const randomCity = cities[Math.floor(Math.random() * cities.length)];
      const offsetLat = (Math.random() - 0.5) * 0.1; // Random offset within ~5 miles
      const offsetLng = (Math.random() - 0.5) * 0.1;
      
      return {
        ...report,
        latitude: randomCity.lat + offsetLat,
        longitude: randomCity.lng + offsetLng,
        isGenerated: true
      };
    }
    return { ...report, isGenerated: false };
  });

  const formatDate = (dateString) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return dateString;
    }
  };

  return (
    <div className="w-full h-full">
      <style jsx global>{`
        .leaflet-container {
          height: 500px;
          width: 100%;
          border-radius: 12px;
        }
        .custom-marker {
          background: transparent !important;
          border: none !important;
        }
        .leaflet-popup-content-wrapper {
          background: rgba(15, 23, 42, 0.95);
          color: white;
          border-radius: 8px;
          padding: 0;
        }
        .leaflet-popup-content {
          margin: 0;
          padding: 16px;
          min-width: 250px;
        }
        .leaflet-popup-tip {
          background: rgba(15, 23, 42, 0.95);
        }
        .leaflet-popup-close-button {
          color: white !important;
          font-size: 18px !important;
          padding: 4px 8px !important;
        }
      `}</style>
      
      <MapContainer 
        center={center} 
        zoom={zoom} 
        style={{ height: '500px', width: '100%', borderRadius: '12px' }}
        className="shadow-lg"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        <FitBounds reports={reportsWithCoords} />
        
        {reportsWithCoords.map((report) => (
          <Marker
            key={report.id}
            position={[report.latitude, report.longitude]}
            icon={createCustomIcon(getActivityColor(report.activity_type))}
            eventHandlers={{
              click: () => {
                if (onReportSelect) {
                  onReportSelect(report);
                }
              }
            }}
          >
            <Popup>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Badge className={getActivityColor2(report.activity_type)}>
                    {report.activity_type}
                  </Badge>
                  {(report.is_urgent || report.is_ongoing) && (
                    <Badge className="bg-yellow-600/20 text-yellow-400 border-yellow-600/30 ml-2">
                      {report.is_urgent ? 'URGENT' : 'ONGOING'}
                    </Badge>
                  )}
                </div>
                
                <div>
                  <h4 className="text-white font-semibold text-sm">{report.location_address}</h4>
                  {report.isGenerated && (
                    <p className="text-yellow-400 text-xs italic mt-1">
                      * Approximate location for privacy
                    </p>
                  )}
                </div>
                
                <div className="space-y-1 text-sm">
                  <div className="text-white/90">
                    <strong>When:</strong> {report.incident_date} at {report.incident_time}
                  </div>
                  <div className="text-white/90">
                    <strong>Agents:</strong> {report.num_agents} reported
                  </div>
                  {report.vehicle_present && (
                    <div className="text-white/90">
                      <strong>Vehicle:</strong> {report.vehicle_type?.replace('_', ' ') || 'Present'}
                      {report.license_plate && ` (${report.license_plate})`}
                    </div>
                  )}
                  {report.agent_description && (
                    <div className="text-white/90">
                      <strong>Description:</strong> {report.agent_description.substring(0, 100)}
                      {report.agent_description.length > 100 && '...'}
                    </div>
                  )}
                  {report.additional_notes && (
                    <div className="text-white/90">
                      <strong>Notes:</strong> {report.additional_notes.substring(0, 100)}
                      {report.additional_notes.length > 100 && '...'}
                    </div>
                  )}
                </div>
                
                <div className="text-white/60 text-xs border-t border-white/20 pt-2">
                  Reported: {formatDate(report.timestamp)}
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
      
      {reportsWithCoords.length > 0 && (
        <div className="mt-4 text-center">
          <p className="text-white/70 text-sm">
            📍 {reportsWithCoords.length} report{reportsWithCoords.length > 1 ? 's' : ''} shown on map
          </p>
          <p className="text-white/50 text-xs mt-1">
            Click markers for details • Locations may be approximate for privacy protection
          </p>
        </div>
      )}
    </div>
  );
};

export default InteractiveMap;