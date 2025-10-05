import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from './ui/button';
import { Card, CardHeader, CardContent, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Label } from './ui/label';
import { ArrowLeft, Shield, Heart, Copy, Check, Server, Code, Users, Lock, Bitcoin, Wallet } from 'lucide-react';
import { useToast } from '../hooks/use-toast';

const DonationPage = () => {
  const { toast } = useToast();
  const [copiedAddress, setCopiedAddress] = useState(null);

  // Cryptocurrency wallet addresses (these would be your actual wallet addresses)
  const walletAddresses = {
    bitcoin: {
      name: 'Bitcoin (BTC)',
      address: 'bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh',
      icon: '₿',
      color: 'text-orange-400',
      bgColor: 'bg-orange-600/20 border-orange-600/30'
    },
    ethereum: {
      name: 'Ethereum (ETH)',
      address: '0x742d35Cc6634C0532925a3b8D96d5c8BFEF9872c',
      icon: 'Ξ',
      color: 'text-blue-400',
      bgColor: 'bg-blue-600/20 border-blue-600/30'
    },
    monero: {
      name: 'Monero (XMR)',
      address: '4AdUndXHHZ6cfufTMvppY6JwXNouMBzSkbLYfpAV5Usx3skxNgYeYTRJ5BnVps5n9D3Zd7FZm1V5T8fKqS4mQyaK9VqKw7P',
      icon: 'ɱ',
      color: 'text-purple-400',
      bgColor: 'bg-purple-600/20 border-purple-600/30'
    }
  };

  const suggestedAmounts = [
    { usd: 5, btc: '0.0001', label: 'Coffee' },
    { usd: 25, btc: '0.0005', label: 'Lunch' },
    { usd: 50, btc: '0.001', label: 'Dinner' },
    { usd: 100, btc: '0.002', label: 'Generous' }
  ];

  const fundingGoals = [
    { category: 'Server Hosting', percentage: 75, amount: '$150/month', description: 'Cloud infrastructure and database hosting' },
    { category: 'Development', percentage: 40, amount: '$200/month', description: 'Platform improvements and new features' },
    { category: 'Security', percentage: 60, amount: '$100/month', description: 'SSL certificates and security monitoring' }
  ];

  const copyToClipboard = async (address, crypto) => {
    try {
      await navigator.clipboard.writeText(address);
      setCopiedAddress(crypto);
      toast({
        title: 'Address copied!',
        description: `${walletAddresses[crypto].name} address copied to clipboard.`,
      });
      
      setTimeout(() => setCopiedAddress(null), 2000);
    } catch (err) {
      toast({
        title: 'Copy failed',
        description: 'Please manually copy the address.',
        variant: 'destructive',
      });
    }
  };

  const generateQRCodeUrl = (address) => {
    return `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(address)}`;
  };

  return (
    <div className=\"min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900\">
      {/* Header */}
      <header className=\"bg-black/20 backdrop-blur-md border-b border-white/10\">
        <div className=\"max-w-7xl mx-auto px-6 py-4\">
          <div className=\"flex items-center justify-between\">
            <Link to=\"/\" className=\"flex items-center space-x-3\">
              <Shield className=\"h-8 w-8 text-blue-400\" />
              <h1 className=\"text-2xl font-bold text-white\">Shield Patrol</h1>
            </Link>
            <Link to=\"/\">
              <Button variant=\"outline\" className=\"border-white/30 text-white hover:bg-white/10\">
                <ArrowLeft className=\"mr-2 h-4 w-4\" />
                Back to Home
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <div className=\"max-w-6xl mx-auto px-6 py-12\">
        {/* Hero Section */}
        <div className=\"text-center mb-12\">
          <div className=\"flex justify-center mb-6\">
            <div className=\"bg-gradient-to-br from-red-500 to-blue-600 p-4 rounded-full\">
              <Heart className=\"h-12 w-12 text-white\" />
            </div>
          </div>
          <h2 className=\"text-4xl font-bold text-white mb-4\">Support Community Safety</h2>
          <p className=\"text-xl text-white/80 max-w-3xl mx-auto mb-6\">
            Help keep our anonymous ICE enforcement tracking platform running. Your donations directly support 
            server costs, security measures, and platform improvements to protect communities.
          </p>
          <div className=\"flex items-center justify-center space-x-6 text-sm text-white/70\">
            <div className=\"flex items-center space-x-2\">
              <Lock className=\"h-4 w-4\" />
              <span>100% Anonymous</span>
            </div>
            <div className=\"flex items-center space-x-2\">
              <Shield className=\"h-4 w-4\" />
              <span>Privacy Protected</span>
            </div>
            <div className=\"flex items-center space-x-2\">
              <Bitcoin className=\"h-4 w-4\" />
              <span>Crypto Only</span>
            </div>
          </div>
        </div>

        {/* Suggested Amounts */}
        <div className=\"text-center mb-12\">
          <h3 className=\"text-2xl font-semibold text-white mb-6\">Suggested Donation Amounts</h3>
          <div className=\"grid grid-cols-2 md:grid-cols-4 gap-4 max-w-2xl mx-auto\">
            {suggestedAmounts.map((amount, index) => (
              <Card key={index} className=\"bg-white/10 backdrop-blur-md border-white/20 hover:bg-white/15 transition-colors cursor-pointer\">
                <CardContent className=\"p-4 text-center\">
                  <div className=\"text-2xl font-bold text-white mb-1\">${amount.usd}</div>
                  <div className=\"text-white/70 text-sm mb-2\">≈ {amount.btc} BTC</div>
                  <Badge className=\"bg-blue-600/20 text-blue-400 border-blue-600/30 text-xs\">
                    {amount.label}
                  </Badge>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Cryptocurrency Wallets */}
        <div className=\"mb-12\">
          <h3 className=\"text-2xl font-semibold text-white mb-6 text-center\">Cryptocurrency Donations</h3>
          <div className=\"grid md:grid-cols-3 gap-6\">
            {Object.entries(walletAddresses).map(([crypto, wallet]) => (
              <Card key={crypto} className=\"bg-white/10 backdrop-blur-md border-white/20\">
                <CardHeader>
                  <CardTitle className=\"text-white flex items-center justify-between\">
                    <div className=\"flex items-center space-x-2\">
                      <span className={`text-2xl ${wallet.color}`}>{wallet.icon}</span>
                      <span>{wallet.name}</span>
                    </div>
                    <Wallet className=\"h-5 w-5 text-white/70\" />
                  </CardTitle>
                </CardHeader>
                <CardContent className=\"space-y-4\">
                  {/* QR Code */}
                  <div className=\"flex justify-center\">
                    <div className=\"bg-white p-2 rounded-lg\">
                      <img 
                        src={generateQRCodeUrl(wallet.address)}
                        alt={`${wallet.name} QR Code`}
                        className=\"w-32 h-32\"
                      />
                    </div>
                  </div>
                  
                  {/* Address */}
                  <div>
                    <Label className=\"text-white/80 text-sm block mb-2\">Wallet Address:</Label>
                    <div className=\"bg-black/30 border border-white/20 rounded-lg p-3 break-all text-white/90 text-sm font-mono\">
                      {wallet.address}
                    </div>
                  </div>
                  
                  {/* Copy Button */}
                  <Button
                    onClick={() => copyToClipboard(wallet.address, crypto)}
                    className=\"w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700\"
                  >
                    {copiedAddress === crypto ? (
                      <><Check className=\"mr-2 h-4 w-4\" /> Copied!</>
                    ) : (
                      <><Copy className=\"mr-2 h-4 w-4\" /> Copy Address</>
                    )}
                  </Button>
                  
                  <Badge className={`${wallet.bgColor} w-full justify-center py-1`}>
                    Maximum Privacy & Anonymity
                  </Badge>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* How Funds Are Used */}
        <div className=\"grid lg:grid-cols-2 gap-8 mb-12\">
          <Card className=\"bg-white/10 backdrop-blur-md border-white/20\">
            <CardHeader>
              <CardTitle className=\"text-white flex items-center\">
                <Server className=\"mr-2 h-5 w-5 text-blue-400\" />
                How Your Donations Help
              </CardTitle>
            </CardHeader>
            <CardContent className=\"space-y-4\">
              <div className=\"space-y-4\">
                <div className=\"flex items-start space-x-3\">
                  <Server className=\"h-5 w-5 text-green-400 mt-1\" />
                  <div>
                    <h4 className=\"text-white font-semibold\">Infrastructure Costs</h4>
                    <p className=\"text-white/70 text-sm\">Server hosting, database management, and CDN services for fast, reliable access worldwide.</p>
                  </div>
                </div>
                
                <div className=\"flex items-start space-x-3\">
                  <Lock className=\"h-5 w-5 text-blue-400 mt-1\" />
                  <div>
                    <h4 className=\"text-white font-semibold\">Security & Privacy</h4>
                    <p className=\"text-white/70 text-sm\">SSL certificates, security monitoring, and privacy-enhancing infrastructure.</p>
                  </div>
                </div>
                
                <div className=\"flex items-start space-x-3\">
                  <Code className=\"h-5 w-5 text-purple-400 mt-1\" />
                  <div>
                    <h4 className=\"text-white font-semibold\">Platform Development</h4>
                    <p className=\"text-white/70 text-sm\">New features, bug fixes, and improvements based on community feedback.</p>
                  </div>
                </div>
                
                <div className=\"flex items-start space-x-3\">
                  <Users className=\"h-5 w-5 text-yellow-400 mt-1\" />
                  <div>
                    <h4 className=\"text-white font-semibold\">Community Support</h4>
                    <p className=\"text-white/70 text-sm\">Moderation, support resources, and community safety initiatives.</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className=\"bg-white/10 backdrop-blur-md border-white/20\">
            <CardHeader>
              <CardTitle className=\"text-white flex items-center\">
                <Heart className=\"mr-2 h-5 w-5 text-red-400\" />
                Funding Progress
              </CardTitle>
            </CardHeader>
            <CardContent className=\"space-y-6\">
              {fundingGoals.map((goal, index) => (
                <div key={index} className=\"space-y-2\">
                  <div className=\"flex justify-between items-center\">
                    <span className=\"text-white/90 font-medium\">{goal.category}</span>
                    <span className=\"text-white/70 text-sm\">{goal.amount}</span>
                  </div>
                  <div className=\"w-full bg-white/20 rounded-full h-2\">
                    <div 
                      className=\"bg-gradient-to-r from-green-500 to-blue-500 h-2 rounded-full transition-all duration-300\"
                      style={{ width: `${goal.percentage}%` }}
                    ></div>
                  </div>
                  <p className=\"text-white/60 text-xs\">{goal.description}</p>
                </div>
              ))}
              
              <div className=\"mt-6 p-4 bg-green-600/10 border border-green-600/30 rounded-lg\">
                <p className=\"text-green-400 text-sm text-center\">
                  🎯 Your donations directly impact community safety and platform sustainability
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Privacy Notice */}
        <Card className=\"bg-amber-900/30 border-amber-700/50 backdrop-blur-md\">
          <CardContent className=\"p-6\">
            <div className=\"flex items-start space-x-4\">
              <Lock className=\"h-6 w-6 text-amber-400 mt-1 flex-shrink-0\" />
              <div>
                <h4 className=\"text-amber-400 font-semibold mb-2\">Privacy & Anonymity Guaranteed</h4>
                <p className=\"text-amber-200/90 text-sm leading-relaxed mb-4\">
                  All cryptocurrency donations are completely anonymous. We do not collect, store, or track any personal 
                  information about donors. Your privacy is protected by the inherent anonymity of blockchain transactions.
                </p>
                <p className=\"text-amber-200/80 text-xs\">
                  For maximum privacy, consider using privacy coins like Monero (XMR) or privacy-enhanced wallets.
                  All donations support our mission to protect communities through anonymous reporting.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Thank You Section */}
        <div className=\"text-center mt-12\">
          <h3 className=\"text-2xl font-semibold text-white mb-4\">Thank You for Supporting Community Safety</h3>
          <p className=\"text-white/80 max-w-2xl mx-auto\">
            Every donation, no matter the size, helps keep this platform running and supports communities 
            in staying informed and safe. Together, we're building a more transparent and protected society.
          </p>
        </div>
      </div>
    </div>
  );
};

export default DonationPage;