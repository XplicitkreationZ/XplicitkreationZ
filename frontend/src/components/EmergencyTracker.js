import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Button } from './ui/button';
import { Card, CardHeader, CardContent, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Alert, AlertDescription } from './ui/alert';
import { 
  ArrowLeft, Shield, AlertTriangle, MapPin, Clock, 
  Phone, ExternalLink, Users, Zap, RefreshCw 
} from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const EmergencyTracker = () => {
  const [emergencyAlerts, setEmergencyAlerts] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadEmergencyAlerts();
    const interval = setInterval(loadEmergencyAlerts, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const loadEmergencyAlerts = async () => {
    setRefreshing(true);
    try {
      const response = await axios.get(`${API}/emergency/alerts`);
      const alerts = response.data || [];
      
      // Sort by timestamp (most recent first)
      const sortedAlerts = alerts.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
      
      setEmergencyAlerts(sortedAlerts);
    } catch (error) {
      console.error('Error loading emergency alerts:', error);
      // Fallback to empty array if API fails
      setEmergencyAlerts([]);
    }
    setTimeout(() => setRefreshing(false), 1000);
  };

  const getTimeSince = (timestamp) => {
    const now = new Date();
    const alertTime = new Date(timestamp);
    const diffMs = now - alertTime;
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
    
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
  };

  const getGoogleMapsLink = (location) => {
    if (!location) return null;
    return `https://www.google.com/maps?q=${location.latitude},${location.longitude}`;
  };

  const getAppleMapsLink = (location) => {
    if (!location) return null;
    return `http://maps.apple.com/?q=${location.latitude},${location.longitude}`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900">
      {/* Header */}
      <header className="bg-black/20 backdrop-blur-md border-b border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <Link to="/" className="flex items-center space-x-3">
              <Shield className="h-8 w-8 text-blue-400" />
              <h1 className="text-2xl font-bold text-white">Shield Patrol</h1>
            </Link>
            <div className="flex space-x-4">
              <Button
                onClick={loadEmergencyAlerts}
                variant="outline"
                size="sm"
                disabled={refreshing}
                className="border-white/30 text-white hover:bg-white/10"
              >
                <RefreshCw className={`mr-2 h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
              <Link to="/">
                <Button variant="outline" className="border-white/30 text-white hover:bg-white/10">
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back to Home
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-6 py-12">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-6">
            <div className="bg-gradient-to-br from-red-500 to-orange-600 p-4 rounded-full">
              <Zap className="h-12 w-12 text-white" />
            </div>
          </div>
          <h2 className="text-4xl font-bold text-white mb-4">Emergency Alert Tracker</h2>
          <p className="text-xl text-white/80 max-w-3xl mx-auto">
            Monitor emergency alerts from community members. If someone you know may be in danger, 
            their location and emergency information will appear here.
          </p>
        </div>

        {/* Instructions Card */}
        <Card className="bg-blue-900/30 border-blue-700/50 backdrop-blur-md mb-8">
          <CardHeader>
            <CardTitle className="text-blue-400 flex items-center">
              <Users className="mr-2 h-5 w-5" />
              How Emergency Tracking Works
            </CardTitle>
          </CardHeader>
          <CardContent className="text-blue-200/90 text-sm space-y-2">
            <p>• Community members can activate a panic button if they're detained or in danger</p>
            <p>• Their location is immediately shared with pre-configured emergency contacts</p>
            <p>• Alerts appear here in real-time and include GPS coordinates</p>
            <p>• Location sharing automatically expires after 1 hour for privacy</p>
            <p>• Contact emergency services or legal aid if you see an active alert</p>
          </CardContent>
        </Card>

        {/* Emergency Alerts */}
        {emergencyAlerts.length > 0 ? (
          <div className="space-y-6">
            <h3 className="text-2xl font-bold text-white mb-4 flex items-center">
              <AlertTriangle className="mr-2 h-6 w-6 text-red-400" />
              Active Emergency Alerts ({emergencyAlerts.length})
            </h3>
            
            {emergencyAlerts.map((alert) => (
              <Card key={alert.session_id} className="bg-red-900/30 border-red-700/50 backdrop-blur-md">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-red-400 flex items-center">
                      <AlertTriangle className="mr-2 h-6 w-6 animate-bounce" />
                      🚨 EMERGENCY ALERT
                    </CardTitle>
                    <Badge className="bg-red-600/20 text-red-400 border-red-600/30 animate-pulse">
                      {getTimeSince(alert.timestamp)}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Alert className="border-red-600/50 bg-red-600/10">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription className="text-red-200 font-medium">
                      {alert.message}
                    </AlertDescription>
                  </Alert>

                  {alert.current_location ? (
                    <div className="bg-red-800/20 p-4 rounded-lg border border-red-600/30">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center space-x-2">
                          <MapPin className="h-5 w-5 text-red-400" />
                          <span className="text-red-300 font-semibold">Last Known Location:</span>
                        </div>
                        <div className="flex space-x-2">
                          <Button
                            size="sm"
                            className="bg-green-600 hover:bg-green-700 text-white"
                            onClick={() => window.open(getGoogleMapsLink(alert.current_location), '_blank')}
                          >
                            <ExternalLink className="mr-1 h-3 w-3" />
                            Google Maps
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="border-white/30 text-white hover:bg-white/10"
                            onClick={() => window.open(getAppleMapsLink(alert.current_location), '_blank')}
                          >
                            <ExternalLink className="mr-1 h-3 w-3" />
                            Apple Maps
                          </Button>
                        </div>
                      </div>
                      
                      <div className="grid md:grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="text-red-300 font-medium">Coordinates:</span>
                          <p className="text-red-200 font-mono">
                            {alert.current_location.latitude.toFixed(6)}, {alert.current_location.longitude.toFixed(6)}
                          </p>
                        </div>
                        <div>
                          <span className="text-red-300 font-medium">Accuracy:</span>
                          <p className="text-red-200">±{Math.round(alert.current_location.accuracy || 0)} meters</p>
                        </div>
                        <div>
                          <span className="text-red-300 font-medium">Time Reported:</span>
                          <p className="text-red-200">{new Date(alert.timestamp).toLocaleString()}</p>
                        </div>
                        <div>
                          <span className="text-red-300 font-medium">Last Update:</span>
                          <p className="text-red-200">{new Date(alert.current_location.timestamp).toLocaleString()}</p>
                        </div>
                        <div>
                          <span className="text-red-300 font-medium">Alert ID:</span>
                          <p className="text-red-200 font-mono">{alert.session_id.slice(-8)}</p>
                        </div>
                        <div>
                          <span className="text-red-300 font-medium">Status:</span>
                          <Badge className={`${
                            alert.status === 'active' 
                              ? 'bg-red-600/20 text-red-400 border-red-600/30' 
                              : 'bg-gray-600/20 text-gray-400 border-gray-600/30'
                          }`}>
                            {alert.status.toUpperCase()}
                          </Badge>
                        </div>
                      </div>

                      {/* Location History */}
                      {alert.location_history && alert.location_history.length > 1 && (
                        <div className="mt-4 pt-4 border-t border-red-600/30">
                          <div className="flex items-center space-x-2 mb-2">
                            <Clock className="h-4 w-4 text-red-400" />
                            <span className="text-red-300 font-medium">Location Updates ({alert.location_history.length}):</span>
                          </div>
                          <div className="max-h-20 overflow-y-auto space-y-1">
                            {alert.location_history.slice(-3).reverse().map((location, index) => (
                              <div key={index} className="text-red-200 text-xs font-mono">
                                {new Date(location.timestamp).toLocaleTimeString()}: {location.latitude.toFixed(4)}, {location.longitude.toFixed(4)}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="bg-yellow-800/20 p-4 rounded-lg border border-yellow-600/30">
                      <div className="flex items-center space-x-2">
                        <AlertTriangle className="h-4 w-4 text-yellow-400" />
                        <span className="text-yellow-300 font-medium">Location unavailable</span>
                      </div>
                      <p className="text-yellow-200 text-sm mt-1">
                        Emergency alert was sent but location could not be determined.
                      </p>
                    </div>
                  )}

                  {/* Emergency Contacts Information */}
                  {alert.emergency_contacts && alert.emergency_contacts.length > 0 && (
                    <div className="bg-blue-800/20 p-4 rounded-lg border border-blue-600/30">
                      <div className="flex items-center space-x-2 mb-2">
                        <Phone className="h-4 w-4 text-blue-400" />
                        <span className="text-blue-300 font-medium">Emergency Contacts Notified:</span>
                      </div>
                      <div className="grid md:grid-cols-2 gap-2">
                        {alert.emergency_contacts.map((contact, index) => (
                          <div key={index} className="text-blue-200 text-sm">
                            <span className="font-medium">{contact.name}</span>
                            {contact.relationship && <span className="text-blue-300"> ({contact.relationship})</span>}
                            {contact.phone && (
                              <div className="text-blue-300 font-mono text-xs">{contact.phone}</div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex flex-wrap gap-3 pt-2 border-t border-red-700/50">
                    <Button
                      size="sm"
                      className="bg-red-600 hover:bg-red-700 text-white"
                      onClick={() => window.open('tel:911')}
                    >
                      <Phone className="mr-2 h-4 w-4" />
                      Call 911
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="border-white/30 text-white hover:bg-white/10"
                      onClick={() => window.open('/legal-help', '_blank')}
                    >
                      <ExternalLink className="mr-2 h-4 w-4" />
                      Legal Help
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="border-white/30 text-white hover:bg-white/10"
                      onClick={() => window.open('tel:1-209-757-3733')}
                    >
                      <Phone className="mr-2 h-4 w-4" />
                      Detention Hotline
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="bg-white/10 backdrop-blur-md border-white/20">
            <CardContent className="p-12 text-center">
              <Shield className="h-16 w-16 text-white/50 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-white mb-2">No Active Emergency Alerts</h3>
              <p className="text-white/70 mb-4">
                There are currently no emergency alerts in your area. This page will update automatically 
                if someone activates a panic button.
              </p>
              <p className="text-white/50 text-sm">
                Last checked: {new Date().toLocaleTimeString()}
              </p>
            </CardContent>
          </Card>
        )}

        {/* Safety Notice */}
        <Card className="bg-amber-900/30 border-amber-700/50 backdrop-blur-md mt-8">
          <CardContent className="p-6">
            <div className="flex items-start space-x-4">
              <Shield className="h-6 w-6 text-amber-400 mt-1 flex-shrink-0" />
              <div>
                <h4 className="text-amber-400 font-semibold mb-2">Important Safety Information</h4>
                <ul className="text-amber-200/90 text-sm space-y-1">
                  <li>• If you see an emergency alert, contact the person immediately or call emergency services</li>
                  <li>• Location data automatically expires after 1 hour to protect privacy</li>
                  <li>• Screenshots of location information may be helpful for legal proceedings</li>
                  <li>• Contact legal aid organizations immediately if someone is detained</li>
                  <li>• This system works even if the person's phone is confiscated</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default EmergencyTracker;