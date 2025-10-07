import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

// Translation resources
const resources = {
  en: {
    translation: {
      // Navigation
      nav: {
        home: 'Home',
        report: 'Report',
        map: 'Map',
        alerts: 'Alerts',
        legalHelp: 'Legal Help',
        donate: 'Donate'
      },
      
      // Homepage
      home: {
        title: 'Shield Patrol',
        subtitle: 'Anonymous ICE Enforcement Tracking',
        description: 'Protecting communities through anonymous reporting and real-time tracking of immigration enforcement activities. Your privacy and safety are our priority.',
        submitReport: 'Submit Report',
        viewMap: 'View Map',
        supportPlatform: 'Support the Platform',
        emergencyHelp: '🚨 Detained by ICE? Need immediate legal help?',
        getLegalHelp: 'Get Legal Help Now',
        
        // Stats
        stats: {
          totalReports: 'Total Reports',
          reportsToday: 'Reports Today',
          mostCommonActivity: 'Most Common Activity',
          recentReports: 'Recent Reports'
        }
      },
      
      // Report Form
      report: {
        title: 'Submit Anonymous Report',
        description: 'Help protect your community by reporting ICE enforcement activities. All information is completely anonymous.',
        
        // Privacy Notice
        privacy: {
          title: 'Privacy & Security Status',
          score: 'Privacy Score:',
          recommendations: 'Privacy Recommendations:',
          torBrowser: 'Use Tor Browser',
          torDesc: 'Download Tor Browser for maximum anonymity when reporting',
          vpn: 'Use VPN or Proxy',
          vpnDesc: 'Hide your IP address with a VPN service',
          protection: 'Your Protection:',
          protectionItems: [
            'No IP addresses stored or logged',
            'All images automatically stripped of EXIF data',
            'Location coordinates slightly randomized for privacy',
            'No browser fingerprinting or tracking',
            'No external analytics or tracking services',
            'Automatic rate limiting prevents abuse'
          ]
        },
        
        // Form sections
        form: {
          location: 'Location Information',
          locationAddress: 'Address or Location Description',
          locationPlaceholder: 'e.g., 123 Main St, Downtown, Near City Hall',
          useCurrent: 'Use Current',
          
          timing: 'When Did This Occur?',
          date: 'Date',
          time: 'Time',
          
          activity: 'Activity Information',
          activityType: 'Type of Activity',
          numAgents: 'Number of Agents',
          agentDescription: 'Agent Description (Optional)',
          agentPlaceholder: 'Describe clothing, badges, equipment, behavior...',
          
          vehicle: 'Vehicle Information',
          vehiclePresent: 'Vehicles were present',
          vehicleType: 'Vehicle Type',
          licensePlate: 'License Plate (Optional)',
          vehicleDescription: 'Vehicle Description (Optional)',
          vehiclePlaceholder: 'Color, make, model, markings, damage...',
          
          media: 'Photo & Video Evidence (Optional)',
          mediaDesc: 'Upload photos or videos to support your report',
          mediaUpload: 'Click to upload photos or videos',
          mediaSupported: 'Supports JPG, PNG, MP4, WebM (max 50MB each)',
          
          additional: 'Additional Information',
          additionalNotes: 'Additional Notes (Optional)',
          notesPlaceholder: 'Any other relevant information...',
          isOngoing: 'This activity is currently ongoing',
          isUrgent: 'This is an urgent situation requiring immediate community attention',
          
          submit: 'Submit Anonymous Report',
          submitting: 'Submitting Report...',
          uploading: 'Uploading Files...',
          
          privacyNotice: 'Your report will be completely anonymous. No personal information is collected or stored.',
          mediaNotice: 'media files will be uploaded securely.'
        },
        
        // Activity types
        activities: {
          patrol: 'Patrol Activity',
          arrest: 'Arrest/Detention',
          raid: 'Raid/Search',
          checkpoint: 'Checkpoint',
          detention: 'Detention Center Activity',
          surveillance: 'Surveillance',
          other: 'Other Activity'
        }
      },
      
      // Legal Help
      legal: {
        title: 'If You or Someone You Know Is Detained by ICE',
        description: 'If you are detained by U.S. Immigration and Customs Enforcement (ICE), you still have rights. Here\'s what to do, who to contact, and where to find help.',
        
        emergency: {
          title: 'Emergency Situation',
          message: 'Time is critical. Contact legal help immediately. Do not sign anything or answer questions without a lawyer present. You have rights even if you are undocumented.'
        },
        
        firstSteps: {
          title: '🧭 What To Do First',
          steps: [
            'Do not sign anything without speaking to a lawyer',
            'Ask for a lawyer immediately — you have the right to contact one',
            'Do not answer questions about your immigration status, birthplace, or how you entered the U.S. until your lawyer advises you',
            'Ask for your A-number (Alien Registration Number) — you\'ll need it for legal help or to locate your case'
          ]
        },
        
        hotlines: {
          title: '☎️ Emergency Hotlines & Legal Help',
          callNow: 'Call Now',
          priorityContact: 'Priority Contact'
        },
        
        support: {
          title: 'You Are Not Alone',
          message: 'There are organizations and advocates who can help you understand your rights, find legal representation, and connect with your loved ones. Don\'t give up hope. Legal help is available, often at no cost.'
        }
      },
      
      // Common elements
      common: {
        backToHome: 'Back to Home',
        back: 'Back',
        loading: 'Loading...',
        error: 'An error occurred',
        retry: 'Retry',
        close: 'Close',
        copy: 'Copy',
        copied: 'Copied!',
        download: 'Download',
        share: 'Share'
      }
    }
  },
  
  es: {
    translation: {
      // Navigation
      nav: {
        home: 'Inicio',
        report: 'Reportar',
        map: 'Mapa',
        alerts: 'Alertas',
        legalHelp: 'Ayuda Legal',
        donate: 'Donar'
      },
      
      // Homepage
      home: {
        title: 'Shield Patrol',
        subtitle: 'Seguimiento Anónimo de Aplicación de ICE',
        description: 'Protegiendo comunidades a través de reportes anónimos y seguimiento en tiempo real de actividades de aplicación de inmigración. Su privacidad y seguridad son nuestra prioridad.',
        submitReport: 'Enviar Reporte',
        viewMap: 'Ver Mapa',
        supportPlatform: 'Apoyar la Plataforma',
        emergencyHelp: '🚨 ¿Detenido por ICE? ¿Necesita ayuda legal inmediata?',
        getLegalHelp: 'Obtener Ayuda Legal Ahora',
        
        // Stats
        stats: {
          totalReports: 'Reportes Totales',
          reportsToday: 'Reportes Hoy',
          mostCommonActivity: 'Actividad Más Común',
          recentReports: 'Reportes Recientes'
        }
      },
      
      // Report Form
      report: {
        title: 'Enviar Reporte Anónimo',
        description: 'Ayude a proteger su comunidad reportando actividades de aplicación de ICE. Toda la información es completamente anónima.',
        
        // Privacy Notice
        privacy: {
          title: 'Estado de Privacidad y Seguridad',
          score: 'Puntuación de Privacidad:',
          recommendations: 'Recomendaciones de Privacidad:',
          torBrowser: 'Usar Navegador Tor',
          torDesc: 'Descargue el Navegador Tor para máximo anonimato al reportar',
          vpn: 'Usar VPN o Proxy',
          vpnDesc: 'Oculte su dirección IP con un servicio VPN',
          protection: 'Su Protección:',
          protectionItems: [
            'No se almacenan ni registran direcciones IP',
            'Todas las imágenes eliminan automáticamente los datos EXIF',
            'Las coordenadas de ubicación se aleatorizan ligeramente por privacidad',
            'Sin huella digital del navegador ni seguimiento',
            'Sin servicios externos de análisis o seguimiento',
            'Limitación automática de velocidad previene abuso'
          ]
        },
        
        // Form sections
        form: {
          location: 'Información de Ubicación',
          locationAddress: 'Dirección o Descripción de Ubicación',
          locationPlaceholder: 'ej., 123 Calle Principal, Centro, Cerca del Ayuntamiento',
          useCurrent: 'Usar Actual',
          
          timing: '¿Cuándo Ocurrió Esto?',
          date: 'Fecha',
          time: 'Hora',
          
          activity: 'Información de Actividad',
          activityType: 'Tipo de Actividad',
          numAgents: 'Número de Agentes',
          agentDescription: 'Descripción del Agente (Opcional)',
          agentPlaceholder: 'Describe ropa, insignias, equipo, comportamiento...',
          
          vehicle: 'Información del Vehículo',
          vehiclePresent: 'Había vehículos presentes',
          vehicleType: 'Tipo de Vehículo',
          licensePlate: 'Placa de Matrícula (Opcional)',
          vehicleDescription: 'Descripción del Vehículo (Opcional)',
          vehiclePlaceholder: 'Color, marca, modelo, marcas, daños...',
          
          media: 'Evidencia de Fotos y Videos (Opcional)',
          mediaDesc: 'Suba fotos o videos para apoyar su reporte',
          mediaUpload: 'Haga clic para subir fotos o videos',
          mediaSupported: 'Soporta JPG, PNG, MP4, WebM (máx 50MB cada uno)',
          
          additional: 'Información Adicional',
          additionalNotes: 'Notas Adicionales (Opcional)',
          notesPlaceholder: 'Cualquier otra información relevante...',
          isOngoing: 'Esta actividad está ocurriendo actualmente',
          isUrgent: 'Esta es una situación urgente que requiere atención inmediata de la comunidad',
          
          submit: 'Enviar Reporte Anónimo',
          submitting: 'Enviando Reporte...',
          uploading: 'Subiendo Archivos...',
          
          privacyNotice: 'Su reporte será completamente anónimo. No se recopila ni almacena información personal.',
          mediaNotice: 'archivos multimedia se subirán de forma segura.'
        },
        
        // Activity types
        activities: {
          patrol: 'Actividad de Patrullaje',
          arrest: 'Arresto/Detención',
          raid: 'Redada/Búsqueda',
          checkpoint: 'Punto de Control',
          detention: 'Actividad del Centro de Detención',
          surveillance: 'Vigilancia',
          other: 'Otra Actividad'
        }
      },
      
      // Legal Help
      legal: {
        title: 'Si Usted o Alguien que Conoce Es Detenido por ICE',
        description: 'Si es detenido por el Servicio de Control de Inmigración y Aduanas de EE.UU. (ICE), aún tiene derechos. Aquí está qué hacer, a quién contactar, y dónde encontrar ayuda.',
        
        emergency: {
          title: 'Situación de Emergencia',
          message: 'El tiempo es crítico. Contacte ayuda legal inmediatamente. No firme nada ni responda preguntas sin un abogado presente. Tiene derechos aún si es indocumentado.'
        },
        
        firstSteps: {
          title: '🧭 Qué Hacer Primero',
          steps: [
            'No firme nada sin hablar con un abogado',
            'Pida un abogado inmediatamente — tiene derecho a contactar uno',
            'No responda preguntas sobre su estado migratorio, lugar de nacimiento, o cómo entró a EE.UU. hasta que su abogado le aconseje',
            'Pida su número A (Número de Registro de Extranjero) — lo necesitará para ayuda legal o para localizar su caso'
          ]
        },
        
        hotlines: {
          title: '☎️ Líneas Directas de Emergencia y Ayuda Legal',
          callNow: 'Llamar Ahora',
          priorityContact: 'Contacto Prioritario'
        },
        
        support: {
          title: 'No Está Solo',
          message: 'Hay organizaciones y defensores que pueden ayudarle a entender sus derechos, encontrar representación legal, y conectarse con sus seres queridos. No se rinda. La ayuda legal está disponible, a menudo sin costo.'
        }
      },
      
      // Common elements
      common: {
        backToHome: 'Volver al Inicio',
        back: 'Atrás',
        loading: 'Cargando...',
        error: 'Ocurrió un error',
        retry: 'Reintentar',
        close: 'Cerrar',
        copy: 'Copiar',
        copied: '¡Copiado!',
        download: 'Descargar',
        share: 'Compartir'
      }
    }
  }
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'en',
    debug: false,
    
    detection: {
      order: ['localStorage', 'navigator', 'htmlTag'],
      caches: ['localStorage'],
    },
    
    interpolation: {
      escapeValue: false, // React already escapes by default
    },
    
    react: {
      useSuspense: false,
    },
  });

export default i18n;