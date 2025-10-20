# WellnessPal - Combined Finch + BitePal App

## 🎯 Overview
WellnessPal is a comprehensive wellness application that combines the best features of Finch (mental health & self-care) and BitePal (AI-powered nutrition tracking) into one unified experience with a gamified pet companion system.

## ✨ Features

### 🧘 Self-Care Mode (Inspired by Finch)
- **Mood Tracking**: Log your daily moods with emoji-based selections
- **Mood Journal**: Add detailed notes about your feelings and experiences
- **Energy Level Tracking**: Track your energy levels throughout the day
- **Habit Tracker**: Create and complete daily self-care habits
- **Mood History**: View your mood patterns over time

### 🍎 Nutrition Mode (Inspired by BitePal)
- **AI Photo Analysis**: Upload food photos and get automatic nutrition analysis using OpenAI Vision API
- **Manual Food Logging**: Enter meals manually with detailed nutrition information
- **Calorie & Macro Tracking**: Track calories, protein, carbs, and fats
- **Daily Nutrition Stats**: View your daily nutrition summary
- **Meal History**: Review your past meals
- **Intermittent Fasting Tracker**: Track fasting sessions with customizable target hours

### 🐾 Pet Companion System
- **Multiple Pet Options**: Choose from 6 adorable pets (Bird, Raccoon, Cat, Dog, Rabbit, Fox)
- **Pet Growth**: Your pet levels up as you complete activities in both modes
- **Energy Points**: Earn points for logging moods, completing habits, and tracking meals
- **Visual Progression**: Watch your pet grow with an animated energy bar

### 🎮 Gamification
- **Points System**: Earn 10-20 points for various activities
- **Level Progression**: Pet levels up every 100 energy points
- **Dual Progress**: Activities in both self-care and nutrition modes contribute to pet growth
- **Streak Tracking**: Track your consistency (coming soon)

## 🛠️ Tech Stack

### Backend
- **FastAPI**: Modern Python web framework
- **MongoDB**: NoSQL database for flexible data storage
- **Motor**: Async MongoDB driver
- **JWT Authentication**: Secure user authentication
- **OpenAI Vision API**: AI-powered food image recognition
- **Emergent LLM Key**: Universal API key for OpenAI integration

### Frontend
- **React**: Modern UI library
- **Tailwind CSS**: Utility-first CSS framework
- **Axios**: HTTP client for API calls
- **Local Storage**: Token persistence

## 🚀 Getting Started

### Prerequisites
- Python 3.11+
- Node.js 18+
- MongoDB
- Emergent LLM Key (for AI features)

### Installation

1. **Backend Setup**
```bash
cd /app/backend
pip install -r requirements.txt
```

2. **Frontend Setup**
```bash
cd /app/frontend
yarn install
```

3. **Environment Variables**
- Backend `.env`:
  - `MONGO_URL`: MongoDB connection string
  - `EMERGENT_LLM_KEY`: Universal LLM API key
  
- Frontend `.env`:
  - `REACT_APP_BACKEND_URL`: Backend API URL

### Running the App

**Using Supervisor (Recommended):**
```bash
sudo supervisorctl restart all
```

**Manual Start:**
```bash
# Backend
cd /app/backend
python server.py

# Frontend (new terminal)
cd /app/frontend
yarn start
```

### Access
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8001
- **API Documentation**: http://localhost:8001/docs

## 📱 How to Use

### 1. Create an Account
- Click "Get Started" on the landing page
- Choose your favorite pet companion
- Sign up with username, email, and password

### 2. Self-Care Mode
- **Log Your Mood**: Select an emoji that represents your current mood
- **Add Notes**: Write about your day or feelings
- **Set Energy Level**: Slide to indicate your energy (1-10)
- **Create Habits**: Add daily habits like "Morning meditation" or "Evening walk"
- **Complete Habits**: Mark habits as complete to earn points

### 3. Nutrition Mode
- **Photo Upload**: Take/upload a food photo for AI analysis
- **Manual Entry**: Enter meal details manually if preferred
- **Track Macros**: View calories, protein, carbs, and fats
- **Start Fasting**: Begin an intermittent fasting session
- **End Fasting**: Complete your fast to earn bonus points

### 4. Watch Your Pet Grow!
- Earn points from all activities
- Pet levels up every 100 points
- Energy bar fills as you gain points
- Switch between modes anytime

## 🗂️ Project Structure

