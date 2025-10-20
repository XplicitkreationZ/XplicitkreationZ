import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

const API_URL = process.env.REACT_APP_BACKEND_URL || '';

console.log('WellnessPal App Started - Backend URL:', API_URL || '[Using relative paths]');

// Pet options
const PET_OPTIONS = [
  { id: 'bird', name: 'Bird', emoji: '🐦', color: 'bg-blue-500' },
  { id: 'raccoon', name: 'Raccoon', emoji: '🦝', color: 'bg-gray-600' },
  { id: 'cat', name: 'Cat', emoji: '🐱', color: 'bg-orange-400' },
  { id: 'dog', name: 'Dog', emoji: '🐶', color: 'bg-yellow-600' },
  { id: 'rabbit', name: 'Rabbit', emoji: '🐰', color: 'bg-pink-400' },
  { id: 'fox', name: 'Fox', emoji: '🦊', color: 'bg-red-500' },
];

// Mood options
const MOOD_OPTIONS = [
  { emoji: '😊', label: 'Happy', value: 'happy' },
  { emoji: '😌', label: 'Calm', value: 'calm' },
  { emoji: '😔', label: 'Sad', value: 'sad' },
  { emoji: '😰', label: 'Anxious', value: 'anxious' },
  { emoji: '😴', label: 'Tired', value: 'tired' },
  { emoji: '😤', label: 'Frustrated', value: 'frustrated' },
];

