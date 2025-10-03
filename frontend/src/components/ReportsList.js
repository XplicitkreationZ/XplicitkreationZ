import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Button } from './ui/button';
import { Card, CardHeader, CardContent, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { ArrowLeft, Shield, Download, Search, Calendar } from 'lucide-react';
import { Input } from './ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const ReportsList = () => {
  const [reports, setReports] = useState([]);
  const [filteredReports, setFilteredReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedActivity, setSelectedActivity] = useState('all');
  const [sortBy, setSortBy] = useState('newest');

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
    filterAndSortReports();
  }, [reports, searchTerm, selectedActivity, sortBy]);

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

  const filterAndSortReports = () => {
    let filtered = [...reports];

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(report => 
        report.location_address.toLowerCase().includes(searchTerm.toLowerCase()) ||
        report.activity_type.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (report.additional_notes && report.additional_notes.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    // Activity filter
    if (selectedActivity !== 'all') {
      filtered = filtered.filter(report => report.activity_type === selectedActivity);
    }

    // Sort
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'newest':
          return new Date(b.timestamp) - new Date(a.timestamp);
        case 'oldest':
          return new Date(a.timestamp) - new Date(b.timestamp);
        case 'location':
          return a.location_address.localeCompare(b.location_address);
        case 'activity':
          return a.activity_type.localeCompare(b.activity_type);
        default:
          return 0;
      }
    });

    setFilteredReports(filtered);
  };

  const exportReports = () => {
    const csvContent = [
      ['Date', 'Time', 'Location', 'Activity Type', 'Agents', 'Vehicle', 'Notes'].join(','),
      ...filteredReports.map(report => [
        report.incident_date,
        report.incident_time,
        `"${report.location_address}"`,
        report.activity_type,
        report.num_agents,
        report.vehicle_present ? 'Yes' : 'No',
        `"${(report.additional_notes || '').replace(/"/g, '""')}"`
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ice-reports-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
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
          <h2 className="text-4xl font-bold text-white mb-4">All Reports</h2>
          <p className="text-xl text-white/80 max-w-3xl mx-auto">
            Browse and search all anonymous ICE enforcement reports. Export data for legal or advocacy purposes.
          </p>
        </div>

        {/* Filters and Search */}
        <Card className="bg-white/10 backdrop-blur-md border-white/20 mb-8">
          <CardContent className="p-6">
            <div className="grid md:grid-cols-4 gap-4 items-end">
              <div>
                <label className="text-white text-sm font-medium mb-2 block">Search</label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-white/50" />
                  <Input
                    type="text"
                    placeholder="Search location, activity, or notes..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="bg-white/10 border-white/30 text-white placeholder-white/50 pl-10"
                    data-testid="search-input"
                  />
                </div>
              </div>
              <div>
                <label className="text-white text-sm font-medium mb-2 block">Activity Type</label>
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
              <div>
                <label className="text-white text-sm font-medium mb-2 block">Sort By</label>
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="bg-white/10 border-white/30 text-white" data-testid="sort-select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="newest">Newest First</SelectItem>
                    <SelectItem value="oldest">Oldest First</SelectItem>
                    <SelectItem value="location">Location A-Z</SelectItem>
                    <SelectItem value="activity">Activity Type</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Button
                  onClick={exportReports}
                  variant="outline"
                  className="w-full border-white/30 text-white hover:bg-white/10"
                  data-testid="export-btn"
                >
                  <Download className="mr-2 h-4 w-4" />
                  Export CSV
                </Button>
              </div>
            </div>
            <div className="mt-4 text-white/70 text-sm">
              Showing {filteredReports.length} of {reports.length} reports
            </div>
          </CardContent>
        </Card>

        {/* Reports List */}
        <div className="space-y-4">
          {filteredReports.length > 0 ? (
            filteredReports.map((report) => (
              <Card key={report.id} className="bg-white/10 backdrop-blur-md border-white/20 card-hover">
                <CardContent className="p-6">
                  <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-3">
                        <Badge className={getActivityColor(report.activity_type)}>
                          {report.activity_type}
                        </Badge>
                        {(report.is_urgent || report.is_ongoing) && (
                          <Badge className="bg-yellow-600/20 text-yellow-400 border-yellow-600/30">
                            {report.is_urgent ? 'URGENT' : 'ONGOING'}
                          </Badge>
                        )}
                        <span className="text-white/50 text-sm">
                          Reported: {formatDate(report.timestamp)}
                        </span>
                      </div>
                      
                      <h3 className="text-white font-semibold text-lg mb-2">{report.location_address}</h3>
                      
                      <div className="grid md:grid-cols-2 gap-4 mb-4">
                        <div>
                          <span className="text-white/70 text-sm block">Incident Date & Time:</span>
                          <span className="text-white">{report.incident_date} at {report.incident_time}</span>
                        </div>
                        <div>
                          <span className="text-white/70 text-sm block">Number of Agents:</span>
                          <span className="text-white">{report.num_agents} agent{report.num_agents > 1 ? 's' : ''}</span>
                        </div>
                      </div>
                      
                      {report.agent_description && (
                        <div className="mb-4">
                          <span className="text-white/70 text-sm block mb-1">Agent Description:</span>
                          <p className="text-white/90 text-sm">{report.agent_description}</p>
                        </div>
                      )}
                      
                      {report.vehicle_present && (
                        <div className="mb-4">
                          <span className="text-white/70 text-sm block mb-1">Vehicle Information:</span>
                          <div className="text-white/90 text-sm space-y-1">
                            {report.vehicle_type && <p>Type: {report.vehicle_type.replace('_', ' ')}</p>}
                            {report.license_plate && <p>License Plate: {report.license_plate}</p>}
                            {report.vehicle_description && <p>Description: {report.vehicle_description}</p>}
                          </div>
                        </div>
                      )}
                      
                      {report.additional_notes && (
                        <div>
                          <span className="text-white/70 text-sm block mb-1">Additional Notes:</span>
                          <p className="text-white/90 text-sm">{report.additional_notes}</p>
                        </div>
                      )}
                    </div>
                    
                    <div className="lg:text-right">
                      <div className="text-white/50 text-xs">
                        Report ID: {report.id.slice(-8)}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <Card className="bg-white/10 backdrop-blur-md border-white/20">
              <CardContent className="p-12 text-center">
                <Calendar className="h-12 w-12 text-white/50 mx-auto mb-4" />
                <p className="text-white/70 text-lg mb-2">No reports found</p>
                <p className="text-white/50">Try adjusting your search or filter criteria.</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default ReportsList;
