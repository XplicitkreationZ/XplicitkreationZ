import os
import logging
from typing import List, Optional
from twilio.rest import Client
from sendgrid import SendGridAPIClient
from sendgrid.helpers.mail import Mail
from datetime import datetime

logger = logging.getLogger(__name__)

class NotificationService:
    def __init__(self):
        self.twilio_client = None
        self.twilio_phone_number = None
        self.sendgrid_client = None
        self.sender_email = None
        self._initialize_twilio()
        self._initialize_sendgrid()
    
    def _initialize_twilio(self):
        """Initialize Twilio client with credentials from environment"""
        try:
            account_sid = os.environ.get('TWILIO_ACCOUNT_SID')
            auth_token = os.environ.get('TWILIO_AUTH_TOKEN')
            phone_number = os.environ.get('TWILIO_PHONE_NUMBER')
            
            if account_sid and auth_token and phone_number:
                self.twilio_client = Client(account_sid, auth_token)
                self.twilio_phone_number = phone_number
                logger.info("Twilio SMS service initialized successfully")
            else:
                logger.warning("Twilio credentials not found in environment variables")
                
        except Exception as e:
            logger.error(f"Failed to initialize Twilio client: {e}")
    
    def _initialize_sendgrid(self):
        """Initialize SendGrid client with credentials from environment"""
        try:
            api_key = os.environ.get('SENDGRID_API_KEY')
            sender_email = os.environ.get('SENDER_EMAIL')
            
            if api_key and sender_email:
                self.sendgrid_client = SendGridAPIClient(api_key)
                self.sender_email = sender_email
                logger.info("SendGrid email service initialized successfully")
            else:
                logger.warning("SendGrid credentials not found in environment variables")
                
        except Exception as e:
            logger.error(f"Failed to initialize SendGrid client: {e}")
    
    async def send_emergency_sms(self, phone_number: str, message: str, location: Optional[dict] = None) -> bool:
        """Send emergency SMS notification"""
        if not self.twilio_client:
            logger.error("Twilio client not initialized - SMS notification failed")
            return False
        
        try:
            # Format the emergency message
            full_message = self._format_emergency_sms(message, location)
            
            # Send SMS via Twilio
            message_instance = self.twilio_client.messages.create(
                body=full_message,
                from_=self.twilio_phone_number,
                to=phone_number
            )
            
            logger.info(f"Emergency SMS sent successfully to {phone_number}. SID: {message_instance.sid}")
            return True
            
        except Exception as e:
            logger.error(f"Failed to send SMS to {phone_number}: {e}")
            return False
    
    def _format_emergency_sms(self, message: str, location: Optional[dict] = None) -> str:
        """Format the emergency SMS message with location information"""
        formatted_message = f"🚨 EMERGENCY ALERT 🚨\n\n{message}\n\n"
        
        if location:
            formatted_message += f"📍 LOCATION:\n"
            formatted_message += f"Lat: {location['latitude']:.6f}\n"
            formatted_message += f"Lng: {location['longitude']:.6f}\n"
            
            # Add Google Maps link
            maps_url = f"https://maps.google.com/?q={location['latitude']},{location['longitude']}"
            formatted_message += f"📱 View on Maps: {maps_url}\n\n"
            
            # Add accuracy if available
            if location.get('accuracy'):
                formatted_message += f"⚡ Accuracy: ±{int(location['accuracy'])}m\n"
        else:
            formatted_message += "📍 Location unavailable\n\n"
        
        # Add timestamp
        formatted_message += f"⏰ Alert Time: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}\n\n"
        formatted_message += "⚠️ If you receive this message, please check on this person immediately or contact emergency services."
        
        return formatted_message
    
    async def send_emergency_notifications(self, emergency_contacts: List[dict], message: str, location: Optional[dict] = None) -> dict:
        """Send emergency notifications to all contacts"""
        results = {
            'sms_sent': 0,
            'sms_failed': 0,
            'email_sent': 0,  # For future email implementation
            'email_failed': 0,
            'contacts_notified': [],
            'failed_contacts': []
        }
        
        for contact in emergency_contacts:
            # Handle both dict and Pydantic model objects
            if hasattr(contact, 'dict'):
                contact_dict = contact.dict()
            else:
                contact_dict = contact
                
            contact_name = contact_dict.get('name', 'Unknown')
            phone = contact_dict.get('phone')
            
            if phone:
                # Clean phone number (remove formatting)
                cleaned_phone = self._clean_phone_number(phone)
                
                if cleaned_phone:
                    sms_success = await self.send_emergency_sms(cleaned_phone, message, location)
                    
                    if sms_success:
                        results['sms_sent'] += 1
                        results['contacts_notified'].append({
                            'name': contact_name,
                            'phone': phone,
                            'method': 'sms',
                            'status': 'sent'
                        })
                        logger.info(f"Emergency SMS sent to {contact_name} at {phone}")
                    else:
                        results['sms_failed'] += 1
                        results['failed_contacts'].append({
                            'name': contact_name,
                            'phone': phone,
                            'method': 'sms',
                            'status': 'failed'
                        })
                        logger.error(f"Emergency SMS failed for {contact_name} at {phone}")
                else:
                    results['sms_failed'] += 1
                    results['failed_contacts'].append({
                        'name': contact_name,
                        'phone': phone,
                        'method': 'sms',
                        'status': 'invalid_phone'
                    })
                    logger.error(f"Invalid phone number for {contact_name}: {phone}")
            else:
                logger.warning(f"No phone number provided for contact {contact_name}")
        
        logger.info(f"Emergency notifications summary: {results['sms_sent']} SMS sent, {results['sms_failed']} failed")
        return results
    
    def _clean_phone_number(self, phone: str) -> Optional[str]:
        """Clean and validate phone number for SMS sending"""
        if not phone:
            return None
        
        # Remove all non-digit characters except +
        cleaned = ''.join(c for c in phone if c.isdigit() or c == '+')
        
        # If no country code, assume US (+1)
        if not cleaned.startswith('+'):
            if len(cleaned) == 10:  # US number without country code
                cleaned = '+1' + cleaned
            elif len(cleaned) == 11 and cleaned.startswith('1'):  # US number with 1 prefix
                cleaned = '+' + cleaned
        
        # Basic validation - should be at least 10 digits after country code
        if len(cleaned) >= 10:
            return cleaned
        
        return None
    
    def is_sms_enabled(self) -> bool:
        """Check if SMS service is properly configured"""
        return self.twilio_client is not None and self.twilio_phone_number is not None

# NotificationService class is ready for instantiation after environment variables are loaded