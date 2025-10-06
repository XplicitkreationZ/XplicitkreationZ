import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Button } from './ui/button';
import { Card, CardHeader, CardContent, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Checkbox } from './ui/checkbox';
import { ArrowLeft, MapPin, Clock, Users, Car, AlertTriangle, Shield, Upload, X, Image, Video } from 'lucide-react';
import { useToast } from '../hooks/use-toast';
import { Link } from 'react-router-dom';
import PrivacyNotice from './PrivacyNotice';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const ReportForm = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    location_address: '',
    latitude: null,
    longitude: null,
    incident_date: '',
    incident_time: '',
    activity_type: '',
    num_agents: 1,
    agent_description: '',
    vehicle_present: false,
    vehicle_type: '',
    vehicle_description: '',
    license_plate: '',
    additional_notes: '',
    is_ongoing: false,
    is_urgent: false
  });

  const [mediaFiles, setMediaFiles] = useState([]);
  const [uploading, setUploading] = useState(false);

  const activityTypes = [
    { value: 'patrol', label: 'Patrol Activity' },
    { value: 'arrest', label: 'Arrest/Detention' },
    { value: 'raid', label: 'Raid/Search' },
    { value: 'checkpoint', label: 'Checkpoint' },
    { value: 'detention', label: 'Detention Center Activity' },
    { value: 'surveillance', label: 'Surveillance' },
    { value: 'other', label: 'Other Activity' }
  ];

  const vehicleTypes = [
    { value: 'marked_suv', label: 'Marked SUV' },
    { value: 'unmarked_sedan', label: 'Unmarked Sedan' },
    { value: 'van', label: 'Van' },
    { value: 'bus', label: 'Bus' },
    { value: 'motorcycle', label: 'Motorcycle' },
    { value: 'other', label: 'Other Vehicle' }
  ];

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleFileUpload = (event) => {
    const files = Array.from(event.target.files);
    const validFiles = [];

    files.forEach(file => {
      // Check file type
      const isImage = file.type.startsWith('image/');
      const isVideo = file.type.startsWith('video/');
      
      if (!isImage && !isVideo) {
        toast({
          title: 'Invalid file type',
          description: `${file.name} is not a supported image or video file.`,
          variant: 'destructive',
        });
        return;
      }

      // Check file size (50MB limit)
      const maxSize = 50 * 1024 * 1024;
      if (file.size > maxSize) {
        toast({
          title: 'File too large',
          description: `${file.name} is larger than 50MB limit.`,
          variant: 'destructive',
        });
        return;
      }

      validFiles.push({
        file,
        id: Math.random().toString(36).substr(2, 9),
        name: file.name,
        size: file.size,
        type: isImage ? 'image' : 'video',
        preview: isImage ? URL.createObjectURL(file) : null
      });
    });

    setMediaFiles(prev => [...prev, ...validFiles]);
    event.target.value = ''; // Reset input
  };

  const removeFile = (fileId) => {
    setMediaFiles(prev => {
      const updated = prev.filter(f => f.id !== fileId);
      // Cleanup preview URLs
      prev.forEach(f => {
        if (f.preview && f.id === fileId) {
          URL.revokeObjectURL(f.preview);
        }
      });
      return updated;
    });
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setFormData(prev => ({
            ...prev,
            latitude: position.coords.latitude,
            longitude: position.coords.longitude
          }));
          toast({
            title: 'Location captured',
            description: 'Current location has been added to your report.',
          });
        },
        (error) => {
          toast({
            title: 'Location error',
            description: 'Unable to get current location. Please enter address manually.',
            variant: 'destructive',
          });
        }
      );
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.location_address || !formData.incident_date || !formData.incident_time || !formData.activity_type) {
      toast({
        title: 'Missing information',
        description: 'Please fill in all required fields.',
        variant: 'destructive',
      });
      return;
    }

    setLoading(true);
    setUploading(true);

    try {
      // Use FormData for file upload
      const submitData = new FormData();
      
      // Add form fields
      Object.keys(formData).forEach(key => {
        if (formData[key] !== null && formData[key] !== '') {
          submitData.append(key, formData[key]);
        }
      });

      // Add media files
      mediaFiles.forEach(mediaFile => {
        submitData.append('media_files', mediaFile.file);
      });

      // Choose endpoint based on whether there are media files
      const endpoint = mediaFiles.length > 0 ? `${API}/reports-with-media` : `${API}/reports`;
      const requestData = mediaFiles.length > 0 ? submitData : formData;
      
      const response = await axios.post(endpoint, requestData, {
        headers: mediaFiles.length > 0 ? {
          'Content-Type': 'multipart/form-data',
        } : {
          'Content-Type': 'application/json',
        }
      });
      
      toast({
        title: 'Report submitted successfully',
        description: `Your anonymous report${mediaFiles.length > 0 ? ` with ${mediaFiles.length} media file(s)` : ''} has been recorded. Thank you for helping keep the community safe.`,
      });
      
      // Navigate to map or home after successful submission
      navigate('/map');
      
    } catch (error) {
      console.error('Error submitting report:', error);
      toast({
        title: 'Submission failed',
        description: 'There was an error submitting your report. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
      setUploading(false);
    }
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
            <Link to="/">
              <Button variant="outline" className="border-white/30 text-white hover:bg-white/10">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Home
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-6 py-12">
        <div className="text-center mb-8">
          <h2 className="text-4xl font-bold text-white mb-4">Submit Anonymous Report</h2>
          <p className="text-xl text-white/80 max-w-2xl mx-auto">
            Help protect your community by reporting ICE enforcement activities. All information is completely anonymous.
          </p>
        </div>

        {/* Privacy Notice */}
        <PrivacyNotice />

        <Card className="bg-white/10 backdrop-blur-md border-white/20">
          <CardHeader>
            <CardTitle className="text-white flex items-center">
              <AlertTriangle className="mr-2 h-5 w-5 text-red-400" />
              Report Details
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Location Section */}
              <div className="space-y-4">
                <div className="flex items-center space-x-2 mb-4">
                  <MapPin className="h-5 w-5 text-blue-400" />
                  <h3 className="text-lg font-semibold text-white">Location Information</h3>
                </div>
                
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <Label htmlFor="location" className="text-white">Address or Location Description *</Label>
                    <div className="flex space-x-2 mt-1">
                      <Input
                        id="location"
                        type="text"
                        value={formData.location_address}
                        onChange={(e) => handleInputChange('location_address', e.target.value)}
                        placeholder="e.g., 123 Main St, Downtown, Near City Hall"
                        className="bg-white/10 border-white/30 text-white placeholder-white/50"
                        data-testid="location-input"
                      />
                      <Button
                        type="button"
                        onClick={getCurrentLocation}
                        variant="outline"
                        className="border-white/30 text-white hover:bg-white/10 whitespace-nowrap"
                        data-testid="get-location-btn"
                      >
                        Use Current
                      </Button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Time Section */}
              <div className="space-y-4">
                <div className="flex items-center space-x-2 mb-4">
                  <Clock className="h-5 w-5 text-blue-400" />
                  <h3 className="text-lg font-semibold text-white">When Did This Occur?</h3>
                </div>
                
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="date" className="text-white">Date *</Label>
                    <Input
                      id="date"
                      type="date"
                      value={formData.incident_date}
                      onChange={(e) => handleInputChange('incident_date', e.target.value)}
                      className="bg-white/10 border-white/30 text-white"
                      data-testid="incident-date"
                    />
                  </div>
                  <div>
                    <Label htmlFor="time" className="text-white">Time *</Label>
                    <Input
                      id="time"
                      type="time"
                      value={formData.incident_time}
                      onChange={(e) => handleInputChange('incident_time', e.target.value)}
                      className="bg-white/10 border-white/30 text-white"
                      data-testid="incident-time"
                    />
                  </div>
                </div>
              </div>

              {/* Activity Section */}
              <div className="space-y-4">
                <div className="flex items-center space-x-2 mb-4">
                  <AlertTriangle className="h-5 w-5 text-blue-400" />
                  <h3 className="text-lg font-semibold text-white">Activity Information</h3>
                </div>
                
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="activity" className="text-white">Type of Activity *</Label>
                    <Select value={formData.activity_type} onValueChange={(value) => handleInputChange('activity_type', value)}>
                      <SelectTrigger className="bg-white/10 border-white/30 text-white" data-testid="activity-select">
                        <SelectValue placeholder="Select activity type" />
                      </SelectTrigger>
                      <SelectContent>
                        {activityTypes.map((type) => (
                          <SelectItem key={type.value} value={type.value}>
                            {type.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="agents" className="text-white">Number of Agents</Label>
                    <Input
                      id="agents"
                      type="number"
                      min="1"
                      max="50"
                      value={formData.num_agents}
                      onChange={(e) => handleInputChange('num_agents', parseInt(e.target.value) || 1)}
                      className="bg-white/10 border-white/30 text-white"
                      data-testid="num-agents"
                    />
                  </div>
                </div>
                
                <div>
                  <Label htmlFor="agent-desc" className="text-white">Agent Description (Optional)</Label>
                  <Textarea
                    id="agent-desc"
                    value={formData.agent_description}
                    onChange={(e) => handleInputChange('agent_description', e.target.value)}
                    placeholder="Describe clothing, badges, equipment, behavior..."
                    className="bg-white/10 border-white/30 text-white placeholder-white/50"
                    rows={3}
                    data-testid="agent-description"
                  />
                </div>
              </div>

              {/* Vehicle Section */}
              <div className="space-y-4">
                <div className="flex items-center space-x-2 mb-4">
                  <Car className="h-5 w-5 text-blue-400" />
                  <h3 className="text-lg font-semibold text-white">Vehicle Information</h3>
                </div>
                
                <div className="flex items-center space-x-2 mb-4">
                  <Checkbox
                    id="vehicle-present"
                    checked={formData.vehicle_present}
                    onCheckedChange={(checked) => handleInputChange('vehicle_present', checked)}
                    data-testid="vehicle-present-checkbox"
                  />
                  <Label htmlFor="vehicle-present" className="text-white">Vehicles were present</Label>
                </div>
                
                {formData.vehicle_present && (
                  <div className="space-y-4 pl-6">
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="vehicle-type" className="text-white">Vehicle Type</Label>
                        <Select value={formData.vehicle_type} onValueChange={(value) => handleInputChange('vehicle_type', value)}>
                          <SelectTrigger className="bg-white/10 border-white/30 text-white" data-testid="vehicle-type-select">
                            <SelectValue placeholder="Select vehicle type" />
                          </SelectTrigger>
                          <SelectContent>
                            {vehicleTypes.map((type) => (
                              <SelectItem key={type.value} value={type.value}>
                                {type.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label htmlFor="license-plate" className="text-white">License Plate (Optional)</Label>
                        <Input
                          id="license-plate"
                          type="text"
                          value={formData.license_plate}
                          onChange={(e) => handleInputChange('license_plate', e.target.value)}
                          placeholder="ABC123"
                          className="bg-white/10 border-white/30 text-white placeholder-white/50"
                          data-testid="license-plate"
                        />
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="vehicle-desc" className="text-white">Vehicle Description (Optional)</Label>
                      <Textarea
                        id="vehicle-desc"
                        value={formData.vehicle_description}
                        onChange={(e) => handleInputChange('vehicle_description', e.target.value)}
                        placeholder="Color, make, model, markings, damage..."
                        className="bg-white/10 border-white/30 text-white placeholder-white/50"
                        rows={2}
                        data-testid="vehicle-description"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Media Upload Section */}
              <div className="space-y-4">
                <div className="flex items-center space-x-2 mb-4">
                  <Upload className="h-5 w-5 text-blue-400" />
                  <h3 className="text-lg font-semibold text-white">Photo & Video Evidence (Optional)</h3>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="media-upload" className="text-white block mb-2">
                      Upload photos or videos to support your report
                    </Label>
                    <div className="border-2 border-dashed border-white/30 rounded-lg p-6 text-center">
                      <input
                        type="file"
                        id="media-upload"
                        multiple
                        accept="image/*,video/*"
                        onChange={handleFileUpload}
                        className="hidden"
                        data-testid="media-upload"
                      />
                      <label 
                        htmlFor="media-upload" 
                        className="cursor-pointer flex flex-col items-center space-y-2"
                      >
                        <Upload className="h-8 w-8 text-white/50" />
                        <span className="text-white/70">Click to upload photos or videos</span>
                        <span className="text-white/50 text-sm">Supports JPG, PNG, MP4, WebM (max 50MB each)</span>
                      </label>
                    </div>
                  </div>

                  {/* Display uploaded files */}
                  {mediaFiles.length > 0 && (
                    <div className="space-y-3">
                      <p className="text-white/80 font-medium">
                        {mediaFiles.length} file{mediaFiles.length > 1 ? 's' : ''} selected:
                      </p>
                      <div className="grid gap-3">
                        {mediaFiles.map((file) => (
                          <div key={file.id} className="bg-white/5 border border-white/20 rounded-lg p-3">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center space-x-3">
                                <div className="flex-shrink-0">
                                  {file.type === 'image' ? (
                                    <div className="w-12 h-12 bg-blue-600/20 rounded-lg flex items-center justify-center">
                                      <Image className="h-6 w-6 text-blue-400" />
                                    </div>
                                  ) : (
                                    <div className="w-12 h-12 bg-purple-600/20 rounded-lg flex items-center justify-center">
                                      <Video className="h-6 w-6 text-purple-400" />
                                    </div>
                                  )}
                                </div>
                                <div>
                                  <p className="text-white/90 text-sm font-medium truncate max-w-xs">
                                    {file.name}
                                  </p>
                                  <p className="text-white/60 text-xs">
                                    {formatFileSize(file.size)} • {file.type}
                                  </p>
                                </div>
                              </div>
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => removeFile(file.id)}
                                className="text-white/70 hover:text-red-400 hover:bg-red-600/10"
                              >
                                <X className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Additional Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-white">Additional Information</h3>
                
                <div>
                  <Label htmlFor="notes" className="text-white">Additional Notes (Optional)</Label>
                  <Textarea
                    id="notes"
                    value={formData.additional_notes}
                    onChange={(e) => handleInputChange('additional_notes', e.target.value)}
                    placeholder="Any other relevant information..."
                    className="bg-white/10 border-white/30 text-white placeholder-white/50"
                    rows={3}
                    data-testid="additional-notes"
                  />
                </div>
                
                <div className="space-y-3">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="is-ongoing"
                      checked={formData.is_ongoing}
                      onCheckedChange={(checked) => handleInputChange('is_ongoing', checked)}
                      data-testid="is-ongoing-checkbox"
                    />
                    <Label htmlFor="is-ongoing" className="text-white">This activity is currently ongoing</Label>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="is-urgent"
                      checked={formData.is_urgent}
                      onCheckedChange={(checked) => handleInputChange('is_urgent', checked)}
                      data-testid="is-urgent-checkbox"
                    />
                    <Label htmlFor="is-urgent" className="text-white text-red-400">This is an urgent situation requiring immediate community attention</Label>
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <div className="pt-6">
                <Button
                  type="submit"
                  size="lg"
                  disabled={loading || uploading}
                  className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-3"
                  data-testid="submit-report-form-btn"
                >
                  {uploading ? 'Uploading Files...' : loading ? 'Submitting Report...' : 'Submit Anonymous Report'}
                </Button>
                <p className="text-white/70 text-sm mt-3 text-center">
                  Your report will be completely anonymous. No personal information is collected or stored.
                  {mediaFiles.length > 0 && (
                    <span className="block mt-1">
                      📎 {mediaFiles.length} media file{mediaFiles.length > 1 ? 's' : ''} will be uploaded securely.
                    </span>
                  )}
                </p>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ReportForm;
