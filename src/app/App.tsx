import { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { LoginScreen } from './components/temple/LoginScreen';
import { RegisterScreen } from './components/temple/RegisterScreen';
import { HomePage } from './components/temple/HomePage';
import { CreateTripPage } from './components/temple/CreateTripPage';
import { ItineraryPage } from './components/temple/ItineraryPage';
import { UserTripsPage } from './components/temple/UserTripsPage';
import { ProfilePage } from './components/temple/ProfilePage';
import { SearchPage } from './components/temple/SearchPage';
import { CalendarPage } from './components/temple/CalendarPage';
import { CommunityPage } from './components/temple/CommunityPage';
import { AdminDashboard } from './components/temple/AdminDashboard';
import { Navigation } from './components/temple/Navigation';
import { AIChatAssistant } from './components/ai/AIChatAssistant';

type Screen =
  | 'login'
  | 'register'
  | 'home'
  | 'create-trip'
  | 'itinerary'
  | 'my-trips'
  | 'profile'
  | 'search'
  | 'calendar'
  | 'community'
  | 'admin';

const pageVariants = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -20 }
};

const pageTransition = {
  duration: 0.4,
  ease: 'easeInOut' as const
};

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('login');
  const [screenParams, setScreenParams] = useState<any>({});
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userName, setUserName] = useState('');
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  // Check for existing auth on mount
  useEffect(() => {
    const checkAuth = () => {
      const token = localStorage.getItem('accessToken');
      const userStr = localStorage.getItem('user');

      if (token && userStr) {
        try {
          const user = JSON.parse(userStr);
          setUserName(user.full_name || 'Traveler');
          setIsLoggedIn(true);
          setCurrentScreen('home');
        } catch {
          // Invalid user data
          localStorage.clear();
        }
      }
      setIsCheckingAuth(false);
    };

    checkAuth();
  }, []);

  const handleLogin = () => {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        setUserName(user.full_name || 'Traveler');
      } catch {
        setUserName('Traveler');
      }
    }
    setIsLoggedIn(true);
    setCurrentScreen('home');
  };

  const handleLogout = () => {
    // Clear all auth data
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
    setIsLoggedIn(false);
    setCurrentScreen('login');
  };

  const navigateTo = (screen: Screen, params?: any) => {
    setCurrentScreen(screen);
    if (params) {
      setScreenParams(params);
    }
  };

  const authScreens = ['login', 'register'];
  const showNavigation = isLoggedIn && !authScreens.includes(currentScreen);

  // Show loading while checking auth
  if (isCheckingAuth) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'var(--ivory)'
      }}>
        <div style={{
          width: '40px',
          height: '40px',
          borderRadius: '50%',
          border: '3px solid var(--border)',
          borderTopColor: 'var(--accent)',
          animation: 'spin 1s linear infinite'
        }} />
      </div>
    );
  }

  return (
    <div className="app-container" style={{
      minHeight: '100vh',
      background: 'var(--ivory)',
      position: 'relative'
    }}>
      {showNavigation && (
        <Navigation
          currentScreen={currentScreen}
          onNavigate={navigateTo}
          userName={userName}
          onLogout={handleLogout}
        />
      )}

      <AnimatePresence mode="wait">
        <motion.div
          key={currentScreen}
          initial="initial"
          animate="animate"
          exit="exit"
          variants={pageVariants}
          transition={pageTransition}
          style={{ minHeight: '100vh' }}
        >
          {currentScreen === 'login' && (
            <LoginScreen
              onLogin={handleLogin}
              onSwitchToRegister={() => navigateTo('register')}
            />
          )}

          {currentScreen === 'register' && (
            <RegisterScreen
              onRegister={handleLogin}
              onSwitchToLogin={() => navigateTo('login')}
            />
          )}

          {currentScreen === 'home' && (
            <HomePage
              onNavigate={navigateTo}
              userName={userName}
            />
          )}

          {currentScreen === 'create-trip' && (
            <CreateTripPage
              onNavigate={navigateTo}
            />
          )}

          {currentScreen === 'itinerary' && (
            <ItineraryPage
              onNavigate={navigateTo}
              tripId={screenParams.tripId}
            />
          )}

          {currentScreen === 'my-trips' && (
            <UserTripsPage
              onNavigate={navigateTo}
            />
          )}

          {currentScreen === 'profile' && (
            <ProfilePage
              userName={userName}
              onNavigate={navigateTo}
            />
          )}

          {currentScreen === 'search' && (
            <SearchPage
              onNavigate={navigateTo}
            />
          )}

          {currentScreen === 'calendar' && (
            <CalendarPage
              onNavigate={navigateTo}
            />
          )}

          {currentScreen === 'community' && (
            <CommunityPage
              onNavigate={navigateTo}
            />
          )}

          {currentScreen === 'admin' && (
            <AdminDashboard
              onNavigate={navigateTo}
            />
          )}
        </motion.div>
      </AnimatePresence>

      {/* AI Chat Assistant - only show when logged in */}
      {isLoggedIn && <AIChatAssistant />}
    </div>
  );
}
