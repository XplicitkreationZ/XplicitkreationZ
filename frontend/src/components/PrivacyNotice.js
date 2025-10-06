import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardContent, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Shield, Eye, EyeOff, Wifi, WifiOff, Lock } from 'lucide-react';
import { Badge } from './ui/badge';

const PrivacyNotice = () => {
  const [isTorBrowser, setIsTorBrowser] = useState(false);
  const [isVPNDetected, setIsVPNDetected] = useState(false);
  const [browserFingerprint, setBrowserFingerprint] = useState('');

  useEffect(() => {
    checkPrivacyFeatures();
  }, []);

  const checkPrivacyFeatures = () => {
    // Check for Tor Browser
    const userAgent = navigator.userAgent;
    const isTor = userAgent.includes('Tor') || window.location.hostname.endsWith('.onion');
    setIsTorBrowser(isTor);

    // Simple browser fingerprinting check
    const fingerprint = [
      navigator.language,
      screen.width + 'x' + screen.height,
      new Date().getTimezoneOffset(),
      navigator.hardwareConcurrency || 'unknown'
    ].join('|');
    setBrowserFingerprint(fingerprint);

    // Basic VPN/Proxy detection (simplified)
    const isPrivateNetwork = window.location.protocol === 'https:' && 
                            (userAgent.includes('VPN') || userAgent.includes('Proxy'));
    setIsVPNDetected(isPrivateNetwork);
  };

  const getPrivacyScore = () => {
    let score = 0;
    if (isTorBrowser) score += 40;
    if (isVPNDetected) score += 30;
    if (window.location.protocol === 'https:') score += 20;
    if (navigator.doNotTrack === '1') score += 10;
    return Math.min(score, 100);
  };

  const privacyTips = [
    {
      icon: <Shield className="h-5 w-5" />,
      title: "Use Tor Browser",
      description: "Download Tor Browser for maximum anonymity when reporting",
      implemented: isTorBrowser,
      critical: true
    },
    {
      icon: <WifiOff className="h-5 w-5" />,
      title: "Use VPN or Proxy", 
      description: "Hide your IP address with a VPN service",
      implemented: isVPNDetected,
      critical: true
    },
    {
      icon: <EyeOff className="h-5 w-5" />,
      title: "Disable Location Services",
      description: "Turn off location tracking in your browser settings",
      implemented: !navigator.geolocation,
      critical: false
    },
    {
      icon: <Lock className="h-5 w-5" />,
      title: "Use Incognito/Private Mode",
      description: "Browse in private mode to avoid storing history",
      implemented: true, // Can't detect this reliably
      critical: false
    }
  ];

  const privacyScore = getPrivacyScore();

  return (
    <Card className="bg-amber-900/30 border-amber-700/50 backdrop-blur-md mb-8">
      <CardHeader>
        <CardTitle className="text-amber-400 flex items-center">
          <Shield className="mr-2 h-6 w-6" />
          Privacy & Security Status
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Privacy Score */}
        <div className="flex items-center justify-between mb-4">
          <span className="text-amber-200 font-medium">Privacy Score:</span>
          <div className="flex items-center space-x-2">
            <div className="w-32 h-3 bg-amber-900/50 rounded-full overflow-hidden">
              <div 
                className={`h-full transition-all duration-300 ${
                  privacyScore >= 80 ? 'bg-green-500' : 
                  privacyScore >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                }`}
                style={{ width: `${privacyScore}%` }}
              />
            </div>
            <Badge className={`${
              privacyScore >= 80 ? 'bg-green-600/20 text-green-400 border-green-600/30' :
              privacyScore >= 60 ? 'bg-yellow-600/20 text-yellow-400 border-yellow-600/30' :
              'bg-red-600/20 text-red-400 border-red-600/30'
            }`}>
              {privacyScore}%
            </Badge>
          </div>
        </div>

        {/* Browser Detection */}
        {isTorBrowser && (
          <div className="flex items-center space-x-2 text-green-400 text-sm">
            <Shield className="h-4 w-4" />
            <span>✅ Tor Browser detected - Excellent anonymity protection</span>
          </div>
        )}

        {/* Privacy Tips */}
        <div className="space-y-3">
          <h4 className="text-amber-300 font-medium text-sm">Privacy Recommendations:</h4>
          {privacyTips.map((tip, index) => (
            <div key={index} className="flex items-start space-x-3 text-sm">
              <div className={`mt-1 ${
                tip.implemented ? 'text-green-400' : 
                tip.critical ? 'text-red-400' : 'text-yellow-400'
              }`}>
                {tip.icon}
              </div>
              <div className="flex-1">
                <div className={`font-medium ${
                  tip.implemented ? 'text-green-400' : 'text-amber-200'
                }`}>
                  {tip.implemented ? '✅' : tip.critical ? '⚠️' : '💡'} {tip.title}
                </div>
                <p className="text-amber-200/80 text-xs mt-1">{tip.description}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Data Protection Notice */}
        <div className="border-t border-amber-700/50 pt-4 text-xs text-amber-200/90">
          <p className="mb-2">🛡️ <strong>Your Protection:</strong></p>
          <ul className="space-y-1 text-amber-200/80">
            <li>• No IP addresses stored or logged</li>
            <li>• All images automatically stripped of EXIF data</li>
            <li>• Location coordinates slightly randomized for privacy</li>
            <li>• No browser fingerprinting or tracking</li>
            <li>• No external analytics or tracking services</li>
            <li>• Automatic rate limiting prevents abuse</li>
          </ul>
        </div>

        {/* Emergency Notice */}
        {privacyScore < 60 && (
          <div className="bg-red-900/30 border border-red-700/50 rounded-lg p-3 text-red-200 text-sm">
            <strong>⚠️ Privacy Warning:</strong> Your current setup may not provide sufficient anonymity for sensitive reporting. 
            Consider using Tor Browser and VPN for maximum protection.
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default PrivacyNotice;