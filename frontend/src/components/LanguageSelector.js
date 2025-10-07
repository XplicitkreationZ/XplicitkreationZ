import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from './ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Badge } from './ui/badge';
import { Globe, Check } from 'lucide-react';

const LanguageSelector = ({ className = '' }) => {
  const { i18n, t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);

  const languages = [
    {
      code: 'en',
      name: 'English',
      nativeName: 'English',
      flag: '🇺🇸'
    },
    {
      code: 'es',
      name: 'Spanish',
      nativeName: 'Español',
      flag: '🇪🇸'
    }
    // Future languages can be added here:
    // {
    //   code: 'fr',
    //   name: 'French',
    //   nativeName: 'Français',
    //   flag: '🇫🇷'
    // },
    // {
    //   code: 'ar',
    //   name: 'Arabic',
    //   nativeName: 'العربية',
    //   flag: '🇸🇦'
    // },
    // {
    //   code: 'zh',
    //   name: 'Chinese',
    //   nativeName: '中文',
    //   flag: '🇨🇳'
    // }
  ];

  const currentLanguage = languages.find(lang => lang.code === i18n.language) || languages[0];

  const handleLanguageChange = (languageCode) => {
    i18n.changeLanguage(languageCode);
    setIsOpen(false);
  };

  return (
    <div className={`relative ${className}`}>
      {/* Desktop Version */}
      <div className="hidden md:block">
        <Select value={i18n.language} onValueChange={handleLanguageChange}>
          <SelectTrigger className="bg-white/10 border-white/30 text-white w-36">
            <div className="flex items-center space-x-2">
              <Globe className="h-4 w-4" />
              <span className="text-sm">{currentLanguage.flag} {currentLanguage.nativeName}</span>
            </div>
          </SelectTrigger>
          <SelectContent>
            {languages.map((lang) => (
              <SelectItem key={lang.code} value={lang.code}>
                <div className="flex items-center justify-between w-full">
                  <div className="flex items-center space-x-2">
                    <span>{lang.flag}</span>
                    <span>{lang.nativeName}</span>
                    <span className="text-sm text-muted-foreground">({lang.name})</span>
                  </div>
                  {i18n.language === lang.code && (
                    <Check className="h-4 w-4 text-green-500" />
                  )}
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Mobile Version */}
      <div className="md:hidden">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setIsOpen(!isOpen)}
          className="border-white/30 text-white hover:bg-white/10"
        >
          <Globe className="h-4 w-4 mr-2" />
          {currentLanguage.flag}
        </Button>
        
        {isOpen && (
          <div className="absolute top-full right-0 mt-2 bg-slate-800 border border-white/20 rounded-lg shadow-lg z-50 min-w-48">
            {languages.map((lang) => (
              <button
                key={lang.code}
                onClick={() => handleLanguageChange(lang.code)}
                className="w-full px-4 py-3 text-left hover:bg-white/10 flex items-center justify-between first:rounded-t-lg last:rounded-b-lg"
              >
                <div className="flex items-center space-x-2 text-white">
                  <span>{lang.flag}</span>
                  <span className="font-medium">{lang.nativeName}</span>
                  <span className="text-sm text-white/70">({lang.name})</span>
                </div>
                {i18n.language === lang.code && (
                  <Check className="h-4 w-4 text-green-500" />
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Language Status Badge */}
      {i18n.language !== 'en' && (
        <Badge className="absolute -top-2 -right-2 bg-blue-600/20 text-blue-400 border-blue-600/30 text-xs px-1 py-0">
          {currentLanguage.flag}
        </Badge>
      )}
    </div>
  );
};

export default LanguageSelector;