from fastapi import FastAPI, APIRouter, HTTPException, File, UploadFile, Form, Request
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
from enum import Enum
from geopy.geocoders import Nominatim
import asyncio
from privacy_utils import PrivacyProtector, rate_limiter
import hashlib
import shutil
import mimetypes
from notifications import NotificationService


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# Initialize notification service after loading environment variables
notification_service = NotificationService()

# Create uploads directory
UPLOADS_DIR = ROOT_DIR / "uploads"
UPLOADS_DIR.mkdir(exist_ok=True)

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI(title="ICE Enforcement Tracker API")

# Mount static files for serving uploaded media
app.mount("/uploads", StaticFiles(directory=str(UPLOADS_DIR)), name="uploads")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")


# Enums for report types
class ActivityType(str, Enum):
    patrol = "patrol"
    arrest = "arrest"
    raid = "raid"
    checkpoint = "checkpoint"
    detention = "detention"
    surveillance = "surveillance"
    other = "other"

class VehicleType(str, Enum):
    marked_suv = "marked_suv"
    unmarked_sedan = "unmarked_sedan"
    van = "van"
    bus = "bus"
    motorcycle = "motorcycle"
    other = "other"

# Define Models
class MediaFile(BaseModel):
    filename: str
    original_filename: str
    file_type: str  # 'image' or 'video'
    mime_type: str
    file_size: int
    upload_timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ICEReport(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    
    # Location information
    location_address: str
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    
    # Incident details
    incident_date: str  # Date of the incident
    incident_time: str  # Time of the incident
    activity_type: ActivityType
    
    # Agent information
    num_agents: int
    agent_description: Optional[str] = None
    
    # Vehicle information
    vehicle_present: bool = False
    vehicle_type: Optional[VehicleType] = None
    vehicle_description: Optional[str] = None
    license_plate: Optional[str] = None
    
    # Media evidence
    media_files: List[MediaFile] = Field(default_factory=list)
    
    # Additional details
    additional_notes: Optional[str] = None
    is_ongoing: bool = False
    
    # Safety flag for urgent situations
    is_urgent: bool = False

class ICEReportCreate(BaseModel):
    location_address: str
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    incident_date: str
    incident_time: str
    activity_type: ActivityType
    num_agents: int
    agent_description: Optional[str] = None
    vehicle_present: bool = False
    vehicle_type: Optional[VehicleType] = None
    vehicle_description: Optional[str] = None
    license_plate: Optional[str] = None
    additional_notes: Optional[str] = None
    is_ongoing: bool = False
    is_urgent: bool = False

class ReportStats(BaseModel):
    total_reports: int
    reports_today: int
    most_common_activity: str
    recent_reports: List[ICEReport]

# Emergency Alert Models
class EmergencyContact(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    phone: Optional[str] = None
    email: Optional[str] = None
    relationship: str

class EmergencyLocation(BaseModel):
    latitude: float
    longitude: float
    accuracy: Optional[float] = None
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class EmergencyAlert(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    session_id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    alert_type: str = "ice_detention_alert"
    
    # Location data
    current_location: Optional[EmergencyLocation] = None
    location_history: List[EmergencyLocation] = Field(default_factory=list)
    
    # Contact information
    emergency_contacts: List[EmergencyContact]
    
    # Alert details
    message: str = "EMERGENCY: This person may have been detained by ICE. Please check on them immediately."
    status: str = "active"  # active, ended, expired
    
    # Session management
    expires_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc).replace(hour=datetime.now().hour + 1))
    auto_end_minutes: int = 60  # Default 1 hour
    
    # Privacy settings
    is_public: bool = True  # Whether alert appears on tracker page

class EmergencyAlertCreate(BaseModel):
    emergency_contacts: List[EmergencyContact]
    current_location: Optional[EmergencyLocation] = None
    message: Optional[str] = None
    auto_end_minutes: int = 60
    is_public: bool = True

class EmergencyAlertUpdate(BaseModel):
    current_location: Optional[EmergencyLocation] = None
    status: Optional[str] = None

class EmergencyStats(BaseModel):
    active_alerts: int
    total_alerts_today: int
    expired_alerts_today: int

# Geocoding service
geolocator = Nominatim(user_agent="ice-enforcement-tracker")

async def geocode_address(address: str) -> tuple:
    """Convert address to latitude and longitude"""
    try:
        # Run geocoding in thread pool to avoid blocking
        loop = asyncio.get_event_loop()
        location = await loop.run_in_executor(None, geolocator.geocode, address)
        
        if location:
            return location.latitude, location.longitude
        return None, None
    except Exception as e:
        logging.warning(f"Geocoding failed for address '{address}': {e}")
        return None, None

# File upload utilities
ALLOWED_IMAGE_TYPES = {"image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"}
ALLOWED_VIDEO_TYPES = {"video/mp4", "video/webm", "video/mov", "video/avi", "video/quicktime"}
MAX_FILE_SIZE = 50 * 1024 * 1024  # 50MB limit

async def save_uploaded_file(file: UploadFile) -> Optional[MediaFile]:
    """Save uploaded file with privacy protections"""
    try:
        # Validate file type
        mime_type = file.content_type
        if mime_type not in ALLOWED_IMAGE_TYPES and mime_type not in ALLOWED_VIDEO_TYPES:
            raise HTTPException(status_code=400, detail=f"Unsupported file type: {mime_type}")
        
        # Check file size
        file.file.seek(0, 2)  # Seek to end
        file_size = file.file.tell()
        file.file.seek(0)  # Reset to beginning
        
        if file_size > MAX_FILE_SIZE:
            raise HTTPException(status_code=400, detail="File too large. Maximum size is 50MB")
        
        # Read file content
        file_content = file.file.read()
        
        # Remove EXIF data from images for privacy
        if mime_type in ALLOWED_IMAGE_TYPES:
            file_content = PrivacyProtector.remove_exif_data(file_content)
        
        # Generate unique filename
        file_extension = mimetypes.guess_extension(mime_type) or '.bin'
        unique_filename = f"{uuid.uuid4()}{file_extension}"
        file_path = UPLOADS_DIR / unique_filename
        
        # Save cleaned file
        with open(file_path, "wb") as buffer:
            buffer.write(file_content)
        
        # Determine file type
        file_type = "image" if mime_type in ALLOWED_IMAGE_TYPES else "video"
        
        return MediaFile(
            filename=unique_filename,
            original_filename="anonymous_file" + file_extension,  # Don't store real filename
            file_type=file_type,
            mime_type=mime_type,
            file_size=len(file_content)
        )
        
    except Exception as e:
        logging.error(f"Error saving uploaded file: {e}")
        return None

# Helper functions
def prepare_for_mongo(data):
    """Convert datetime objects to ISO strings for MongoDB storage"""
    if isinstance(data.get('timestamp'), datetime):
        data['timestamp'] = data['timestamp'].isoformat()
    return data

def parse_from_mongo(item):
    """Parse datetime strings back from MongoDB"""
    if isinstance(item.get('timestamp'), str):
        item['timestamp'] = datetime.fromisoformat(item['timestamp'].replace('Z', '+00:00'))
    return item

# API Routes
@api_router.get("/")
async def root():
    return {"message": "ICE Enforcement Tracker API - Protecting Communities"}

@api_router.post("/reports", response_model=ICEReport)
async def create_report(report: ICEReportCreate):
    """Submit an anonymous ICE enforcement report"""
    try:
        report_dict = report.dict()
        
        # Auto-geocode address if coordinates not provided
        if report_dict.get('latitude') is None or report_dict.get('longitude') is None:
            lat, lng = await geocode_address(report_dict['location_address'])
            if lat and lng:
                report_dict['latitude'] = lat
                report_dict['longitude'] = lng
        
        report_obj = ICEReport(**report_dict)
        
        # Prepare for MongoDB storage
        mongo_data = prepare_for_mongo(report_obj.dict())
        
        result = await db.ice_reports.insert_one(mongo_data)
        
        if result.inserted_id:
            return report_obj
        else:
            raise HTTPException(status_code=500, detail="Failed to create report")
            
    except Exception as e:
        logging.error(f"Error creating report: {e}")
        raise HTTPException(status_code=500, detail="Failed to create report")

@api_router.post("/reports-with-media", response_model=ICEReport)
async def create_report_with_media(
    request: Request,
    location_address: str = Form(...),
    incident_date: str = Form(...),
    incident_time: str = Form(...),
    activity_type: ActivityType = Form(...),
    num_agents: int = Form(...),
    agent_description: Optional[str] = Form(None),
    vehicle_present: bool = Form(False),
    vehicle_type: Optional[VehicleType] = Form(None),
    vehicle_description: Optional[str] = Form(None),
    license_plate: Optional[str] = Form(None),
    additional_notes: Optional[str] = Form(None),
    is_ongoing: bool = Form(False),
    is_urgent: bool = Form(False),
    latitude: Optional[float] = Form(None),
    longitude: Optional[float] = Form(None),
    media_files: List[UploadFile] = File(default=[])
):
    """Submit an anonymous ICE enforcement report with media files"""
    try:
        # Privacy protection: Generate anonymous request hash for rate limiting
        client_ip = request.client.host if request.client else "unknown"
        anonymized_ip = PrivacyProtector.anonymize_ip_address(client_ip)
        user_agent = request.headers.get("user-agent", "")
        
        # Create rate limiting hash without storing identifying info
        rate_limit_hash = hashlib.sha256(f"{anonymized_ip}_{user_agent[:20]}".encode()).hexdigest()[:16]
        
        # Check rate limits (10 reports per hour per anonymized signature)
        if not rate_limiter.is_allowed(rate_limit_hash, limit=10, window=3600):
            raise HTTPException(status_code=429, detail="Rate limit exceeded. Please wait before submitting another report.")
        
        # Anonymize text fields
        agent_description = PrivacyProtector.anonymize_text_data(agent_description or "")
        additional_notes = PrivacyProtector.anonymize_text_data(additional_notes or "")
        vehicle_description = PrivacyProtector.anonymize_text_data(vehicle_description or "")
        
        # Apply location privacy
        location_data = PrivacyProtector.sanitize_location(location_address, latitude, longitude)
        # Process uploaded files
        processed_media = []
        for file in media_files:
            if file.filename:  # Only process files that were actually uploaded
                media_file = await save_uploaded_file(file)
                if media_file:
                    processed_media.append(media_file)
        
        # Create report data with privacy protections
        report_data = {
            "location_address": location_data["sanitized_address"],
            "incident_date": incident_date,
            "incident_time": incident_time,
            "activity_type": activity_type,
            "num_agents": num_agents,
            "agent_description": agent_description,
            "vehicle_present": vehicle_present,
            "vehicle_type": vehicle_type,
            "vehicle_description": vehicle_description,
            "license_plate": license_plate,
            "additional_notes": additional_notes,
            "is_ongoing": is_ongoing,
            "is_urgent": is_urgent,
            "latitude": location_data["latitude"],
            "longitude": location_data["longitude"],
            "media_files": processed_media
        }
        
        # Auto-geocode address if coordinates not provided
        if not latitude or not longitude:
            lat, lng = await geocode_address(location_address)
            if lat and lng:
                report_data['latitude'] = lat
                report_data['longitude'] = lng
        
        report_obj = ICEReport(**report_data)
        
        # Prepare for MongoDB storage
        mongo_data = prepare_for_mongo(report_obj.dict())
        
        result = await db.ice_reports.insert_one(mongo_data)
        
        if result.inserted_id:
            return report_obj
        else:
            raise HTTPException(status_code=500, detail="Failed to create report")
            
    except Exception as e:
        logging.error(f"Error creating report with media: {e}")
        raise HTTPException(status_code=500, detail="Failed to create report with media")

@api_router.get("/media/{filename}")
async def get_media_file(filename: str):
    """Serve uploaded media files"""
    file_path = UPLOADS_DIR / filename
    if not file_path.exists():
        raise HTTPException(status_code=404, detail="Media file not found")
    
    return FileResponse(file_path)

@api_router.get("/reports", response_model=List[ICEReport])
async def get_reports(limit: int = 100, skip: int = 0):
    """Get all ICE enforcement reports"""
    try:
        reports = await db.ice_reports.find().skip(skip).limit(limit).sort("timestamp", -1).to_list(limit)
        
        parsed_reports = []
        for report in reports:
            parsed_report = parse_from_mongo(report)
            parsed_reports.append(ICEReport(**parsed_report))
            
        return parsed_reports
        
    except Exception as e:
        logging.error(f"Error fetching reports: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch reports")

@api_router.get("/reports/urgent", response_model=List[ICEReport])
async def get_urgent_reports():
    """Get urgent/ongoing ICE enforcement reports"""
    try:
        reports = await db.ice_reports.find({
            "$or": [
                {"is_urgent": True},
                {"is_ongoing": True}
            ]
        }).sort("timestamp", -1).to_list(50)
        
        parsed_reports = []
        for report in reports:
            parsed_report = parse_from_mongo(report)
            parsed_reports.append(ICEReport(**parsed_report))
            
        return parsed_reports
        
    except Exception as e:
        logging.error(f"Error fetching urgent reports: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch urgent reports")

@api_router.get("/reports/stats", response_model=ReportStats)
async def get_report_stats():
    """Get statistics about ICE enforcement reports"""
    try:
        # Total reports
        total_reports = await db.ice_reports.count_documents({})
        
        # Reports today
        today_start = datetime.now(timezone.utc).replace(hour=0, minute=0, second=0, microsecond=0)
        reports_today = await db.ice_reports.count_documents({
            "timestamp": {"$gte": today_start.isoformat()}
        })
        
        # Most common activity type
        pipeline = [
            {"$group": {"_id": "$activity_type", "count": {"$sum": 1}}},
            {"$sort": {"count": -1}},
            {"$limit": 1}
        ]
        most_common = await db.ice_reports.aggregate(pipeline).to_list(1)
        most_common_activity = most_common[0]["_id"] if most_common else "N/A"
        
        # Recent reports
        recent_reports_data = await db.ice_reports.find().sort("timestamp", -1).limit(5).to_list(5)
        recent_reports = []
        for report in recent_reports_data:
            parsed_report = parse_from_mongo(report)
            recent_reports.append(ICEReport(**parsed_report))
        
        return ReportStats(
            total_reports=total_reports,
            reports_today=reports_today,
            most_common_activity=most_common_activity,
            recent_reports=recent_reports
        )
        
    except Exception as e:
        logging.error(f"Error fetching stats: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch statistics")

@api_router.delete("/reports/{report_id}")
async def delete_report(report_id: str):
    """Delete a report (for moderation purposes)"""
    try:
        result = await db.ice_reports.delete_one({"id": report_id})
        
        if result.deleted_count == 1:
            return {"message": "Report deleted successfully"}
        else:
            raise HTTPException(status_code=404, detail="Report not found")
            
    except Exception as e:
        logging.error(f"Error deleting report: {e}")
        raise HTTPException(status_code=500, detail="Failed to delete report")

# Emergency Alert API Endpoints

@api_router.post("/emergency/alerts", response_model=EmergencyAlert)
async def create_emergency_alert(alert_create: EmergencyAlertCreate):
    """Activate an emergency alert with location sharing"""
    try:
        # Create expiration timestamp based on auto_end_minutes
        expires_at = datetime.now(timezone.utc) + timedelta(minutes=alert_create.auto_end_minutes)
        
        # Create emergency alert object
        alert = EmergencyAlert(
            emergency_contacts=alert_create.emergency_contacts,
            current_location=alert_create.current_location,
            message=alert_create.message or "EMERGENCY: This person may have been detained by ICE. Please check on them immediately.",
            expires_at=expires_at,
            auto_end_minutes=alert_create.auto_end_minutes,
            is_public=alert_create.is_public
        )
        
        # Add initial location to history if provided
        if alert_create.current_location:
            alert.location_history = [alert_create.current_location]
        
        # Prepare for MongoDB storage
        mongo_data = prepare_for_mongo(alert.dict())
        
        # Convert datetime fields to ISO format for MongoDB
        if isinstance(mongo_data.get('expires_at'), datetime):
            mongo_data['expires_at'] = mongo_data['expires_at'].isoformat()
        
        # Convert location timestamps
        if mongo_data.get('current_location') and mongo_data['current_location'].get('timestamp'):
            if isinstance(mongo_data['current_location']['timestamp'], datetime):
                mongo_data['current_location']['timestamp'] = mongo_data['current_location']['timestamp'].isoformat()
        
        for location in mongo_data.get('location_history', []):
            if location.get('timestamp') and isinstance(location['timestamp'], datetime):
                location['timestamp'] = location['timestamp'].isoformat()
        
        result = await db.emergency_alerts.insert_one(mongo_data)
        
        if result.inserted_id:
            logging.info(f"Emergency alert created: {alert.session_id}")
            
            # Send real SMS notifications to emergency contacts
            try:
                notification_results = await notification_service.send_emergency_notifications(
                    alert.emergency_contacts,
                    alert.message,
                    alert.current_location.dict() if alert.current_location else None
                )
                
                logging.info(f"Emergency notifications sent: {notification_results['sms_sent']} SMS successful, {notification_results['sms_failed']} failed")
                
                # Store notification results in the alert for tracking
                await db.emergency_alerts.update_one(
                    {"session_id": alert.session_id},
                    {"$set": {"notification_results": notification_results}}
                )
                
            except Exception as notification_error:
                logging.error(f"Failed to send emergency notifications: {notification_error}")
                # Don't fail the alert creation if notifications fail
            
            return alert
        else:
            raise HTTPException(status_code=500, detail="Failed to create emergency alert")
            
    except Exception as e:
        logging.error(f"Error creating emergency alert: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to create emergency alert: {str(e)}")

@api_router.get("/emergency/alerts", response_model=List[EmergencyAlert])
async def get_active_emergency_alerts():
    """Get all active emergency alerts"""
    try:
        current_time = datetime.now(timezone.utc).isoformat()
        
        # Find active alerts that haven't expired
        alerts = await db.emergency_alerts.find({
            "status": "active",
            "expires_at": {"$gt": current_time},
            "is_public": True
        }).sort("timestamp", -1).to_list(100)
        
        parsed_alerts = []
        for alert in alerts:
            # Parse datetime fields
            if alert.get('timestamp'):
                alert['timestamp'] = datetime.fromisoformat(alert['timestamp'].replace('Z', '+00:00'))
            if alert.get('expires_at'):
                alert['expires_at'] = datetime.fromisoformat(alert['expires_at'].replace('Z', '+00:00'))
            
            # Parse location timestamps
            if alert.get('current_location') and alert['current_location'].get('timestamp'):
                alert['current_location']['timestamp'] = datetime.fromisoformat(
                    alert['current_location']['timestamp'].replace('Z', '+00:00')
                )
            
            for location in alert.get('location_history', []):
                if location.get('timestamp'):
                    location['timestamp'] = datetime.fromisoformat(location['timestamp'].replace('Z', '+00:00'))
            
            parsed_alerts.append(EmergencyAlert(**alert))
        
        return parsed_alerts
        
    except Exception as e:
        logging.error(f"Error fetching active emergency alerts: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch emergency alerts")

@api_router.get("/emergency/alerts/{session_id}", response_model=EmergencyAlert)
async def get_emergency_alert(session_id: str):
    """Get a specific emergency alert by session ID"""
    try:
        alert = await db.emergency_alerts.find_one({"session_id": session_id})
        
        if not alert:
            raise HTTPException(status_code=404, detail="Emergency alert not found")
        
        # Parse datetime fields
        if alert.get('timestamp'):
            alert['timestamp'] = datetime.fromisoformat(alert['timestamp'].replace('Z', '+00:00'))
        if alert.get('expires_at'):
            alert['expires_at'] = datetime.fromisoformat(alert['expires_at'].replace('Z', '+00:00'))
        
        # Parse location timestamps
        if alert.get('current_location') and alert['current_location'].get('timestamp'):
            alert['current_location']['timestamp'] = datetime.fromisoformat(
                alert['current_location']['timestamp'].replace('Z', '+00:00')
            )
        
        for location in alert.get('location_history', []):
            if location.get('timestamp'):
                location['timestamp'] = datetime.fromisoformat(location['timestamp'].replace('Z', '+00:00'))
        
        return EmergencyAlert(**alert)
        
    except HTTPException:
        raise
    except Exception as e:
        logging.error(f"Error fetching emergency alert: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch emergency alert")

@api_router.put("/emergency/alerts/{session_id}", response_model=EmergencyAlert)
async def update_emergency_alert(session_id: str, alert_update: EmergencyAlertUpdate):
    """Update an emergency alert (location update or status change)"""
    try:
        # Find existing alert
        existing_alert = await db.emergency_alerts.find_one({"session_id": session_id})
        
        if not existing_alert:
            raise HTTPException(status_code=404, detail="Emergency alert not found")
        
        # Check if alert has expired
        current_time = datetime.now(timezone.utc)
        expires_at = datetime.fromisoformat(existing_alert['expires_at'].replace('Z', '+00:00'))
        
        if current_time > expires_at and alert_update.status != "ended":
            # Auto-expire the alert
            await db.emergency_alerts.update_one(
                {"session_id": session_id},
                {"$set": {"status": "expired"}}
            )
            raise HTTPException(status_code=400, detail="Emergency alert has expired")
        
        # Prepare update data
        update_data = {}
        
        if alert_update.current_location:
            # Update current location
            location_dict = alert_update.current_location.dict()
            if isinstance(location_dict.get('timestamp'), datetime):
                location_dict['timestamp'] = location_dict['timestamp'].isoformat()
            
            update_data["current_location"] = location_dict
            
            # Add to location history
            update_data["$push"] = {"location_history": location_dict}
        
        if alert_update.status:
            update_data["status"] = alert_update.status
        
        # Perform update
        result = await db.emergency_alerts.update_one(
            {"session_id": session_id},
            {"$set": update_data} if "$push" not in update_data else {"$set": {k: v for k, v in update_data.items() if k != "$push"}, "$push": update_data["$push"]}
        )
        
        if result.modified_count == 0:
            raise HTTPException(status_code=404, detail="Emergency alert not found or no changes made")
        
        # Return updated alert
        updated_alert = await get_emergency_alert(session_id)
        return updated_alert
        
    except HTTPException:
        raise
    except Exception as e:
        logging.error(f"Error updating emergency alert: {e}")
        raise HTTPException(status_code=500, detail="Failed to update emergency alert")

@api_router.delete("/emergency/alerts/{session_id}")
async def end_emergency_alert(session_id: str):
    """End an emergency alert"""
    try:
        result = await db.emergency_alerts.update_one(
            {"session_id": session_id},
            {"$set": {"status": "ended"}}
        )
        
        if result.modified_count == 1:
            logging.info(f"Emergency alert ended: {session_id}")
            return {"message": "Emergency alert ended successfully", "session_id": session_id}
        else:
            raise HTTPException(status_code=404, detail="Emergency alert not found")
            
    except HTTPException:
        raise
    except Exception as e:
        logging.error(f"Error ending emergency alert: {e}")
        raise HTTPException(status_code=500, detail="Failed to end emergency alert")

@api_router.get("/emergency/stats", response_model=EmergencyStats)
async def get_emergency_stats():
    """Get emergency alert statistics"""
    try:
        current_time = datetime.now(timezone.utc).isoformat()
        today_start = datetime.now(timezone.utc).replace(hour=0, minute=0, second=0, microsecond=0).isoformat()
        
        # Active alerts
        active_alerts = await db.emergency_alerts.count_documents({
            "status": "active",
            "expires_at": {"$gt": current_time}
        })
        
        # Total alerts today
        total_alerts_today = await db.emergency_alerts.count_documents({
            "timestamp": {"$gte": today_start}
        })
        
        # Expired alerts today
        expired_alerts_today = await db.emergency_alerts.count_documents({
            "timestamp": {"$gte": today_start},
            "$or": [
                {"status": "expired"},
                {"status": "ended"}
            ]
        })
        
        return EmergencyStats(
            active_alerts=active_alerts,
            total_alerts_today=total_alerts_today,
            expired_alerts_today=expired_alerts_today
        )
        
    except Exception as e:
        logging.error(f"Error fetching emergency stats: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch emergency statistics")

@api_router.get("/emergency/notification-status")
async def get_notification_status():
    """Check the status of notification services"""
    try:
        sms_enabled = notification_service.is_sms_enabled()
        
        email_enabled = notification_service.is_email_enabled()
        
        return {
            "sms_enabled": sms_enabled,
            "sms_service": "Twilio" if sms_enabled else "Not configured",
            "email_enabled": email_enabled,
            "email_service": "SendGrid" if email_enabled else "Not configured"
        }
        
    except Exception as e:
        logging.error(f"Error checking notification status: {e}")
        raise HTTPException(status_code=500, detail="Failed to check notification status")

# Include the router in the main app
app.include_router(api_router)

# Privacy-focused CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_credentials=False,  # Disable credentials for anonymity
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["GET", "POST"],  # Only allow necessary methods
    allow_headers=["content-type"],  # Minimal headers
)

# Privacy headers middleware
@app.middleware("http")
async def add_privacy_headers(request, call_next):
    response = await call_next(request)
    
    # Add privacy-focused headers
    privacy_headers = PrivacyProtector.get_privacy_headers()
    for header, value in privacy_headers.items():
        response.headers[header] = value
    
    return response

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
