import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Button } from './ui/button';
import { Card, CardHeader, CardContent, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { ArrowLeft, MapPin, Shield, AlertTriangle, Filter, Eye } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Checkbox } from './ui/checkbox';
import { Label } from './ui/label';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const ReportsMap = () => {
  const [reports, setReports] = useState([]);
  const [filteredReports, setFilteredReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedActivity, setSelectedActivity] = useState('all');
  const [showUrgentOnly, setShowUrgentOnly] = useState(false);
  const [selectedReport, setSelectedReport] = useState(null);

  const activityTypes = [
    { value: 'all', label: 'All Activities' },
    { value: 'patrol', label: 'Patrol Activity' },
    { value: 'arrest', label: 'Arrest/Detention' },
    { value: 'raid', label: 'Raid/Search' },
    { value: 'checkpoint', label: 'Checkpoint' },
    { value: 'detention', label: 'Detention Center Activity' },
    { value: 'surveillance', label: 'Surveillance' },
    { value: 'other', label: 'Other Activity' }
  ];

  useEffect(() => {
    fetchReports();
  }, []);

  useEffect(() => {
    filterReports();
  }, [reports, selectedActivity, showUrgentOnly]);

  const fetchReports = async () => {
    try {
      const response = await axios.get(`${API}/reports`);
      setReports(response.data);
    } catch (error) {
      console.error('Error fetching reports:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterReports = () => {
    let filtered = [...reports];

    if (selectedActivity !== 'all') {
      filtered = filtered.filter(report => report.activity_type === selectedActivity);
    }

    if (showUrgentOnly) {
      filtered = filtered.filter(report => report.is_urgent || report.is_ongoing);
    }

    setFilteredReports(filtered);
  };

  const getActivityColor = (activityType) => {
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

  const formatDate = (dateString) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return dateString;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 flex items-center justify-center">
        <div className="animate-pulse text-white text-lg">Loading reports...</div>
      </div>
    );
  }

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
              <Link to="/report">
                <Button className="bg-red-600 hover:bg-red-700 text-white">
                  Submit Report
                </Button>
              </Link>
              <Link to="/">
                <Button variant="outline" className="border-white/30 text-white hover:bg-white/10">
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="text-center mb-8">
          <h2 className="text-4xl font-bold text-white mb-4">Community Reports Map</h2>
          <p className="text-xl text-white/80 max-w-3xl mx-auto">
            View all anonymous reports of ICE enforcement activities in your area. Stay informed and stay safe.
          </p>
        </div>

        {/* Filters */}
        <Card className="bg-white/10 backdrop-blur-md border-white/20 mb-8">
          <CardHeader>
            <CardTitle className="text-white flex items-center">
              <Filter className="mr-2 h-5 w-5" />
              Filter Reports
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
              <div className="flex-1">
                <Label className="text-white mb-2 block">Activity Type</Label>
                <Select value={selectedActivity} onValueChange={setSelectedActivity}>
                  <SelectTrigger className="bg-white/10 border-white/30 text-white" data-testid="activity-filter">
                    <SelectValue />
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
              <div className="flex items-center space-x-2 pt-6">
                <Checkbox
                  id="urgent-filter"
                  checked={showUrgentOnly}
                  onCheckedChange={setShowUrgentOnly}
                  data-testid="urgent-filter"
                />
                <Label htmlFor="urgent-filter" className="text-white">Urgent/Ongoing Only</Label>
              </div>
              <div className="pt-6">
                <div className="text-white text-sm">
                  Showing {filteredReports.length} of {reports.length} reports
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Map Placeholder and Reports Grid */}
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Map Area */}
          <div className="lg:col-span-1">
            <Card className="bg-white/10 backdrop-blur-md border-white/20">
              <CardHeader>
                <CardTitle className="text-white flex items-center">
                  <MapPin className="mr-2 h-5 w-5" />
                  Interactive Map
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="bg-slate-800 rounded-lg p-8 text-center border border-white/10 map-container">
                  <MapPin className="h-16 w-16 text-white/50 mx-auto mb-4" />
                  <h3 className="text-white text-lg font-semibold mb-2">Map Integration Coming Soon</h3>
                  <p className="text-white/70 text-sm mb-4">
                    Interactive map with pinpoint locations will be available in the next update.
                  </p>
                  <p className="text-white/60 text-xs">
                    For now, view detailed location information in the reports list.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Reports List */}
          <div className="lg:col-span-1">
            <Card className="bg-white/10 backdrop-blur-md border-white/20">
              <CardHeader>
                <CardTitle className="text-white flex items-center">
                  <Eye className="mr-2 h-5 w-5" />
                  Recent Reports
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4 max-h-[500px] overflow-y-auto">
                  {filteredReports.length > 0 ? (
                    filteredReports.map((report) => (
                      <div 
                        key={report.id} 
                        className={`bg-white/5 rounded-lg p-4 border border-white/10 cursor-pointer transition-all hover:bg-white/10 ${
                          selectedReport?.id === report.id ? 'ring-2 ring-blue-400' : ''
                        }`}
                        onClick={() => setSelectedReport(selectedReport?.id === report.id ? null : report)}
                        data-testid={`report-${report.id}`}
                      >
                        <div className="flex justify-between items-start mb-3">
                          <div className="flex-1">
                            <div className="flex items-center space-x-2 mb-2">
                              <Badge className={getActivityColor(report.activity_type)}>
                                {report.activity_type}
                              </Badge>
                              {(report.is_urgent || report.is_ongoing) && (
                                <Badge className="bg-yellow-600/20 text-yellow-400 border-yellow-600/30">
                                  {report.is_urgent ? 'URGENT' : 'ONGOING'}
                                </Badge>
                              )}
                            </div>
                            <p className="text-white font-medium mb-1">{report.location_address}</p>
                            <p className="text-white/70 text-sm">
                              {report.incident_date} at {report.incident_time}
                            </p>
                            {report.num_agents && (
                              <p className="text-white/70 text-sm">
                                {report.num_agents} agent{report.num_agents > 1 ? 's' : ''} reported
                              </p>
                            )}
                          </div>
                          <div className="text-white/50 text-xs">
                            Reported: {formatDate(report.timestamp)}
                          </div>
                        </div>
                        
                        {selectedReport?.id === report.id && (
                          <div className="mt-4 pt-4 border-t border-white/10 space-y-2">
                            {report.agent_description && (
                              <div>
                                <span className="text-white/80 font-medium text-sm">Agent Description: </span>
                                <span className="text-white/70 text-sm">{report.agent_description}</span>
                              </div>
                            )}
                            {report.vehicle_present && (
                              <div>
                                <span className="text-white/80 font-medium text-sm">Vehicle: </span>
                                <span className="text-white/70 text-sm">
                                  {report.vehicle_type && `${report.vehicle_type.replace('_', ' ')}`}
                                  {report.license_plate && ` (${report.license_plate})`}
                                </span>
                                {report.vehicle_description && (
                                  <div className="text-white/70 text-sm mt-1">{report.vehicle_description}</div>
                                )}
                              </div>
                            )}
                            {report.additional_notes && (
                              <div>
                                <span className="text-white/80 font-medium text-sm">Additional Notes: </span>
                                <span className="text-white/70 text-sm">{report.additional_notes}</span>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8">
                      <AlertTriangle className="h-12 w-12 text-white/50 mx-auto mb-4" />
                      <p className="text-white/70">No reports match your current filters.</p>
                      <p className="text-white/50 text-sm mt-2">Try adjusting your filter settings.</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportsMap;
