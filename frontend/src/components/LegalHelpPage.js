import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from './ui/button';
import { Card, CardHeader, CardContent, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { 
  ArrowLeft, Shield, Phone, ExternalLink, AlertTriangle, 
  Scale, Users, Clock, MapPin, FileText, Heart, Info 
} from 'lucide-react';

const LegalHelpPage = () => {
  const emergencyHotlines = [
    {
      name: "Freedom for Immigrants – National Detention Hotline",
      phone: "1-209-757-3733",
      hours: "Monday–Friday, 6 a.m.–8 p.m. PT / 9 a.m.–11 p.m. ET",
      website: "freedomforimmigrants.org",
      url: "https://www.freedomforimmigrants.org",
      description: "Free and confidential hotline connecting detainees with volunteers and pro bono attorneys.",
      color: "bg-green-600/20 text-green-400 border-green-600/30",
      icon: "🟩"
    },
    {
      name: "RAICES (Texas-Based, National Reach)",
      phone: "1-800-409-2893",
      hours: null,
      website: "raicestexas.org",
      url: "https://www.raicestexas.org",
      description: "Provides free or low-cost legal aid, bond assistance, and family reunification services, especially for Texas detainees.",
      color: "bg-orange-600/20 text-orange-400 border-orange-600/30",
      icon: "🟧"
    },
    {
      name: "Florence Project (Arizona Only)",
      phone: "1-520-868-0191",
      hours: null,
      website: "firrp.org",
      url: "https://www.firrp.org",
      description: "Offers free legal representation and social services to immigrants detained in Arizona.",
      color: "bg-yellow-600/20 text-yellow-400 border-yellow-600/30",
      icon: "🟨"
    }
  ];

  const legalOrganizations = [
    {
      name: "American Immigration Lawyers Association (AILA)",
      website: "aila.org",
      url: "https://www.aila.org",
      description: "Find a licensed immigration attorney near you. Many offer free consultations.",
      color: "bg-blue-600/20 text-blue-400 border-blue-600/30",
      icon: "🟦"
    },
    {
      name: "National Immigration Law Center (NILC)",
      website: "nilc.org", 
      url: "https://www.nilc.org",
      description: "Advocates for immigrant rights and connects individuals with local legal and advocacy groups.",
      color: "bg-purple-600/20 text-purple-400 border-purple-600/30",
      icon: "🟪"
    }
  ];

  const additionalResources = [
    {
      name: "Catholic Legal Immigration Network (CLINIC)",
      website: "cliniclegal.org",
      url: "https://cliniclegal.org",
      description: "Community legal aid and faith-based assistance."
    },
    {
      name: "Immigrant Legal Resource Center (ILRC)",
      website: "ilrc.org",
      url: "https://www.ilrc.org", 
      description: "Offers know-your-rights guides and connects you with trusted nonprofit partners."
    }
  ];

  const firstSteps = [
    {
      icon: <FileText className="h-5 w-5" />,
      title: "Do not sign anything",
      description: "without speaking to a lawyer"
    },
    {
      icon: <Scale className="h-5 w-5" />,
      title: "Ask for a lawyer immediately",
      description: "— you have the right to contact one"
    },
    {
      icon: <AlertTriangle className="h-5 w-5" />,
      title: "Do not answer questions",
      description: "about your immigration status, birthplace, or how you entered the U.S. until your lawyer advises you"
    },
    {
      icon: <Info className="h-5 w-5" />,
      title: "Ask for your A-number",
      description: "(Alien Registration Number) — you'll need it for legal help or to locate your case"
    }
  ];

  const detentionRights = [
    "Request a bond hearing for possible release while your case proceeds",
    "Make phone calls to a lawyer, your family, or your consulate", 
    "Ask for an interpreter if you don't understand English",
    "Request medical attention if needed",
    "Know that you have the right to remain silent"
  ];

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
                  Back to Home
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-6 py-12">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <div className="flex justify-center mb-6">
            <div className="bg-gradient-to-br from-red-500 to-orange-600 p-4 rounded-full">
              <Scale className="h-12 w-12 text-white" />
            </div>
          </div>
          <h2 className="text-4xl font-bold text-white mb-4">
            🚨 If You or Someone You Know Is Detained by ICE
          </h2>
          <p className="text-xl text-white/80 max-w-4xl mx-auto">
            If you are detained by <strong>U.S. Immigration and Customs Enforcement (ICE)</strong>, 
            you still have rights. Here's what to do, who to contact, and where to find help.
          </p>
        </div>

        {/* Emergency Alert */}
        <Card className="bg-red-900/30 border-red-700/50 backdrop-blur-md mb-8">
          <CardContent className="p-6">
            <div className="flex items-start space-x-4">
              <AlertTriangle className="h-6 w-6 text-red-400 mt-1 flex-shrink-0" />
              <div>
                <h4 className="text-red-400 font-semibold mb-2">Emergency Situation</h4>
                <p className="text-red-200/90 text-sm leading-relaxed">
                  <strong>Time is critical.</strong> Contact legal help immediately. Do not sign anything or answer questions without a lawyer present. 
                  You have rights even if you are undocumented.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* What to Do First */}
        <Card className="bg-white/10 backdrop-blur-md border-white/20 mb-8">
          <CardHeader>
            <CardTitle className="text-white flex items-center">
              <Users className="mr-2 h-6 w-6 text-blue-400" />
              🧭 What To Do First
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-4">
              {firstSteps.map((step, index) => (
                <div key={index} className="flex items-start space-x-3 p-4 bg-white/5 rounded-lg border border-white/10">
                  <div className="text-blue-400 mt-1">
                    {step.icon}
                  </div>
                  <div>
                    <h5 className="text-white font-semibold">{step.title}</h5>
                    <p className="text-white/80 text-sm">{step.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Emergency Hotlines */}
        <Card className="bg-white/10 backdrop-blur-md border-white/20 mb-8">
          <CardHeader>
            <CardTitle className="text-white flex items-center">
              <Phone className="mr-2 h-6 w-6 text-green-400" />
              ☎️ Emergency Hotlines & Legal Help
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {emergencyHotlines.map((hotline, index) => (
                <div key={index} className="bg-white/5 border border-white/10 rounded-lg p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <span className="text-2xl">{hotline.icon}</span>
                      <h4 className="text-white font-semibold text-lg">{hotline.name}</h4>
                    </div>
                    <Badge className={hotline.color}>
                      Priority Contact
                    </Badge>
                  </div>
                  
                  <div className="space-y-3">
                    <div className="flex items-center space-x-3">
                      <Phone className="h-4 w-4 text-green-400" />
                      <span className="text-white font-mono text-lg">{hotline.phone}</span>
                      <Button 
                        size="sm" 
                        className="bg-green-600 hover:bg-green-700 text-white ml-auto"
                        onClick={() => window.open(`tel:${hotline.phone}`)}
                      >
                        Call Now
                      </Button>
                    </div>
                    
                    {hotline.hours && (
                      <div className="flex items-center space-x-3">
                        <Clock className="h-4 w-4 text-blue-400" />
                        <span className="text-white/80 text-sm">{hotline.hours}</span>
                      </div>
                    )}
                    
                    <div className="flex items-center space-x-3">
                      <ExternalLink className="h-4 w-4 text-blue-400" />
                      <a 
                        href={hotline.url} 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className="text-blue-400 hover:text-blue-300 underline"
                      >
                        {hotline.website}
                      </a>
                    </div>
                    
                    <p className="text-white/90 text-sm leading-relaxed">{hotline.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Legal Organizations */}
        <Card className="bg-white/10 backdrop-blur-md border-white/20 mb-8">
          <CardHeader>
            <CardTitle className="text-white flex items-center">
              <Scale className="mr-2 h-6 w-6 text-purple-400" />
              Legal Organizations & Attorney Referrals
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6">
              {legalOrganizations.map((org, index) => (
                <div key={index} className="bg-white/5 border border-white/10 rounded-lg p-6">
                  <div className="flex items-center space-x-3 mb-4">
                    <span className="text-2xl">{org.icon}</span>
                    <h4 className="text-white font-semibold">{org.name}</h4>
                  </div>
                  
                  <div className="space-y-3">
                    <div className="flex items-center space-x-3">
                      <ExternalLink className="h-4 w-4 text-blue-400" />
                      <a 
                        href={org.url} 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className="text-blue-400 hover:text-blue-300 underline"
                      >
                        {org.website}
                      </a>
                    </div>
                    <p className="text-white/90 text-sm leading-relaxed">{org.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Find Detained Person */}
        <Card className="bg-white/10 backdrop-blur-md border-white/20 mb-8">
          <CardHeader>
            <CardTitle className="text-white flex items-center">
              <MapPin className="mr-2 h-6 w-6 text-yellow-400" />
              📍 Find a Detained Person
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-white/90 mb-4">
              You can search for someone detained by ICE using the <strong>Online Detainee Locator System</strong>:
            </p>
            <div className="bg-white/5 border border-white/10 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center space-x-2 mb-2">
                    <ExternalLink className="h-4 w-4 text-blue-400" />
                    <span className="text-white font-semibold">ICE Online Detainee Locator</span>
                  </div>
                  <p className="text-white/80 text-sm">
                    You'll need their <strong>A-number</strong> or <strong>full name, date of birth, and country of origin</strong>.
                  </p>
                </div>
                <Button 
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                  onClick={() => window.open('https://locator.ice.gov/odls/', '_blank')}
                >
                  <ExternalLink className="mr-2 h-4 w-4" />
                  Search Now
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* If You Are in Detention */}
        <Card className="bg-white/10 backdrop-blur-md border-white/20 mb-8">
          <CardHeader>
            <CardTitle className="text-white flex items-center">
              <Scale className="mr-2 h-6 w-6 text-red-400" />
              ⚖️ If You Are in Detention
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {detentionRights.map((right, index) => (
                <div key={index} className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-blue-400 rounded-full mt-2 flex-shrink-0"></div>
                  <p className="text-white/90">{right}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Additional Resources */}
        <Card className="bg-white/10 backdrop-blur-md border-white/20 mb-8">
          <CardHeader>
            <CardTitle className="text-white flex items-center">
              <Heart className="mr-2 h-6 w-6 text-pink-400" />
              🧾 Additional Support Organizations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {additionalResources.map((resource, index) => (
                <div key={index} className="flex items-start justify-between p-4 bg-white/5 rounded-lg border border-white/10">
                  <div className="flex-1">
                    <h5 className="text-white font-semibold mb-1">{resource.name}</h5>
                    <p className="text-white/80 text-sm mb-2">{resource.description}</p>
                    <a 
                      href={resource.url} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="text-blue-400 hover:text-blue-300 underline text-sm"
                    >
                      {resource.website}
                    </a>
                  </div>
                  <ExternalLink className="h-4 w-4 text-blue-400 mt-1 flex-shrink-0" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Final Support Message */}
        <Card className="bg-green-900/30 border-green-700/50 backdrop-blur-md">
          <CardContent className="p-6">
            <div className="flex items-start space-x-4">
              <Heart className="h-6 w-6 text-green-400 mt-1 flex-shrink-0" />
              <div>
                <h4 className="text-green-400 font-semibold mb-2">You Are Not Alone</h4>
                <p className="text-green-200/90 text-sm leading-relaxed">
                  There are organizations and advocates who can help you understand your rights, find legal representation, 
                  and connect with your loved ones. <strong>Don't give up hope.</strong> Legal help is available, often at no cost.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default LegalHelpPage;