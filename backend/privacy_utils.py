"""
Privacy utilities for Shield Patrol - ICE Enforcement Tracker
Implements advanced privacy protection measures for user anonymity
"""

import hashlib
import random
import string
from datetime import datetime, timezone
import re
from typing import Optional, Dict, Any
from PIL import Image
from PIL.ExifTags import TAGS
import io
import logging

class PrivacyProtector:
    """Advanced privacy protection utilities"""
    
    @staticmethod
    def remove_exif_data(image_bytes: bytes) -> bytes:
        """Remove EXIF data from images to protect user privacy"""
        try:
            image = Image.open(io.BytesIO(image_bytes))
            
            # Remove EXIF data by creating new image without metadata
            clean_image = Image.new(image.mode, image.size)
            clean_image.putdata(list(image.getdata()))
            
            # Save to bytes without EXIF
            output = io.BytesIO()
            clean_image.save(output, format=image.format or 'JPEG', optimize=True)
            return output.getvalue()
            
        except Exception as e:
            logging.warning(f"Could not clean EXIF data: {e}")
            return image_bytes
    
    @staticmethod
    def anonymize_ip_address(ip: str) -> str:
        """Anonymize IP addresses by masking last octet"""
        try:
            parts = ip.split('.')
            if len(parts) == 4:
                return f"{parts[0]}.{parts[1]}.{parts[2]}.xxx"
            return "xxx.xxx.xxx.xxx"
        except:
            return "xxx.xxx.xxx.xxx"
    
    @staticmethod
    def generate_anonymous_id() -> str:
        """Generate anonymous session ID for rate limiting without tracking"""
        timestamp = str(int(datetime.now(timezone.utc).timestamp()))
        random_str = ''.join(random.choices(string.ascii_letters + string.digits, k=8))
        return hashlib.sha256(f"{timestamp}_{random_str}".encode()).hexdigest()[:16]
    
    @staticmethod
    def sanitize_location(address: str, latitude: Optional[float] = None, longitude: Optional[float] = None) -> Dict[str, Any]:
        """Add location privacy by slightly obfuscating exact coordinates"""
        result = {
            "original_address": address,
            "sanitized_address": address,
            "latitude": latitude,
            "longitude": longitude,
            "privacy_applied": False
        }
        
        # Add small random offset to coordinates for privacy (±0.001 degrees ≈ ±100 meters)
        if latitude and longitude:
            lat_offset = random.uniform(-0.001, 0.001)
            lng_offset = random.uniform(-0.001, 0.001)
            
            result.update({
                "latitude": latitude + lat_offset,
                "longitude": longitude + lng_offset,
                "privacy_applied": True
            })
        
        return result
    
    @staticmethod
    def anonymize_text_data(text: str) -> str:
        """Remove potential identifying information from text"""
        if not text:
            return text
            
        # Remove phone numbers
        text = re.sub(r'\b\d{3}[-.]?\d{3}[-.]?\d{4}\b', '[PHONE_REMOVED]', text)
        
        # Remove email addresses
        text = re.sub(r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b', '[EMAIL_REMOVED]', text)
        
        # Remove social security numbers
        text = re.sub(r'\b\d{3}-\d{2}-\d{4}\b', '[SSN_REMOVED]', text)
        
        # Remove credit card numbers
        text = re.sub(r'\b\d{4}[-\s]?\d{4}[-\s]?\d{4}[-\s]?\d{4}\b', '[CARD_REMOVED]', text)
        
        return text
    
    @staticmethod
    def get_privacy_headers() -> Dict[str, str]:
        """Get HTTP headers for enhanced privacy"""
        return {
            "X-Content-Type-Options": "nosniff",
            "X-Frame-Options": "DENY", 
            "X-XSS-Protection": "1; mode=block",
            "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
            "Referrer-Policy": "no-referrer",
            "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=()",
            "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
            "Pragma": "no-cache",
            "Expires": "0"
        }
    
    @staticmethod
    def validate_tor_request(user_agent: str, headers: Dict[str, str]) -> bool:
        """Detect if request is coming from Tor browser"""
        tor_indicators = [
            'Tor Browser' in user_agent,
            headers.get('x-tor', '').lower() == 'true',
            '.onion' in headers.get('host', ''),
        ]
        return any(tor_indicators)

class AnonymousRateLimiter:
    """Rate limiting without storing identifying information"""
    
    def __init__(self):
        self.request_counts = {}
        self.cleanup_interval = 3600  # 1 hour
        
    def is_allowed(self, request_hash: str, limit: int = 10, window: int = 3600) -> bool:
        """Check if request is within rate limits using anonymous hash"""
        now = datetime.now(timezone.utc).timestamp()
        
        # Cleanup old entries
        self.request_counts = {
            k: v for k, v in self.request_counts.items() 
            if now - v['first_request'] < window
        }
        
        if request_hash not in self.request_counts:
            self.request_counts[request_hash] = {
                'count': 1,
                'first_request': now
            }
            return True
        
        entry = self.request_counts[request_hash]
        if now - entry['first_request'] >= window:
            # Reset window
            self.request_counts[request_hash] = {
                'count': 1,
                'first_request': now
            }
            return True
        
        if entry['count'] >= limit:
            return False
        
        entry['count'] += 1
        return True

# Global rate limiter instance
rate_limiter = AnonymousRateLimiter()