function App() {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [mode, setMode] = useState('selfcare'); // 'selfcare' or 'nutrition'
  const [showAuth, setShowAuth] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [loading, setLoading] = useState(false);

  // Auth form states
  const [authForm, setAuthForm] = useState({
    username: '',
    email: '',
    password: '',
    selected_pet: 'bird'
  });

  // Mood tracking states
  const [selectedMood, setSelectedMood] = useState(null);
  const [moodNotes, setMoodNotes] = useState('');
  const [energyLevel, setEnergyLevel] = useState(5);
  const [moodHistory, setMoodHistory] = useState([]);

  // Habit tracking states
  const [habitTitle, setHabitTitle] = useState('');
  const [habitCategory, setHabitCategory] = useState('exercise');
  const [habits, setHabits] = useState([]);

  // Meal tracking states
  const [mealType, setMealType] = useState('breakfast');
  const [mealName, setMealName] = useState('');
  const [manualCalories, setManualCalories] = useState('');
  const [manualProtein, setManualProtein] = useState('');
  const [manualCarbs, setManualCarbs] = useState('');
  const [manualFats, setManualFats] = useState('');
  const [mealHistory, setMealHistory] = useState([]);
  const [mealStats, setMealStats] = useState(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState(null);

  // Fasting states
  const [fastingActive, setFastingActive] = useState(false);
  const [fastingHours, setFastingHours] = useState(16);
  const [currentFasting, setCurrentFasting] = useState(null);

  useEffect(() => {
    if (token) {
      loadUserProfile();
    }
  }, [token]);

  useEffect(() => {
    if (user) {
      if (mode === 'selfcare') {
        loadMoodHistory();
        loadHabits();
      } else {
        loadMealHistory();
        loadMealStats();
        checkCurrentFasting();
      }
    }
  }, [user, mode]);

  const axiosConfig = {
    headers: { Authorization: `Bearer ${token}` }
  };

  const loadUserProfile = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/user/profile`, axiosConfig);
      setUser(res.data);
    } catch (error) {
      console.error('Error loading profile:', error);
      if (error.response?.status === 401) {
        logout();
      }
    }
  };

  const handleAuth = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const endpoint = authMode === 'login' ? '/api/auth/login' : '/api/auth/register';
      const payload = authMode === 'login' 
        ? { email: authForm.email, password: authForm.password }
        : authForm;
      
      console.log('Attempting authentication...', { endpoint, payload: { ...payload, password: '[hidden]' } });
      
      const res = await axios.post(`${API_URL}${endpoint}`, payload);
      
      console.log('Authentication successful!', { user: res.data.user });
      
      setToken(res.data.token);
      localStorage.setItem('token', res.data.token);
      setUser(res.data.user);
      setShowAuth(false);
      setAuthForm({ username: '', email: '', password: '', selected_pet: 'bird' });
    } catch (error) {
      console.error('Authentication error:', error);
      const errorMessage = error.response?.data?.detail || error.message || 'Authentication failed. Please check your connection and try again.';
      alert(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('token');
  };

  // Mood tracking functions
  const logMood = async () => {
    if (!selectedMood) {
      alert('Please select a mood');
      return;
    }
    try {
      await axios.post(`${API_URL}/api/mood/log`, {
        mood: selectedMood,
        notes: moodNotes,
        energy_level: energyLevel
      }, axiosConfig);
      
      alert('Mood logged! Your pet earned energy 🎉');
      setSelectedMood(null);
      setMoodNotes('');
      setEnergyLevel(5);
      loadUserProfile();
      loadMoodHistory();
    } catch (error) {
      alert('Error logging mood');
    }
  };

  const loadMoodHistory = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/mood/history`, axiosConfig);
      setMoodHistory(res.data.moods);
    } catch (error) {
      console.error('Error loading mood history:', error);
    }
  };

  // Habit tracking functions
  const createHabit = async () => {
    if (!habitTitle) {
      alert('Please enter a habit title');
      return;
    }
    try {
      await axios.post(`${API_URL}/api/habits/create`, {
        title: habitTitle,
        category: habitCategory
      }, axiosConfig);
      
      setHabitTitle('');
      loadHabits();
    } catch (error) {
      alert('Error creating habit');
    }
  };

  const loadHabits = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/habits/list`, axiosConfig);
      setHabits(res.data.habits);
    } catch (error) {
      console.error('Error loading habits:', error);
    }
  };

  const completeHabit = async (habitId) => {
    try {
      await axios.post(`${API_URL}/api/habits/${habitId}/complete`, {}, axiosConfig);
      alert('Habit completed! Your pet earned energy 🎉');
      loadUserProfile();
      loadHabits();
    } catch (error) {
      alert('Error completing habit');
    }
  };

  // Meal tracking functions
  const logManualMeal = async () => {
    if (!mealName) {
      alert('Please enter meal name');
      return;
    }
    try {
      await axios.post(`${API_URL}/api/meals/log`, {
        meal_name: mealName,
        meal_type: mealType,
        calories: parseInt(manualCalories) || 0,
        protein: parseFloat(manualProtein) || 0,
        carbs: parseFloat(manualCarbs) || 0,
        fats: parseFloat(manualFats) || 0
      }, axiosConfig);
      
      alert('Meal logged! Your pet earned energy 🎉');
      setMealName('');
      setManualCalories('');
      setManualProtein('');
      setManualCarbs('');
      setManualFats('');
      setAiAnalysis(null);
      loadUserProfile();
      loadMealHistory();
      loadMealStats();
    } catch (error) {
      alert('Error logging meal');
    }
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploadingPhoto(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await axios.post(`${API_URL}/api/meals/analyze-photo`, formData, {
        headers: {
          ...axiosConfig.headers,
          'Content-Type': 'multipart/form-data'
        }
      });
      
      setAiAnalysis(res.data);
      setMealName(res.data.food_items);
      setManualCalories(res.data.calories.toString());
      setManualProtein(res.data.protein.toString());
      setManualCarbs(res.data.carbs.toString());
      setManualFats(res.data.fats.toString());
    } catch (error) {
      alert('Error analyzing photo. Please try manual entry.');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const loadMealHistory = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/meals/history`, axiosConfig);
      setMealHistory(res.data.meals);
    } catch (error) {
      console.error('Error loading meal history:', error);
    }
  };

  const loadMealStats = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/meals/stats`, axiosConfig);
      setMealStats(res.data.today);
    } catch (error) {
      console.error('Error loading meal stats:', error);
    }
  };

  // Fasting functions
  const startFasting = async () => {
    try {
      await axios.post(`${API_URL}/api/fasting/start`, {
        start_time: new Date().toISOString(),
        target_hours: fastingHours
      }, axiosConfig);
      
      setFastingActive(true);
      checkCurrentFasting();
    } catch (error) {
      alert('Error starting fasting session');
    }
  };

  const endFasting = async () => {
    if (!currentFasting) return;
    try {
      await axios.post(`${API_URL}/api/fasting/${currentFasting.fasting_id}/end`, {}, axiosConfig);
      alert('Fasting completed! Your pet earned energy 🎉');
      setFastingActive(false);
      setCurrentFasting(null);
      loadUserProfile();
    } catch (error) {
      alert('Error ending fasting session');
    }
  };

  const checkCurrentFasting = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/fasting/current`, axiosConfig);
      if (res.data.fasting) {
        setCurrentFasting(res.data.fasting);
        setFastingActive(true);
      } else {
        setFastingActive(false);
        setCurrentFasting(null);
      }
    } catch (error) {
      console.error('Error checking fasting:', error);
    }
  };

  const getFastingElapsed = () => {
    if (!currentFasting) return '0h 0m';
    const start = new Date(currentFasting.start_time);
    const now = new Date();
    const diff = now - start;
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${minutes}m`;
  };

  // Landing page
  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="max-w-4xl w-full">
          <div className="text-center mb-8">
            <h1 className="text-6xl font-bold text-white mb-4" data-testid="app-title">WellnessPal</h1>
            <p className="text-xl text-white/90 mb-8" data-testid="app-subtitle">
              Your AI-powered companion for mental wellness & nutrition
            </p>
            <div className="flex gap-4 justify-center text-5xl mb-8 pet-animation">
              {PET_OPTIONS.map(pet => (
                <span key={pet.id}>{pet.emoji}</span>
              ))}
            </div>
            <button
              onClick={() => setShowAuth(true)}
              className="bg-white text-purple-600 px-8 py-4 rounded-full font-bold text-lg hover:bg-purple-50 transition shadow-lg"
              data-testid="get-started-btn"
            >
              Get Started 🚀
            </button>
          </div>

          {showAuth && (
            <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-md mx-auto" data-testid="auth-modal">
              <h2 className="text-3xl font-bold text-gray-800 mb-6" data-testid="auth-title">
                {authMode === 'login' ? 'Welcome Back!' : 'Create Account'}
              </h2>
              
              <form onSubmit={handleAuth} className="space-y-4">
                {authMode === 'register' && (
                  <>
                    <input
                      type="text"
                      placeholder="Username"
                      value={authForm.username}
                      onChange={(e) => setAuthForm({...authForm, username: e.target.value})}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                      required
                      data-testid="username-input"
                    />
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Choose Your Pet
                      </label>
                      <div className="grid grid-cols-3 gap-2">
                        {PET_OPTIONS.map(pet => (
                          <button
                            key={pet.id}
                            type="button"
                            onClick={() => setAuthForm({...authForm, selected_pet: pet.id})}
                            className={`p-3 rounded-lg border-2 transition ${
                              authForm.selected_pet === pet.id
                                ? 'border-purple-500 bg-purple-50'
                                : 'border-gray-200 hover:border-purple-300'
                            }`}
                            data-testid={`pet-option-${pet.id}`}
                          >
                            <div className="text-3xl">{pet.emoji}</div>
                            <div className="text-xs font-medium text-gray-600">{pet.name}</div>
                          </button>
                        ))}
                      </div>
                    </div>
                  </>
                )}
                
                <input
                  type="email"
                  placeholder="Email"
                  value={authForm.email}
                  onChange={(e) => setAuthForm({...authForm, email: e.target.value})}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  required
                  data-testid="email-input"
                />
                
                <input
                  type="password"
                  placeholder="Password"
                  value={authForm.password}
                  onChange={(e) => setAuthForm({...authForm, password: e.target.value})}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  required
                  data-testid="password-input"
                />
                
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-purple-500 to-indigo-600 text-white py-3 rounded-lg font-bold hover:from-purple-600 hover:to-indigo-700 transition disabled:opacity-50"
                  data-testid="auth-submit-btn"
                >
                  {loading ? 'Loading...' : authMode === 'login' ? 'Login' : 'Sign Up'}
                </button>
              </form>
              
              <div className="text-center mt-4">
                <button
                  onClick={() => setAuthMode(authMode === 'login' ? 'register' : 'login')}
                  className="text-purple-600 hover:underline"
                  data-testid="toggle-auth-mode-btn"
                >
                  {authMode === 'login' ? "Don't have an account? Sign up" : 'Already have an account? Login'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Main app
  const selectedPet = PET_OPTIONS.find(p => p.id === user?.selected_pet) || PET_OPTIONS[0];
  
  return (
    <div className="min-h-screen p-4" data-testid="main-app">
      {/* Header */}
      <header className="max-w-6xl mx-auto mb-8">
        <div className="bg-white/95 backdrop-blur rounded-3xl shadow-lg p-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-800" data-testid="user-greeting">
                Hi, {user?.username}! 👋
              </h1>
              <p className="text-gray-600">Level {user?.pet_level} • {user?.total_points} points</p>
            </div>
            <button
              onClick={logout}
              className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition"
              data-testid="logout-btn"
            >
              Logout
            </button>
          </div>

          {/* Pet Display */}
          <div className="mt-6 text-center">
            <div className="text-8xl pet-animation mb-2" data-testid="pet-display">
              {selectedPet.emoji}
            </div>
            <div className="text-lg font-semibold text-gray-700">
              {selectedPet.name} • Energy: {user?.pet_energy}
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3 mt-2">
              <div
                className={`${selectedPet.color} h-3 rounded-full transition-all`}
                style={{ width: `${Math.min((user?.pet_energy % 100), 100)}%` }}
                data-testid="pet-energy-bar"
              ></div>
            </div>
          </div>

          {/* Mode Switcher */}
          <div className="mt-6 flex gap-2">
            <button
              onClick={() => setMode('selfcare')}
              className={`flex-1 py-3 rounded-xl font-bold transition ${
                mode === 'selfcare'
                  ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white'
                  : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
              }`}
              data-testid="selfcare-mode-btn"
            >
              🧘 Self-Care Mode
            </button>
            <button
              onClick={() => setMode('nutrition')}
              className={`flex-1 py-3 rounded-xl font-bold transition ${
                mode === 'nutrition'
                  ? 'bg-gradient-to-r from-green-500 to-teal-600 text-white'
                  : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
              }`}
              data-testid="nutrition-mode-btn"
            >
              🍎 Nutrition Mode
            </button>
          </div>
        </div>
      </header>

      {/* Self-Care Mode */}
      {mode === 'selfcare' && (
        <div className="max-w-6xl mx-auto space-y-6" data-testid="selfcare-section">
          {/* Mood Logger */}
          <div className="bg-white/95 backdrop-blur rounded-3xl shadow-lg p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">How are you feeling? 💭</h2>
            
            <div className="grid grid-cols-3 md:grid-cols-6 gap-3 mb-4">
              {MOOD_OPTIONS.map(mood => (
                <button
                  key={mood.value}
                  onClick={() => setSelectedMood(mood.value)}
                  className={`p-4 rounded-xl border-2 transition ${
                    selectedMood === mood.value
                      ? 'border-purple-500 bg-purple-50'
                      : 'border-gray-200 hover:border-purple-300'
                  }`}
                  data-testid={`mood-${mood.value}`}
                >
                  <div className="text-4xl mb-1">{mood.emoji}</div>
                  <div className="text-sm font-medium text-gray-600">{mood.label}</div>
                </button>
              ))}
            </div>

            <textarea
              placeholder="Add notes about your day..."
              value={moodNotes}
              onChange={(e) => setMoodNotes(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg mb-4 focus:outline-none focus:ring-2 focus:ring-purple-500"
              rows="3"
              data-testid="mood-notes-input"
            />

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Energy Level: {energyLevel}/10
              </label>
              <input
                type="range"
                min="1"
                max="10"
                value={energyLevel}
                onChange={(e) => setEnergyLevel(parseInt(e.target.value))}
                className="w-full"
                data-testid="energy-level-slider"
              />
            </div>

            <button
              onClick={logMood}
              className="w-full bg-gradient-to-r from-purple-500 to-indigo-600 text-white py-3 rounded-lg font-bold hover:from-purple-600 hover:to-indigo-700 transition"
              data-testid="log-mood-btn"
            >
              Log Mood
            </button>
          </div>

          {/* Habit Tracker */}
          <div className="bg-white/95 backdrop-blur rounded-3xl shadow-lg p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Daily Habits ✨</h2>
            
            <div className="flex gap-2 mb-4">
              <input
                type="text"
                placeholder="New habit..."
                value={habitTitle}
                onChange={(e) => setHabitTitle(e.target.value)}
                className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                data-testid="habit-title-input"
              />
              <select
                value={habitCategory}
                onChange={(e) => setHabitCategory(e.target.value)}
                className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                data-testid="habit-category-select"
              >
                <option value="exercise">Exercise</option>
                <option value="meditation">Meditation</option>
                <option value="reading">Reading</option>
                <option value="hydration">Hydration</option>
                <option value="sleep">Sleep</option>
              </select>
              <button
                onClick={createHabit}
                className="px-6 py-3 bg-purple-500 text-white rounded-lg font-bold hover:bg-purple-600 transition"
                data-testid="add-habit-btn"
              >
                Add
              </button>
            </div>

            <div className="space-y-2">
              {habits.length === 0 ? (
                <p className="text-gray-500 text-center py-4">No habits yet. Create one above!</p>
              ) : (
                habits.map(habit => (
                  <div
                    key={habit.habit_id}
                    className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
                    data-testid={`habit-${habit.habit_id}`}
                  >
                    <div>
                      <div className="font-medium text-gray-800">{habit.title}</div>
                      <div className="text-sm text-gray-500">{habit.category}</div>
                    </div>
                    {!habit.completed && (
                      <button
                        onClick={() => completeHabit(habit.habit_id)}
                        className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition"
                        data-testid={`complete-habit-${habit.habit_id}`}
                      >
                        Complete ✓
                      </button>
                    )}
                    {habit.completed && (
                      <span className="text-green-600 font-bold">Completed ✓</span>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Mood History */}
          {moodHistory.length > 0 && (
            <div className="bg-white/95 backdrop-blur rounded-3xl shadow-lg p-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-4">Mood History 📊</h2>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {moodHistory.slice(0, 10).map(mood => (
                  <div key={mood.mood_id} className="p-3 bg-gray-50 rounded-lg" data-testid={`mood-history-${mood.mood_id}`}>
                    <div className="flex items-center justify-between">
                      <span className="font-medium capitalize">{mood.mood}</span>
                      <span className="text-sm text-gray-500">
                        {new Date(mood.timestamp).toLocaleDateString()}
                      </span>
                    </div>
                    {mood.notes && <p className="text-sm text-gray-600 mt-1">{mood.notes}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Nutrition Mode */}
      {mode === 'nutrition' && (
        <div className="max-w-6xl mx-auto space-y-6" data-testid="nutrition-section">
          {/* Daily Stats */}
          {mealStats && (
            <div className="bg-white/95 backdrop-blur rounded-3xl shadow-lg p-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-4">Today's Nutrition 📈</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center p-4 bg-orange-50 rounded-xl" data-testid="calories-stat">
                  <div className="text-3xl font-bold text-orange-600">{mealStats.calories}</div>
                  <div className="text-sm text-gray-600">Calories</div>
                </div>
                <div className="text-center p-4 bg-blue-50 rounded-xl" data-testid="protein-stat">
                  <div className="text-3xl font-bold text-blue-600">{mealStats.protein}g</div>
                  <div className="text-sm text-gray-600">Protein</div>
                </div>
                <div className="text-center p-4 bg-green-50 rounded-xl" data-testid="carbs-stat">
                  <div className="text-3xl font-bold text-green-600">{mealStats.carbs}g</div>
                  <div className="text-sm text-gray-600">Carbs</div>
                </div>
                <div className="text-center p-4 bg-yellow-50 rounded-xl" data-testid="fats-stat">
                  <div className="text-3xl font-bold text-yellow-600">{mealStats.fats}g</div>
                  <div className="text-sm text-gray-600">Fats</div>
                </div>
              </div>
            </div>
          )}

          {/* Meal Logger */}
          <div className="bg-white/95 backdrop-blur rounded-3xl shadow-lg p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Log Your Meal 🍽️</h2>

            {/* AI Photo Upload */}
            <div className="mb-6 p-4 bg-gradient-to-r from-purple-50 to-blue-50 rounded-xl border-2 border-dashed border-purple-300">
              <h3 className="font-bold text-gray-800 mb-2">📸 AI Photo Analysis</h3>
              <p className="text-sm text-gray-600 mb-3">
                Take a photo of your meal and let AI analyze the nutrition!
              </p>
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                disabled={uploadingPhoto}
                className="w-full"
                data-testid="photo-upload-input"
              />
              {uploadingPhoto && <p className="text-purple-600 mt-2">Analyzing photo...</p>}
              {aiAnalysis && (
                <div className="mt-3 p-3 bg-white rounded-lg">
                  <p className="text-sm font-medium text-green-600 mb-1">✓ Analysis complete!</p>
                  <p className="text-sm text-gray-600"><strong>Tip:</strong> {aiAnalysis.tip}</p>
                </div>
              )}
            </div>

            {/* Manual Entry */}
            <div className="space-y-4">
              <select
                value={mealType}
                onChange={(e) => setMealType(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                data-testid="meal-type-select"
              >
                <option value="breakfast">Breakfast</option>
                <option value="lunch">Lunch</option>
                <option value="dinner">Dinner</option>
                <option value="snack">Snack</option>
              </select>

              <input
                type="text"
                placeholder="Meal name (e.g., Chicken salad)"
                value={mealName}
                onChange={(e) => setMealName(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                data-testid="meal-name-input"
              />

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <input
                  type="number"
                  placeholder="Calories"
                  value={manualCalories}
                  onChange={(e) => setManualCalories(e.target.value)}
                  className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                  data-testid="calories-input"
                />
                <input
                  type="number"
                  placeholder="Protein (g)"
                  value={manualProtein}
                  onChange={(e) => setManualProtein(e.target.value)}
                  className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                  data-testid="protein-input"
                />
                <input
                  type="number"
                  placeholder="Carbs (g)"
                  value={manualCarbs}
                  onChange={(e) => setManualCarbs(e.target.value)}
                  className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                  data-testid="carbs-input"
                />
                <input
                  type="number"
                  placeholder="Fats (g)"
                  value={manualFats}
                  onChange={(e) => setManualFats(e.target.value)}
                  className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                  data-testid="fats-input"
                />
              </div>

              <button
                onClick={logManualMeal}
                className="w-full bg-gradient-to-r from-green-500 to-teal-600 text-white py-3 rounded-lg font-bold hover:from-green-600 hover:to-teal-700 transition"
                data-testid="log-meal-btn"
              >
                Log Meal
              </button>
            </div>
          </div>

          {/* Fasting Tracker */}
          <div className="bg-white/95 backdrop-blur rounded-3xl shadow-lg p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Intermittent Fasting ⏰</h2>
            
            {!fastingActive ? (
              <div>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Target Hours: {fastingHours}h
                  </label>
                  <input
                    type="range"
                    min="12"
                    max="24"
                    value={fastingHours}
                    onChange={(e) => setFastingHours(parseInt(e.target.value))}
                    className="w-full"
                    data-testid="fasting-hours-slider"
                  />
                </div>
                <button
                  onClick={startFasting}
                  className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 text-white py-3 rounded-lg font-bold hover:from-blue-600 hover:to-indigo-700 transition"
                  data-testid="start-fasting-btn"
                >
                  Start Fasting
                </button>
              </div>
            ) : (
              <div className="text-center">
                <div className="text-5xl font-bold text-blue-600 mb-2" data-testid="fasting-timer">
                  {getFastingElapsed()}
                </div>
                <p className="text-gray-600 mb-4">
                  Target: {currentFasting?.target_hours}h
                </p>
                <button
                  onClick={endFasting}
                  className="w-full bg-gradient-to-r from-red-500 to-pink-600 text-white py-3 rounded-lg font-bold hover:from-red-600 hover:to-pink-700 transition"
                  data-testid="end-fasting-btn"
                >
                  End Fasting
                </button>
              </div>
            )}
          </div>

          {/* Meal History */}
          {mealHistory.length > 0 && (
            <div className="bg-white/95 backdrop-blur rounded-3xl shadow-lg p-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-4">Meal History 🍴</h2>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {mealHistory.slice(0, 10).map(meal => (
                  <div key={meal.meal_id} className="p-3 bg-gray-50 rounded-lg" data-testid={`meal-history-${meal.meal_id}`}>
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-medium text-gray-800">{meal.meal_name}</div>
                        <div className="text-sm text-gray-500 capitalize">{meal.meal_type}</div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-orange-600">{meal.calories} cal</div>
                        <div className="text-xs text-gray-500">
                          P:{meal.protein}g C:{meal.carbs}g F:{meal.fats}g
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default App;
