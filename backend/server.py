from fastapi import FastAPI, HTTPException, UploadFile, File, Depends, Header
from fastapi.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime, timedelta
import os
from dotenv import load_dotenv
import bcrypt
import jwt
import uuid
import base64
from emergentintegrations.llm.chat import LlmChat, UserMessage, ImageContent
import asyncio

load_dotenv()

app = FastAPI()

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# MongoDB setup
MONGO_URL = os.environ.get("MONGO_URL", "mongodb://localhost:27017/wellnesspal")
client = AsyncIOMotorClient(MONGO_URL)
db = client.wellnesspal

# Collections
users_collection = db.users
moods_collection = db.moods
meals_collection = db.meals
habits_collection = db.habits
fasting_collection = db.fasting

# JWT Secret
JWT_SECRET = os.environ.get("JWT_SECRET", "your-secret-key-change-in-production")
EMERGENT_LLM_KEY = os.environ.get("EMERGENT_LLM_KEY", "")

# Models
class UserRegister(BaseModel):
    username: str
    email: str
    password: str
    selected_pet: str

class UserLogin(BaseModel):
    email: str
    password: str

class MoodEntry(BaseModel):
    mood: str
    notes: Optional[str] = ""
    energy_level: int

class HabitTask(BaseModel):
    title: str
    completed: bool = False
    category: str

class MealEntry(BaseModel):
    meal_name: str
    calories: Optional[int] = None
    protein: Optional[float] = None
    carbs: Optional[float] = None
    fats: Optional[float] = None
    meal_type: str
    notes: Optional[str] = ""

class FastingSession(BaseModel):
    start_time: datetime
    end_time: Optional[datetime] = None
    target_hours: int

# Helper functions
def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode('utf-8'), hashed.encode('utf-8'))

def create_token(user_id: str) -> str:
    payload = {
        "user_id": user_id,
        "exp": datetime.utcnow() + timedelta(days=7)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm="HS256")

async def get_current_user(authorization: str = Header(None)):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    token = authorization.split(" ")[1]
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=["HS256"])
        user_id = payload.get("user_id")
        user = await users_collection.find_one({"user_id": user_id})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

# Routes
@app.get("/api/health")
async def health():
    return {"status": "healthy"}

@app.post("/api/auth/register")
async def register(user_data: UserRegister):
    # Check if user exists
    existing_user = await users_collection.find_one({"email": user_data.email})
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    user_id = str(uuid.uuid4())
    hashed_pw = hash_password(user_data.password)
    
    user_doc = {
        "user_id": user_id,
        "username": user_data.username,
        "email": user_data.email,
        "password": hashed_pw,
        "selected_pet": user_data.selected_pet,
        "pet_level": 1,
        "pet_energy": 0,
        "total_points": 0,
        "streak_days": 0,
        "created_at": datetime.utcnow()
    }
    
    await users_collection.insert_one(user_doc)
    token = create_token(user_id)
    
    return {
        "token": token,
        "user": {
            "user_id": user_id,
            "username": user_data.username,
            "email": user_data.email,
            "selected_pet": user_data.selected_pet,
            "pet_level": 1,
            "pet_energy": 0
        }
    }

