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
import { AuthProvider, useAuth } from '../contexts/AuthContext';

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

function MainApp() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('login');
  const [screenParams, setScreenParams] = useState<any>({});
  const { user, isAuthenticated, isLoading, logout } = useAuth();
  const [userName, setUserName] = useState('');

  useEffect(() => {
    if (user) setUserName(user.full_name || 'Traveler');
  }, [user]);

  useEffect(() => {
    if (isAuthenticated) setCurrentScreen('home');
    else if (currentScreen !== 'register') setCurrentScreen('login');
  }, [isAuthenticated]);

  const handleLogin = () => {
    setCurrentScreen('home');
  };

  const handleLogout = async () => {
    await logout();
    setCurrentScreen('login');
  };

  const navigateTo = (screen: Screen, params?: any) => {
    setCurrentScreen(screen);
    if (params) setScreenParams(params);
  };

  const authScreens = ['login', 'register'];
  const showNavigation = isAuthenticated && !authScreens.includes(currentScreen);

  if (isLoading) {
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
          variants={{
            initial: { opacity: 0, y: 20 },
            animate: { opacity: 1, y: 0 },
            exit: { opacity: 0, y: -20 }
          }}
          transition={{ duration: 0.4, ease: 'easeInOut' as const }}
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
      {isAuthenticated && <AIChatAssistant />}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}
