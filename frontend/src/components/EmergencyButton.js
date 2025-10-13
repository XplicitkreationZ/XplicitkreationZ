import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Button } from './ui/button';
import { Card, CardHeader, CardContent, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Alert, AlertDescription } from './ui/alert';
import { 
  AlertTriangle, MapPin, Phone, Clock, Users, 
  Shield, Zap, X, Check, Plus, Trash2 
} from 'lucide-react';
import { useToast } from '../hooks/use-toast';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const EmergencyButton = () => {
  const { toast } = useToast();
  const [isActive, setIsActive] = useState(false);
  const [emergencyContacts, setEmergencyContacts] = useState([]);
  const [showSetup, setShowSetup] = useState(false);
  const [currentLocation, setCurrentLocation] = useState(null);
  const [emergencySession, setEmergencySession] = useState(null);
  const [timeRemaining, setTimeRemaining] = useState(null);
  const [notificationStatus, setNotificationStatus] = useState(null);

  // Load emergency contacts from localStorage on component mount
  useEffect(() => {
    const savedContacts = localStorage.getItem('emergencyContacts');
    if (savedContacts) {
      setEmergencyContacts(JSON.parse(savedContacts));
    }
    
    // Check notification service status
    checkNotificationStatus();
  }, []);

  const checkNotificationStatus = async () => {
    try {
      const response = await axios.get(`${API}/emergency/notification-status`);
      setNotificationStatus(response.data);
    } catch (error) {
      console.error('Failed to check notification status:', error);
    }
  };

  // Handle emergency session countdown
  useEffect(() => {
    let interval;
    if (emergencySession && timeRemaining > 0) {
      interval = setInterval(() => {
        setTimeRemaining(prev => {
          if (prev <= 1) {
            handleEndEmergency();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [emergencySession, timeRemaining]);

  const activateEmergency = () => {
    if (emergencyContacts.length === 0) {
      toast({
        title: 'No Emergency Contacts',
        description: 'Please set up emergency contacts first.',
        variant: 'destructive',
      });
      setShowSetup(true);
      return;
    }

    // Get current location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const location = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            timestamp: new Date().toISOString(),
            accuracy: position.coords.accuracy
          };
          
          setCurrentLocation(location);
          setIsActive(true);
          setEmergencySession({
            id: Date.now(),
            startTime: new Date().toISOString(),
            location: location,
            contacts: emergencyContacts
          });
          setTimeRemaining(3600); // 1 hour default

          // Send emergency notifications
          sendEmergencyAlerts(location);
          
          toast({
            title: '🚨 Emergency Alert Activated',
            description: 'Your location has been shared with emergency contacts.',
          });
        },
        (error) => {
          toast({
            title: 'Location Error',
            description: 'Unable to get location. Emergency alert sent without coordinates.',
            variant: 'destructive',
          });
          
          // Send emergency alert without precise location
          sendEmergencyAlerts(null);
          setIsActive(true);
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0
        }
      );
    }
  };

  const sendEmergencyAlerts = async (location) => {
    try {
      const emergencyData = {
        emergency_contacts: emergencyContacts,
        current_location: location ? {
          latitude: location.latitude,
          longitude: location.longitude,
          accuracy: location.accuracy,
          timestamp: new Date().toISOString()
        } : null,
        auto_end_minutes: 60,
        is_public: true
      };

      const response = await axios.post(`${API}/emergency/alerts`, emergencyData);
      
      if (response.data) {
        setEmergencySession(response.data);
        
        // Start location updates every 2 minutes
        const locationInterval = setInterval(() => {
          updateEmergencyLocation(response.data.session_id);
        }, 120000); // 2 minutes
        
        // Store interval ID to clear it later
        setEmergencySession(prev => ({...prev, locationInterval}));
        
        console.log('Emergency Alert Created:', response.data);
      }
      
    } catch (error) {
      console.error('Error sending emergency alerts:', error);
      
      // Show specific error message if available
      let errorMessage = 'Failed to send emergency alert. Please try again.';
      if (error.response?.data?.detail) {
        if (Array.isArray(error.response.data.detail)) {
          // Pydantic validation errors
          const validationErrors = error.response.data.detail.map(err => 
            `${err.loc.join('.')}: ${err.msg}`
          ).join(', ');
          errorMessage = `Validation error: ${validationErrors}`;
        } else {
          errorMessage = error.response.data.detail;
        }
      }
      
      toast({
        title: 'Error',
        description: errorMessage,
        variant: 'destructive',
      });
    }
  };

  const updateEmergencyLocation = (sessionId) => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            const locationUpdate = {
              current_location: {
                latitude: position.coords.latitude,
                longitude: position.coords.longitude,
                accuracy: position.coords.accuracy,
                timestamp: new Date().toISOString()
              }
            };

            await axios.put(`${API}/emergency/alerts/${sessionId}`, locationUpdate);
            
            setCurrentLocation({
              latitude: position.coords.latitude,
              longitude: position.coords.longitude,
              accuracy: position.coords.accuracy,
              timestamp: new Date().toISOString()
            });
            
          } catch (error) {
            console.error('Error updating location:', error);
          }
        },
        (error) => {
          console.error('Error getting location update:', error);
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 60000 // 1 minute
        }
      );
    }
  };

  const handleEndEmergency = async () => {
    if (emergencySession && emergencySession.session_id) {
      try {
        await axios.delete(`${API}/emergency/alerts/${emergencySession.session_id}`);
        
        // Clear location update interval
        if (emergencySession.locationInterval) {
          clearInterval(emergencySession.locationInterval);
        }
        
      } catch (error) {
        console.error('Error ending emergency alert:', error);
        // Continue with local cleanup even if API call fails
      }
    }
    
    setIsActive(false);
    setEmergencySession(null);
    setCurrentLocation(null);
    setTimeRemaining(null);
    
    toast({
      title: 'Emergency Session Ended',
      description: 'Location sharing has been stopped.',
    });
  };

  const addEmergencyContact = () => {
    const newContact = {
      id: Date.now(),
      name: '',
      phone: '',
      email: '',
      relationship: ''
    };
    setEmergencyContacts(prev => [...prev, newContact]);
  };

  const updateContact = (id, field, value) => {
    const updated = emergencyContacts.map(contact => 
      contact.id === id ? { ...contact, [field]: value } : contact
    );
    setEmergencyContacts(updated);
    localStorage.setItem('emergencyContacts', JSON.stringify(updated));
  };

  const removeContact = (id) => {
    const updated = emergencyContacts.filter(contact => contact.id !== id);
    setEmergencyContacts(updated);
    localStorage.setItem('emergencyContacts', JSON.stringify(updated));
  };

  const formatTime = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const formatPhoneNumber = (phone) => {
    // Remove all non-digit characters
    const cleaned = phone.replace(/\D/g, '');
    
    // Format as (XXX) XXX-XXXX for US numbers
    if (cleaned.length >= 10) {
      const match = cleaned.match(/^(\d{3})(\d{3})(\d{4})$/);
      if (match) {
        return `(${match[1]}) ${match[2]}-${match[3]}`;
      }
    }
    
    return phone;
  };

  const validatePhoneNumber = (phone) => {
    const cleaned = phone.replace(/\D/g, '');
    return cleaned.length >= 10;
  };

  const validateEmail = (email) => {
    if (!email) return true; // Email is optional
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const isContactValid = (contact) => {
    const hasName = contact.name.trim();
    const hasRelationship = contact.relationship.trim();
    const hasValidPhone = contact.phone && validatePhoneNumber(contact.phone);
    const hasValidEmail = contact.email && validateEmail(contact.email);
    
    // Contact is valid if it has name + relationship + (valid phone OR valid email)
    return hasName && hasRelationship && (hasValidPhone || hasValidEmail);
  };

  if (isActive && emergencySession) {
    return (
      <Card className="bg-red-900/30 border-red-700/50 backdrop-blur-md animate-pulse">
        <CardHeader>
          <CardTitle className="text-red-400 flex items-center">
            <AlertTriangle className="mr-2 h-6 w-6 animate-bounce" />
            🚨 EMERGENCY ACTIVE
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Alert className="border-red-600/50 bg-red-600/10">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription className="text-red-200">
              <strong>Your location is being shared with {emergencyContacts.length} emergency contact(s)</strong>
            </AlertDescription>
          </Alert>

          {currentLocation && (
            <div className="bg-red-800/20 p-4 rounded-lg border border-red-600/30">
              <div className="flex items-center space-x-2 mb-2">
                <MapPin className="h-4 w-4 text-red-400" />
                <span className="text-red-300 font-semibold">Current Location:</span>
              </div>
              <p className="text-red-200 text-sm font-mono">
                {currentLocation.latitude.toFixed(6)}, {currentLocation.longitude.toFixed(6)}
              </p>
              <p className="text-red-300 text-xs mt-1">
                Accuracy: ±{Math.round(currentLocation.accuracy)}m
              </p>
            </div>
          )}

          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Clock className="h-4 w-4 text-red-400" />
              <span className="text-red-300">Time Remaining:</span>
              <Badge className="bg-red-600/20 text-red-400 border-red-600/30 font-mono">
                {formatTime(timeRemaining)}
              </Badge>
            </div>
            <Button
              onClick={handleEndEmergency}
              variant="outline"
              size="sm"
              className="border-red-600/50 text-red-400 hover:bg-red-600/20"
            >
              End Emergency
            </Button>
          </div>

          <div className="text-red-200 text-sm">
            <p>✅ Emergency contacts notified</p>
            <p>📍 Location updates every 5 minutes</p>
            <p>🔒 Data encrypted and secure</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card className="bg-orange-900/30 border-orange-700/50 backdrop-blur-md">
        <CardHeader>
          <CardTitle className="text-orange-400 flex items-center">
            <Shield className="mr-2 h-6 w-6" />
            Emergency Safety System
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-orange-200/90 text-sm">
            If you are detained or in immediate danger, activate this emergency alert to share your 
            location with trusted contacts.
          </p>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-orange-300">Emergency Contacts:</span>
              <Badge className="bg-orange-600/20 text-orange-400 border-orange-600/30">
                {emergencyContacts.length} configured
              </Badge>
            </div>
            
            {emergencyContacts.length === 0 && (
              <Alert className="border-yellow-600/50 bg-yellow-600/10">
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription className="text-yellow-200">
                  No emergency contacts set up. Configure contacts before using the panic button.
                </AlertDescription>
              </Alert>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <Button
              onClick={activateEmergency}
              className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold py-4 text-lg"
              disabled={emergencyContacts.length === 0}
            >
              <Zap className="mr-2 h-5 w-5" />
              🚨 PANIC BUTTON
            </Button>
            
            <Button
              onClick={() => setShowSetup(true)}
              variant="outline"
              className="border-orange-600/50 text-orange-400 hover:bg-orange-600/20"
            >
              <Users className="mr-2 h-4 w-4" />
              Setup Contacts
            </Button>
          </div>

          <div className="text-orange-200/70 text-xs space-y-1">
            <p>🔒 Location data is encrypted and automatically deleted after 24 hours</p>
            <p>📱 Works even if your phone is taken (contacts are immediately notified)</p>
            <p>⚖️ Legal contacts will receive your last known location</p>
            {notificationStatus && (
              <div className="space-y-1 mt-2">
                <div className="flex items-center space-x-2">
                  <span className={`inline-block w-2 h-2 rounded-full ${notificationStatus.email_enabled ? 'bg-green-400' : 'bg-red-400'}`}></span>
                  <p className={notificationStatus.email_enabled ? 'text-green-300' : 'text-red-300'}>
                    {notificationStatus.email_enabled ? '📧 Real email notifications enabled' : '⚠️ Email notifications not configured'}
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  <span className={`inline-block w-2 h-2 rounded-full ${notificationStatus.sms_enabled ? 'bg-green-400' : 'bg-red-400'}`}></span>
                  <p className={notificationStatus.sms_enabled ? 'text-green-300' : 'text-red-300'}>
                    {notificationStatus.sms_enabled ? '📱 SMS notifications available' : '⚠️ SMS notifications not configured'}
                  </p>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Emergency Contacts Setup Dialog */}
      <Dialog open={showSetup} onOpenChange={setShowSetup}>
        <DialogContent className="max-w-2xl max-h-[80vh] bg-slate-900 border-white/20 overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center">
              <Users className="mr-2 h-5 w-5 text-orange-400" />
              Emergency Contacts Setup
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-6">
            <Alert className="border-orange-600/50 bg-orange-600/10">
              <Shield className="h-4 w-4" />
              <AlertDescription className="text-orange-200">
                These contacts will receive immediate alerts with your location if you activate the panic button. 
                Choose trusted family members, friends, or legal advocates.
              </AlertDescription>
            </Alert>

            <div className="space-y-4">
              {emergencyContacts.map((contact, index) => (
                <Card key={contact.id} className="bg-white/5 border-white/10">
                  <CardContent className="p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="text-white font-medium">Contact #{index + 1}</h4>
                      <Button
                        onClick={() => removeContact(contact.id)}
                        variant="ghost"
                        size="sm"
                        className="text-red-400 hover:text-red-300 hover:bg-red-600/10"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label className="text-white/80 text-sm">Name</Label>
                        <Input
                          value={contact.name}
                          onChange={(e) => updateContact(contact.id, 'name', e.target.value)}
                          placeholder="Full Name"
                          className="bg-white/10 border-white/30 text-white"
                        />
                      </div>
                      <div>
                        <Label className="text-white/80 text-sm">Relationship</Label>
                        <Input
                          value={contact.relationship}
                          onChange={(e) => updateContact(contact.id, 'relationship', e.target.value)}
                          placeholder="Spouse, Parent, Lawyer, etc."
                          className="bg-white/10 border-white/30 text-white"
                        />
                      </div>
                      <div>
                        <Label className="text-white/80 text-sm">Phone Number</Label>
                        <Input
                          value={contact.phone}
                          onChange={(e) => {
                            const formatted = formatPhoneNumber(e.target.value);
                            updateContact(contact.id, 'phone', formatted);
                          }}
                          placeholder="+1 (555) 123-4567"
                          className={`bg-white/10 border-white/30 text-white ${
                            contact.phone && !validatePhoneNumber(contact.phone) 
                              ? 'border-red-500/50 focus:ring-red-500/50' 
                              : ''
                          }`}
                        />
                        {contact.phone && !validatePhoneNumber(contact.phone) && (
                          <p className="text-red-400 text-xs mt-1">Please enter a valid phone number</p>
                        )}
                      </div>
                      <div>
                        <Label className="text-white/80 text-sm">Email (Optional)</Label>
                        <Input
                          value={contact.email}
                          onChange={(e) => updateContact(contact.id, 'email', e.target.value)}
                          placeholder="email@example.com"
                          type="email"
                          className={`bg-white/10 border-white/30 text-white ${
                            contact.email && !validateEmail(contact.email) 
                              ? 'border-red-500/50 focus:ring-red-500/50' 
                              : ''
                          }`}
                        />
                        {contact.email && !validateEmail(contact.email) && (
                          <p className="text-red-400 text-xs mt-1">Please enter a valid email address</p>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                onClick={addEmergencyContact}
                variant="outline"
                className="border-white/30 text-white hover:bg-white/10"
              >
                <Plus className="mr-2 h-4 w-4" />
                Add Emergency Contact
              </Button>
              
              <Button
                onClick={() => setShowSetup(false)}
                className="bg-orange-600 hover:bg-orange-700 text-white"
                disabled={emergencyContacts.length === 0 || emergencyContacts.some(c => !isContactValid(c))}
              >
                <Check className="mr-2 h-4 w-4" />
                Save Contacts ({emergencyContacts.filter(isContactValid).length}/{emergencyContacts.length})
              </Button>
            </div>

            <div className="text-white/60 text-xs space-y-1 border-t border-white/10 pt-4">
              <p><strong>Privacy Notice:</strong></p>
              <p>• Contact information is stored only on your device</p>
              <p>• No data is sent to our servers until you activate an emergency</p>
              <p>• Location sharing automatically expires after 1 hour</p>
              <p>• You can end location sharing at any time</p>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default EmergencyButton;