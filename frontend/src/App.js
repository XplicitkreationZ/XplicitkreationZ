import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import './App.css';
import './i18n/i18n';
import { MapPin, AlertTriangle, Shield, Plus, Eye, BarChart, Heart, Scale } from 'lucide-react';
import { Button } from './components/ui/button';
import { Card, CardHeader, CardContent, CardTitle } from './components/ui/card';
import { Badge } from './components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs';
import ReportForm from './components/ReportForm';
import ReportsMap from './components/ReportsMap';
import ReportsList from './components/ReportsList';
import AlertsDashboard from './components/AlertsDashboard';
import DonationPage from './components/DonationPage';
import LegalHelpPage from './components/LegalHelpPage';
import EmergencyButton from './components/EmergencyButton';
import EmergencyTracker from './components/EmergencyTracker';
import LanguageSelector from './components/LanguageSelector';
import { Toaster } from './components/ui/toaster';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Home = () => {
  const { t } = useTranslation();
  const [stats, setStats] = useState({
    total_reports: 0,
    reports_today: 0,
    most_common_activity: 'N/A',
    recent_reports: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await axios.get(`${API}/reports/stats`);
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 flex items-center justify-center">
        <div className="animate-pulse text-white text-lg">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900">
      {/* Header */}
      <header className="bg-black/20 backdrop-blur-md border-b border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Shield className="h-8 w-8 text-blue-400" />
              <h1 className="text-2xl font-bold text-white">{t('home.title')}</h1>
            </div>
            <div className="flex items-center space-x-6">
              <nav className="hidden lg:flex space-x-6">
                <Link to="/" className="text-white/80 hover:text-white transition-colors">
                  {t('nav.home')}
                </Link>
                <Link to="/report" className="text-white/80 hover:text-white transition-colors">
                  {t('nav.report')}
                </Link>
                <Link to="/map" className="text-white/80 hover:text-white transition-colors">
                  {t('nav.map')}
                </Link>
                <Link to="/alerts" className="text-white/80 hover:text-white transition-colors">
                  {t('nav.alerts')}
                </Link>
                <Link to="/emergency-tracker" className="text-white/80 hover:text-white transition-colors">
                  Emergency
                </Link>
                <Link to="/legal-help" className="text-white/80 hover:text-white transition-colors">
                  {t('nav.legalHelp')}
                </Link>
                <Link to="/donate" className="text-white/80 hover:text-white transition-colors">
                  {t('nav.donate')}
                </Link>
              </nav>
              <LanguageSelector />
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-5xl font-bold text-white mb-6 leading-tight">
            {t('home.subtitle')}
          </h2>
          <p className="text-xl text-white/80 mb-8 max-w-3xl mx-auto">
            {t('home.description')}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/report">
              <Button 
                size="lg" 
                className="bg-red-600 hover:bg-red-700 text-white px-8 py-3 rounded-full font-semibold transition-all transform hover:scale-105"
                data-testid="submit-report-btn"
              >
                <Plus className="mr-2 h-5 w-5" />
                {t('home.submitReport')}
              </Button>
            </Link>
            <Link to="/map">
              <Button 
                variant="outline" 
                size="lg" 
                className="border-white/30 text-white hover:bg-white/10 px-8 py-3 rounded-full font-semibold transition-all"
                data-testid="view-map-btn"
              >
                <MapPin className="mr-2 h-5 w-5" />
                {t('home.viewMap')}
              </Button>
            </Link>
          </div>
          
          {/* Emergency Legal Help */}
          <div className="mt-8 text-center">
            <p className="text-red-300 text-sm mb-4 font-semibold">
              {t('home.emergencyHelp')}
            </p>
            <Link to="/legal-help">
              <Button 
                size="lg" 
                className="bg-orange-600 hover:bg-orange-700 text-white px-8 py-3 rounded-full font-semibold transition-all transform hover:scale-105"
                data-testid="legal-help-btn"
              >
                <Scale className="mr-2 h-5 w-5" />
                {t('home.getLegalHelp')}
              </Button>
            </Link>
          </div>
          
          {/* Support Section */}
          <div className="mt-8 text-center">
            <p className="text-white/60 text-sm mb-4">
              Help keep this platform running and protect communities
            </p>
            <Link to="/donate">
              <Button 
                variant="outline" 
                size="sm" 
                className="border-green-500/50 text-green-400 hover:bg-green-500/10 px-6 py-2 rounded-full font-medium transition-all"
                data-testid="support-platform-btn"
              >
                <Heart className="mr-2 h-4 w-4" />
                Support the Platform
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 px-6">
        <div className="max-w-6xl mx-auto">
          <h3 className="text-3xl font-bold text-white mb-8 text-center">Community Statistics</h3>
          <div className="grid md:grid-cols-3 gap-6 mb-12">
            <Card className="bg-white/10 backdrop-blur-md border-white/20 text-white">
              <CardContent className="p-6 text-center">
                <BarChart className="h-12 w-12 text-blue-400 mx-auto mb-4" />
                <div className="text-3xl font-bold text-white mb-2" data-testid="total-reports">{stats.total_reports}</div>
                <div className="text-white/80">Total Reports</div>
              </CardContent>
            </Card>
            
            <Card className="bg-white/10 backdrop-blur-md border-white/20 text-white">
              <CardContent className="p-6 text-center">
                <AlertTriangle className="h-12 w-12 text-yellow-400 mx-auto mb-4" />
                <div className="text-3xl font-bold text-white mb-2" data-testid="reports-today">{stats.reports_today}</div>
                <div className="text-white/80">Reports Today</div>
              </CardContent>
            </Card>
            
            <Card className="bg-white/10 backdrop-blur-md border-white/20 text-white">
              <CardContent className="p-6 text-center">
                <Eye className="h-12 w-12 text-green-400 mx-auto mb-4" />
                <div className="text-lg font-bold text-white mb-2 capitalize" data-testid="common-activity">{stats.most_common_activity}</div>
                <div className="text-white/80">Most Common Activity</div>
              </CardContent>
            </Card>
          </div>

          {/* Recent Reports */}
          <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20">
            <h4 className="text-xl font-semibold text-white mb-4">Recent Reports</h4>
            <div className="space-y-4">
              {stats.recent_reports.length > 0 ? (
                stats.recent_reports.slice(0, 3).map((report) => (
                  <div key={report.id} className="bg-white/5 rounded-lg p-4 border border-white/10">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <Badge className="bg-red-600/20 text-red-400 border-red-600/30 mb-2">
                          {report.activity_type}
                        </Badge>
                        <p className="text-white/90 font-medium">{report.location_address}</p>
                        <p className="text-white/70 text-sm">
                          {report.incident_date} at {report.incident_time}
                        </p>
                      </div>
                      {(report.is_urgent || report.is_ongoing) && (
                        <Badge className="bg-yellow-600/20 text-yellow-400 border-yellow-600/30">
                          {report.is_urgent ? 'URGENT' : 'ONGOING'}
                        </Badge>
                      )}
                    </div>
                    {report.additional_notes && (
                      <p className="text-white/70 text-sm mt-2">{report.additional_notes}</p>
                    )}
                  </div>
                ))
              ) : (
                <p className="text-white/70 text-center py-8">No reports available yet.</p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Emergency Safety System */}
      <section className="py-12 px-6">
        <div className="max-w-4xl mx-auto">
          <EmergencyButton />
        </div>
      </section>

      {/* Safety Notice */}
      <section className="py-12 px-6">
        <div className="max-w-4xl mx-auto">
          <Card className="bg-amber-900/30 border-amber-700/50 backdrop-blur-md">
            <CardContent className="p-6">
              <div className="flex items-start space-x-4">
                <AlertTriangle className="h-6 w-6 text-amber-400 mt-1 flex-shrink-0" />
                <div>
                  <h4 className="text-amber-400 font-semibold mb-2">Safety & Privacy Notice</h4>
                  <p className="text-amber-200/90 text-sm leading-relaxed">
                    All reports are completely anonymous. No personal information is stored or tracked. 
                    This platform is designed to help communities stay informed and safe. If you are in immediate danger, 
                    please contact emergency services directly.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
};

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/report" element={<ReportForm />} />
          <Route path="/map" element={<ReportsMap />} />
          <Route path="/reports" element={<ReportsList />} />
          <Route path="/alerts" element={<AlertsDashboard />} />
          <Route path="/donate" element={<DonationPage />} />
          <Route path="/legal-help" element={<LegalHelpPage />} />
          <Route path="/emergency-tracker" element={<EmergencyTracker />} />
        </Routes>
      </BrowserRouter>
      <Toaster />
    </div>
  );
}

export default App;