```
/app/
├── backend/
│   ├── server.py           # FastAPI application
│   ├── requirements.txt    # Python dependencies
│   └── .env               # Backend environment variables
├── frontend/
│   ├── src/
│   │   ├── App.js         # Main React component
│   │   ├── App.css        # Component styles
│   │   ├── index.js       # React entry point
│   │   └── index.css      # Global styles
│   ├── public/
│   │   └── index.html     # HTML template
│   ├── package.json       # Node dependencies
│   ├── tailwind.config.js # Tailwind configuration
│   ├── postcss.config.js  # PostCSS configuration
│   └── .env              # Frontend environment variables
└── PROJECT_README.md      # This file
```

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/register` - Create new account
- `POST /api/auth/login` - Login to account
- `GET /api/user/profile` - Get user profile

### Mood Tracking
- `POST /api/mood/log` - Log a mood entry
- `GET /api/mood/history` - Get mood history

### Habit Tracking
- `POST /api/habits/create` - Create a habit
- `GET /api/habits/list` - List all habits
- `POST /api/habits/{habit_id}/complete` - Mark habit as complete

### Meal Tracking
- `POST /api/meals/log` - Log a meal
- `POST /api/meals/analyze-photo` - Analyze food photo with AI
- `GET /api/meals/history` - Get meal history
- `GET /api/meals/stats` - Get daily nutrition stats

### Fasting Tracker
- `POST /api/fasting/start` - Start fasting session
- `POST /api/fasting/{fasting_id}/end` - End fasting session
- `GET /api/fasting/current` - Get current fasting session

## 🎨 Design Features

- **Gradient Background**: Beautiful purple gradient backdrop
- **Smooth Animations**: Floating pet animation
- **Responsive Design**: Works on all screen sizes
- **Modern UI**: Clean, rounded cards with backdrop blur
- **Intuitive Icons**: Emoji-based visual language
- **Mode Switching**: Seamless toggle between self-care and nutrition modes

## 🔐 Security

- **JWT Authentication**: Secure token-based auth
- **Password Hashing**: bcrypt password encryption
- **CORS Protection**: Configured CORS middleware
- **Token Expiry**: 7-day token validity

## 🌟 Key Differentiators

1. **Dual-Mode Design**: Unique combination of mental health + nutrition tracking
2. **Universal Pet System**: Single pet grows from activities in both modes
3. **AI-Powered**: OpenAI Vision for intelligent food recognition
4. **User Choice**: Multiple pet options for personalization
5. **Gamification**: Points and levels motivate consistent use
6. **Modern Stack**: FastAPI + React for fast, responsive experience

## 📊 Database Schema

### Users Collection
```javascript
{
  user_id: UUID,
  username: String,
  email: String,
  password: Hashed String,
  selected_pet: String,
  pet_level: Integer,
  pet_energy: Integer,
  total_points: Integer,
  streak_days: Integer,
  created_at: DateTime
}
```

### Moods Collection
```javascript
{
  mood_id: UUID,
  user_id: UUID,
  mood: String,
  notes: String,
  energy_level: Integer,
  timestamp: DateTime
}
```

### Meals Collection
```javascript
{
  meal_id: UUID,
  user_id: UUID,
  meal_name: String,
  calories: Integer,
  protein: Float,
  carbs: Float,
  fats: Float,
  meal_type: String,
  notes: String,
  timestamp: DateTime
}
```

## 🚧 Future Enhancements

- [ ] Weekly/monthly analytics
- [ ] Achievement badges system
- [ ] Social features (friends, sharing)
- [ ] Custom pet accessories
- [ ] Breathing exercises with timer
- [ ] Sleep tracking integration
- [ ] Water intake tracker
- [ ] Custom meal templates
- [ ] Nutrition goals setting
- [ ] Push notifications
- [ ] Dark mode
- [ ] Multi-language support

## 🤝 Credits

This app combines features inspired by:
- **Finch**: Self-care and mental wellness tracking
- **BitePal**: AI-powered calorie and nutrition tracking

Built with ❤️ using Emergent platform and OpenAI technology.

## 📄 License

See LICENSE file for details.

## 🐛 Bug Reports

If you encounter any issues, please check:
1. Backend logs: `/var/log/supervisor/backend.*.log`
2. Frontend logs: `/var/log/supervisor/frontend.*.log`
3. MongoDB connection status
4. Emergent LLM Key validity

## 💡 Tips for Best Experience

1. **Upload Clear Photos**: For best AI analysis, take well-lit photos of your meals
2. **Be Consistent**: Log activities daily to see your pet grow faster
3. **Explore Both Modes**: Use both self-care and nutrition tracking for holistic wellness
4. **Customize Habits**: Create habits that align with your personal goals
5. **Track Progress**: Review your mood and meal history regularly

---

**WellnessPal** - Your AI-powered companion for complete wellness 🐾✨