@app.post("/api/auth/login")
async def login(credentials: UserLogin):
    user = await users_collection.find_one({"email": credentials.email})
    if not user or not verify_password(credentials.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    token = create_token(user["user_id"])
    
    return {
        "token": token,
        "user": {
            "user_id": user["user_id"],
            "username": user["username"],
            "email": user["email"],
            "selected_pet": user["selected_pet"],
            "pet_level": user.get("pet_level", 1),
            "pet_energy": user.get("pet_energy", 0),
            "total_points": user.get("total_points", 0),
            "streak_days": user.get("streak_days", 0)
        }
    }

@app.get("/api/user/profile")
async def get_profile(user=Depends(get_current_user)):
    return {
        "user_id": user["user_id"],
        "username": user["username"],
        "email": user["email"],
        "selected_pet": user["selected_pet"],
        "pet_level": user.get("pet_level", 1),
        "pet_energy": user.get("pet_energy", 0),
        "total_points": user.get("total_points", 0),
        "streak_days": user.get("streak_days", 0)
    }

# Mood tracking endpoints
@app.post("/api/mood/log")
async def log_mood(mood_data: MoodEntry, user=Depends(get_current_user)):
    mood_doc = {
        "mood_id": str(uuid.uuid4()),
        "user_id": user["user_id"],
        "mood": mood_data.mood,
        "notes": mood_data.notes,
        "energy_level": mood_data.energy_level,
        "timestamp": datetime.utcnow()
    }
    
    await moods_collection.insert_one(mood_doc)
    
    # Update pet energy
    points = 10
    await users_collection.update_one(
        {"user_id": user["user_id"]},
        {
            "$inc": {"pet_energy": points, "total_points": points},
            "$set": {"pet_level": user.get("pet_energy", 0) // 100 + 1}
        }
    )
    
    return {"success": True, "points_earned": points}

@app.get("/api/mood/history")
async def get_mood_history(user=Depends(get_current_user)):
    moods = await moods_collection.find(
        {"user_id": user["user_id"]}
    ).sort("timestamp", -1).limit(30).to_list(30)
    
    for mood in moods:
        mood["_id"] = str(mood["_id"])
    
    return {"moods": moods}

# Habit tracking endpoints
@app.post("/api/habits/create")
async def create_habit(habit: HabitTask, user=Depends(get_current_user)):
    habit_doc = {
        "habit_id": str(uuid.uuid4()),
        "user_id": user["user_id"],
        "title": habit.title,
        "category": habit.category,
        "completed": False,
        "created_at": datetime.utcnow()
    }
    
    await habits_collection.insert_one(habit_doc)
    return {"success": True, "habit_id": habit_doc["habit_id"]}

@app.get("/api/habits/list")
async def list_habits(user=Depends(get_current_user)):
    habits = await habits_collection.find(
        {"user_id": user["user_id"]}
    ).sort("created_at", -1).to_list(50)
    
    for habit in habits:
        habit["_id"] = str(habit["_id"])
    
    return {"habits": habits}

@app.post("/api/habits/{habit_id}/complete")
async def complete_habit(habit_id: str, user=Depends(get_current_user)):
    result = await habits_collection.update_one(
        {"habit_id": habit_id, "user_id": user["user_id"]},
        {"$set": {"completed": True}}
    )
    
    if result.modified_count > 0:
        # Award points
        points = 15
        await users_collection.update_one(
            {"user_id": user["user_id"]},
            {
                "$inc": {"pet_energy": points, "total_points": points},
                "$set": {"pet_level": (user.get("pet_energy", 0) + points) // 100 + 1}
            }
        )
        return {"success": True, "points_earned": points}
    
    raise HTTPException(status_code=404, detail="Habit not found")

# Meal tracking endpoints
@app.post("/api/meals/log")
async def log_meal(meal: MealEntry, user=Depends(get_current_user)):
    meal_doc = {
        "meal_id": str(uuid.uuid4()),
        "user_id": user["user_id"],
        "meal_name": meal.meal_name,
        "calories": meal.calories,
        "protein": meal.protein,
        "carbs": meal.carbs,
        "fats": meal.fats,
        "meal_type": meal.meal_type,
        "notes": meal.notes,
        "timestamp": datetime.utcnow()
    }
    
    await meals_collection.insert_one(meal_doc)
    
    # Award points
    points = 10
    await users_collection.update_one(
        {"user_id": user["user_id"]},
        {
            "$inc": {"pet_energy": points, "total_points": points},
            "$set": {"pet_level": (user.get("pet_energy", 0) + points) // 100 + 1}
        }
    )
    
    return {"success": True, "points_earned": points, "meal_id": meal_doc["meal_id"]}

@app.post("/api/meals/analyze-photo")
async def analyze_food_photo(file: UploadFile = File(...), user=Depends(get_current_user)):
    try:
        # Read image file
        image_bytes = await file.read()
        image_base64 = base64.b64encode(image_bytes).decode('utf-8')
        
        # Create LLM chat instance for food analysis
        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=f"food-analysis-{user['user_id']}-{uuid.uuid4()}",
            system_message="You are a nutrition expert. Analyze food images and provide detailed nutritional estimates."
        ).with_model("openai", "gpt-4o")
        
        # Create image content
        image_content = ImageContent(image_base64=image_base64)
        
        # Analyze the image
        prompt = """Analyze this food image and provide:
1. Food items identified
2. Estimated total calories
3. Estimated macros (protein, carbs, fats in grams)
4. Brief nutrition tip

Respond in this exact format:
FOOD: [list items]
CALORIES: [number only]
PROTEIN: [number only]
CARBS: [number only]
FATS: [number only]
TIP: [one sentence tip]"""
        
        user_message = UserMessage(
            text=prompt,
            file_contents=[image_content]
        )
        
        response = await chat.send_message(user_message)
        
        # Parse response
        lines = response.strip().split('\n')
        result = {
            "food_items": "",
            "calories": 0,
            "protein": 0,
            "carbs": 0,
            "fats": 0,
            "tip": ""
        }
        
        for line in lines:
            if line.startswith("FOOD:"):
                result["food_items"] = line.replace("FOOD:", "").strip()
            elif line.startswith("CALORIES:"):
                try:
                    result["calories"] = int(line.replace("CALORIES:", "").strip())
                except:
                    result["calories"] = 0
            elif line.startswith("PROTEIN:"):
                try:
                    result["protein"] = float(line.replace("PROTEIN:", "").strip())
                except:
                    result["protein"] = 0
            elif line.startswith("CARBS:"):
                try:
                    result["carbs"] = float(line.replace("CARBS:", "").strip())
                except:
                    result["carbs"] = 0
            elif line.startswith("FATS:"):
                try:
                    result["fats"] = float(line.replace("FATS:", "").strip())
                except:
                    result["fats"] = 0
            elif line.startswith("TIP:"):
                result["tip"] = line.replace("TIP:", "").strip()
        
        return result
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error analyzing image: {str(e)}")

@app.get("/api/meals/history")
async def get_meal_history(user=Depends(get_current_user)):
    meals = await meals_collection.find(
        {"user_id": user["user_id"]}
    ).sort("timestamp", -1).limit(30).to_list(30)
    
    for meal in meals:
        meal["_id"] = str(meal["_id"])
    
    return {"meals": meals}

@app.get("/api/meals/stats")
async def get_meal_stats(user=Depends(get_current_user)):
    today = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)
    
    meals_today = await meals_collection.find({
        "user_id": user["user_id"],
        "timestamp": {"$gte": today}
    }).to_list(100)
    
    total_calories = sum(meal.get("calories", 0) for meal in meals_today)
    total_protein = sum(meal.get("protein", 0) for meal in meals_today)
    total_carbs = sum(meal.get("carbs", 0) for meal in meals_today)
    total_fats = sum(meal.get("fats", 0) for meal in meals_today)
    
    return {
        "today": {
            "calories": total_calories,
            "protein": total_protein,
            "carbs": total_carbs,
            "fats": total_fats,
            "meal_count": len(meals_today)
        }
    }

# Fasting tracker endpoints
@app.post("/api/fasting/start")
async def start_fasting(session: FastingSession, user=Depends(get_current_user)):
    fasting_doc = {
        "fasting_id": str(uuid.uuid4()),
        "user_id": user["user_id"],
        "start_time": session.start_time,
        "target_hours": session.target_hours,
        "end_time": None,
        "completed": False
    }
    
    await fasting_collection.insert_one(fasting_doc)
    return {"success": True, "fasting_id": fasting_doc["fasting_id"]}

@app.post("/api/fasting/{fasting_id}/end")
async def end_fasting(fasting_id: str, user=Depends(get_current_user)):
    result = await fasting_collection.update_one(
        {"fasting_id": fasting_id, "user_id": user["user_id"]},
        {
            "$set": {
                "end_time": datetime.utcnow(),
                "completed": True
            }
        }
    )
    
    if result.modified_count > 0:
        # Award points
        points = 20
        await users_collection.update_one(
            {"user_id": user["user_id"]},
            {
                "$inc": {"pet_energy": points, "total_points": points},
                "$set": {"pet_level": (user.get("pet_energy", 0) + points) // 100 + 1}
            }
        )
        return {"success": True, "points_earned": points}
    
    raise HTTPException(status_code=404, detail="Fasting session not found")

@app.get("/api/fasting/current")
async def get_current_fasting(user=Depends(get_current_user)):
    current = await fasting_collection.find_one({
        "user_id": user["user_id"],
        "completed": False
    })
    
    if current:
        current["_id"] = str(current["_id"])
        return {"fasting": current}
    
    return {"fasting": None}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)