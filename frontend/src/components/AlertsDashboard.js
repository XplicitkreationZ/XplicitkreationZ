import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Button } from './ui/button';
import { Card, CardHeader, CardContent, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { ArrowLeft, Shield, AlertTriangle, Bell, Clock, MapPin } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const AlertsDashboard = () => {
  const [urgentReports, setUrgentReports] = useState([]);
  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAlerts();
    const interval = setInterval(fetchAlerts, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const fetchAlerts = async () => {
    try {
      // Fetch urgent reports
      const urgentResponse = await axios.get(`${API}/reports/urgent`);
      setUrgentReports(urgentResponse.data);
      
      // Fetch recent activity (last 24 hours)
      const recentResponse = await axios.get(`${API}/reports?limit=20`);
      const now = new Date();
      const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);
      
      const recentFiltered = recentResponse.data.filter(report => {
        const reportTime = new Date(report.timestamp);
        return reportTime >= yesterday;
      });
      
      setRecentActivity(recentFiltered);
    } catch (error) {
      console.error('Error fetching alerts:', error);
    } finally {
      setLoading(false);
    }
  };

  const getTimeAgo = (timestamp) => {
    try {
      const now = new Date();
      const reportTime = new Date(timestamp);
      const diffMs = now - reportTime;
      const diffMins = Math.floor(diffMs / 60000);
      
      if (diffMins < 1) return 'Just now';
      if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
      
      const diffHours = Math.floor(diffMins / 60);
      if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
      
      const diffDays = Math.floor(diffHours / 24);
      return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    } catch {
      return 'Recently';
    }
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

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 flex items-center justify-center">
        <div className="animate-pulse text-white text-lg">Loading alerts...</div>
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
          <h2 className="text-4xl font-bold text-white mb-4">Community Alerts</h2>
          <p className="text-xl text-white/80 max-w-3xl mx-auto">
            Real-time alerts for urgent ICE enforcement activities and recent community reports.
          </p>
        </div>

        {/* Urgent Alerts */}
        <div className="mb-8">
          <h3 className="text-2xl font-bold text-white mb-4 flex items-center">
            <AlertTriangle className="mr-2 h-6 w-6 text-red-400" />
            Urgent & Ongoing Activities
          </h3>
          
          {urgentReports.length > 0 ? (
            <div className="space-y-4">
              {urgentReports.map((report) => (
                <Alert key={report.id} className="border-red-600/50 bg-red-600/10">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertTitle className="text-red-400">
                    {report.is_urgent ? 'URGENT' : 'ONGOING'}: {report.activity_type.toUpperCase()} Activity
                  </AlertTitle>
                  <AlertDescription className="text-white/90">
                    <div className="space-y-2">
                      <div className="flex items-center space-x-4">
                        <span className="flex items-center">
                          <MapPin className="h-4 w-4 mr-1" />
                          {report.location_address}
                        </span>
                        <span className="flex items-center">
                          <Clock className="h-4 w-4 mr-1" />
                          {report.incident_date} at {report.incident_time}
                        </span>
                      </div>
                      {report.additional_notes && (
                        <p className="text-sm">{report.additional_notes}</p>
                      )}
                      <div className="flex items-center space-x-2 text-sm">
                        <Badge className={getActivityColor(report.activity_type)}>
                          {report.activity_type}
                        </Badge>
                        <span className="text-white/70">
                          {report.num_agents} agent{report.num_agents > 1 ? 's' : ''} reported
                        </span>
                        <span className="text-white/50">
                          • Reported {getTimeAgo(report.timestamp)}
                        </span>
                      </div>
                    </div>
                  </AlertDescription>
                </Alert>
              ))}
            </div>
          ) : (
            <Card className="bg-white/10 backdrop-blur-md border-white/20">
              <CardContent className="p-8 text-center">
                <Bell className="h-12 w-12 text-white/50 mx-auto mb-4" />
                <p className="text-white/70 text-lg">No urgent activities reported</p>
                <p className="text-white/50 text-sm mt-2">This is good news for community safety.</p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Recent Activity */}
        <div>
          <h3 className="text-2xl font-bold text-white mb-4 flex items-center">
            <Clock className="mr-2 h-6 w-6 text-blue-400" />
            Recent Activity (Last 24 Hours)
          </h3>
          
          {recentActivity.length > 0 ? (
            <div className="grid lg:grid-cols-2 gap-6">
              {recentActivity.map((report) => (
                <Card key={report.id} className="bg-white/10 backdrop-blur-md border-white/20">
                  <CardContent className="p-6">
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex items-center space-x-2">
                        <Badge className={getActivityColor(report.activity_type)}>
                          {report.activity_type}
                        </Badge>
                        {(report.is_urgent || report.is_ongoing) && (
                          <Badge className="bg-yellow-600/20 text-yellow-400 border-yellow-600/30">
                            {report.is_urgent ? 'URGENT' : 'ONGOING'}
                          </Badge>
                        )}
                      </div>
                      <span className="text-white/50 text-sm">
                        {getTimeAgo(report.timestamp)}
                      </span>
                    </div>
                    
                    <h4 className="text-white font-semibold mb-2">{report.location_address}</h4>
                    
                    <div className="space-y-2 text-sm">
                      <div className="text-white/70">
                        {report.incident_date} at {report.incident_time}
                      </div>
                      <div className="text-white/70">
                        {report.num_agents} agent{report.num_agents > 1 ? 's' : ''} reported
                      </div>
                      {report.vehicle_present && (
                        <div className="text-white/70">
                          Vehicle present: {report.vehicle_type?.replace('_', ' ') || 'Type not specified'}
                        </div>
                      )}
                      {report.additional_notes && (
                        <p className="text-white/90 mt-2">{report.additional_notes}</p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="bg-white/10 backdrop-blur-md border-white/20">
              <CardContent className="p-8 text-center">
                <Clock className="h-12 w-12 text-white/50 mx-auto mb-4" />
                <p className="text-white/70 text-lg">No recent activity reported</p>
                <p className="text-white/50 text-sm mt-2">Check back later or submit a report if you observe any activity.</p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Auto-refresh notice */}
        <div className="mt-8 text-center">
          <p className="text-white/50 text-sm">
            This page automatically refreshes every 30 seconds to provide real-time updates.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AlertsDashboard;
