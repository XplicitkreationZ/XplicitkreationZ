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
            'email_sent': 0,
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
            email = contact_dict.get('email')
            
            # Try to send email notification (preferred method)
            if email and self.is_email_enabled():
                email_success = await self.send_emergency_email(email, contact_name, message, location)
                
                if email_success:
                    results['email_sent'] += 1
                    results['contacts_notified'].append({
                        'name': contact_name,
                        'email': email,
                        'method': 'email',
                        'status': 'sent'
                    })
                    logger.info(f"Emergency email sent to {contact_name} at {email}")
                else:
                    results['email_failed'] += 1
                    results['failed_contacts'].append({
                        'name': contact_name,
                        'email': email,
                        'method': 'email',
                        'status': 'failed'
                    })
                    logger.error(f"Emergency email failed for {contact_name} at {email}")
            
            # Fallback to SMS if available and email failed/unavailable
            elif phone and self.is_sms_enabled():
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
                logger.warning(f"No valid contact method for {contact_name} (email: {email}, phone: {phone})")
        
        logger.info(f"Emergency notifications summary: {results['email_sent']} emails sent, {results['email_failed']} email failed, {results['sms_sent']} SMS sent, {results['sms_failed']} SMS failed")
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
    
    async def send_emergency_email(self, email_address: str, contact_name: str, message: str, location: Optional[dict] = None) -> bool:
        """Send emergency email notification"""
        if not self.sendgrid_client:
            logger.error("SendGrid client not initialized - email notification failed")
            return False
        
        try:
            # Format the emergency email
            subject, html_content = self._format_emergency_email(contact_name, message, location)
            
            # Create email message
            mail = Mail(
                from_email=self.sender_email,
                to_emails=email_address,
                subject=subject,
                html_content=html_content
            )
            
            # Send email via SendGrid
            response = self.sendgrid_client.send(mail)
            
            if response.status_code == 202:
                logger.info(f"Emergency email sent successfully to {email_address}")
                return True
            else:
                logger.error(f"Failed to send email to {email_address}. Status: {response.status_code}")
                return False
                
        except Exception as e:
            logger.error(f"Failed to send email to {email_address}: {e}")
            return False
    
    def _format_emergency_email(self, contact_name: str, message: str, location: Optional[dict] = None) -> tuple:
        """Format the emergency email with location information"""
        subject = "🚨 EMERGENCY ALERT - Immediate Action Required"
        
        # Create HTML content
        html_content = f"""
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <style>
                body {{ font-family: Arial, sans-serif; line-height: 1.6; margin: 0; padding: 20px; background-color: #f4f4f4; }}
                .container {{ max-width: 600px; margin: 0 auto; background-color: white; padding: 20px; border-radius: 10px; box-shadow: 0 0 10px rgba(0,0,0,0.1); }}
                .header {{ background-color: #d32f2f; color: white; padding: 20px; text-align: center; border-radius: 5px; margin-bottom: 20px; }}
                .alert-icon {{ font-size: 48px; margin-bottom: 10px; }}
                .content {{ padding: 20px 0; }}
                .location-box {{ background-color: #fff3e0; border-left: 5px solid #ff9800; padding: 15px; margin: 20px 0; }}
                .maps-links {{ display: flex; gap: 10px; margin-top: 15px; }}
                .maps-button {{ background-color: #4CAF50; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block; }}
                .footer {{ background-color: #f5f5f5; padding: 15px; margin-top: 20px; border-radius: 5px; font-size: 12px; color: #666; }}
                .urgent {{ color: #d32f2f; font-weight: bold; font-size: 18px; }}
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <div class="alert-icon">🚨</div>
                    <h1>EMERGENCY ALERT</h1>
                    <p>Immediate Action Required</p>
                </div>
                
                <div class="content">
                    <p class="urgent">Dear {contact_name},</p>
                    
                    <p><strong>{message}</strong></p>
                    
                    <div class="location-box">
                        <h3>📍 Location Information:</h3>
        """
        
        if location:
            maps_url = f"https://maps.google.com/?q={location['latitude']},{location['longitude']}"
            apple_maps_url = f"http://maps.apple.com/?q={location['latitude']},{location['longitude']}"
            
            html_content += f"""
                        <p><strong>Coordinates:</strong> {location['latitude']:.6f}, {location['longitude']:.6f}</p>
                        <p><strong>Accuracy:</strong> ±{int(location.get('accuracy', 0))} meters</p>
                        
                        <div class="maps-links">
                            <a href="{maps_url}" class="maps-button" target="_blank">📍 View on Google Maps</a>
                            <a href="{apple_maps_url}" class="maps-button" target="_blank">🍎 View on Apple Maps</a>
                        </div>
            """
        else:
            html_content += """
                        <p><strong>Location:</strong> Location information not available</p>
            """
        
        html_content += f"""
                    </div>
                    
                    <div style="background-color: #ffebee; border: 1px solid #f44336; padding: 15px; margin: 20px 0; border-radius: 5px;">
                        <h3 style="color: #d32f2f; margin-top: 0;">⚠️ What to do:</h3>
                        <ul>
                            <li><strong>Check on this person immediately</strong></li>
                            <li>Contact them via phone, text, or in person</li>
                            <li>If you cannot reach them, consider contacting emergency services</li>
                            <li>If they may have been detained, contact legal aid immediately</li>
                        </ul>
                    </div>
                    
                    <p><strong>Time of Alert:</strong> {datetime.now().strftime('%Y-%m-%d %H:%M:%S UTC')}</p>
                </div>
                
                <div class="footer">
                    <p><strong>This is an automated emergency alert from Shield Patrol.</strong></p>
                    <p>This person has activated their emergency panic button. Please take immediate action to check on their safety.</p>
                    <p>If this is a false alarm, please disregard this message.</p>
                </div>
            </div>
        </body>
        </html>
        """
        
        return subject, html_content
    
    def is_sms_enabled(self) -> bool:
        """Check if SMS service is properly configured"""
        return self.twilio_client is not None and self.twilio_phone_number is not None
    
    def is_email_enabled(self) -> bool:
        """Check if email service is properly configured"""
        return self.sendgrid_client is not None and self.sender_email is not None

# NotificationService class is ready for instantiation after environment variables are loaded