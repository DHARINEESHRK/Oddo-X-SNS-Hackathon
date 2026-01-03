import { useState, useEffect, useRef } from 'react';
import { TripCard } from './TripCard';
import { CreateTripDialog } from './CreateTripDialog';
import { BudgetDashboard } from './BudgetDashboard';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { 
  Plus, 
  Menu, 
  Bell, 
  Search, 
  Settings, 
  User, 
  LogOut,
  Home,
  Plane,
  DollarSign,
  Calendar,
  MapPin,
  TrendingUp
} from 'lucide-react';
import { Sheet, SheetContent, SheetTrigger } from './ui/sheet';
import { Avatar, AvatarFallback } from './ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';
import { motion, AnimatePresence, useScroll, useTransform } from 'motion/react';

interface Trip {
  id: string;
  name: string;
  coverImage?: string;
  startDate: string;
  endDate: string;
  destinations: string[];
  budget: number;
  spent: number;
  currency: string;
}

interface DashboardProps {
  userName?: string;
  onLogout?: () => void;
}

// CountUp component for animated numbers
function CountUp({ end, duration = 2000, decimals = 1 }: { end: number; duration?: number; decimals?: number }) {
  const [count, setCount] = useState(0);
  const countRef = useRef(0);
  const startTimeRef = useRef<number | null>(null);

  useEffect(() => {
    const animate = (currentTime: number) => {
      if (!startTimeRef.current) startTimeRef.current = currentTime;
      const elapsed = currentTime - startTimeRef.current;
      const progress = Math.min(elapsed / duration, 1);
      
      // Easing function for smooth animation
      const easeOutQuart = 1 - Math.pow(1 - progress, 4);
      countRef.current = end * easeOutQuart;
      setCount(countRef.current);

      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        setCount(end);
      }
    };

    requestAnimationFrame(animate);
  }, [end, duration]);

  return <>{count.toFixed(decimals)}</>;
}

export function Dashboard({ userName = 'Traveler', onLogout }: DashboardProps) {
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [trips, setTrips] = useState<Trip[]>([
    {
      id: '1',
      name: 'European Summer Adventure',
      startDate: '2026-06-15',
      endDate: '2026-06-28',
      destinations: ['Paris', 'Rome', 'Barcelona'],
      budget: 5000,
      spent: 3200,
      currency: '$',
    },
    {
      id: '2',
      name: 'Asian Explorer',
      startDate: '2026-08-01',
      endDate: '2026-08-15',
      destinations: ['Tokyo', 'Kyoto', 'Osaka'],
      budget: 4500,
      spent: 1200,
      currency: '$',
    },
    {
      id: '3',
      name: 'Caribbean Escape',
      startDate: '2026-12-20',
      endDate: '2026-12-27',
      destinations: ['Jamaica', 'Bahamas'],
      budget: 3000,
      spent: 500,
      currency: '$',
    },
  ]);
  const [selectedTrip, setSelectedTrip] = useState<Trip | null>(trips[0]);
  const [activeTab, setActiveTab] = useState('overview');
  const [isMounted, setIsMounted] = useState(false);
  const headerRef = useRef<HTMLDivElement>(null);
  const { scrollY } = useScroll();
  const headerOpacity = useTransform(scrollY, [0, 100], [1, 0.95]);
  const headerBlur = useTransform(scrollY, [0, 100], [0, 10]);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const handleCreateTrip = (newTrip: Trip) => {
    setTrips([newTrip, ...trips]);
  };

  const handleDeleteTrip = (id: string) => {
    setTrips(trips.filter(trip => trip.id !== id));
  };

  const stats = {
    totalTrips: trips.length,
    totalBudget: trips.reduce((sum, trip) => sum + trip.budget, 0),
    totalSpent: trips.reduce((sum, trip) => sum + trip.spent, 0),
    countries: new Set(trips.flatMap(trip => trip.destinations)).size,
  };

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const MobileNav = () => (
    <motion.div 
      initial={{ y: 100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: 0.3, duration: 0.5 }}
      className="lg:hidden fixed bottom-0 left-0 right-0 z-50"
    >
      <div className="glass-effect border-t border-white/20 backdrop-blur-xl">
        <div className="grid grid-cols-5 gap-1 p-2">
          {[
            { icon: Home, label: 'Home', active: true },
            { icon: Plane, label: 'Trips', active: false },
            { icon: Plus, label: 'Add', active: false, special: true },
            { icon: DollarSign, label: 'Budget', active: false },
            { icon: User, label: 'Profile', active: false },
          ].map((item, idx) => (
            <motion.button
              key={idx}
              onClick={item.special ? () => setCreateDialogOpen(true) : undefined}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              className={`flex flex-col items-center justify-center py-2 px-1 rounded-xl transition-all duration-300 ${
                item.active 
                  ? 'text-gt-primary' 
                  : item.special
                  ? 'bg-gradient-to-br from-gt-primary to-gt-secondary text-white -mt-6 shadow-lg pulse-glow'
                  : 'text-gt-text-secondary'
              }`}
            >
              <item.icon className={item.special ? 'w-6 h-6' : 'w-5 h-5'} />
              <span className="text-xs mt-1">{item.label}</span>
            </motion.button>
          ))}
        </div>
      </div>
    </motion.div>
  );

  const StatCard = ({ 
    icon: Icon, 
    label, 
    value, 
    format, 
    gradient, 
    delay 
  }: { 
    icon: any; 
    label: string; 
    value: number; 
    format?: (val: number) => string;
    gradient: string;
    delay: number;
  }) => {
    const needsFormatting = !!format;
    const displayValue = format ? format(value) : value.toString();
    
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={isMounted ? { opacity: 1, y: 0 } : {}}
        transition={{ delay, duration: 0.5 }}
        whileHover={{ y: -8, scale: 1.02 }}
        className="relative group"
      >
        <Card className="p-4 sm:p-6 overflow-hidden relative cursor-pointer transition-all duration-300 hover:shadow-xl border-0 shadow-lg gradient-border">
          <div className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-0 group-hover:opacity-10 transition-opacity duration-300`} />
          <div className="flex items-center gap-3 relative z-10">
            <motion.div 
              className={`p-2 sm:p-3 bg-gradient-to-br ${gradient} rounded-xl shadow-lg`}
              whileHover={{ rotate: [0, -10, 10, -10, 0], scale: 1.1 }}
              transition={{ duration: 0.5 }}
            >
              <Icon className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
            </motion.div>
            <div>
              <p className="text-xs sm:text-sm text-gt-text-secondary font-medium">{label}</p>
              <p className="text-xl sm:text-2xl font-bold text-gt-text-primary bg-gradient-to-r from-gt-primary to-gt-secondary bg-clip-text text-transparent">
                {needsFormatting ? (
                  <>
                    {displayValue.includes('$') ? '$' : ''}
                    {displayValue.includes('k') ? (
                      <>
                        <CountUp end={value / 1000} duration={1500} decimals={1} />
                        k
                      </>
                    ) : (
                      <CountUp end={value} duration={1500} decimals={0} />
                    )}
                  </>
                ) : (
                  <CountUp end={value} duration={1500} decimals={0} />
                )}
              </p>
            </div>
          </div>
        </Card>
      </motion.div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gt-background via-white to-gt-background/50 pb-20 lg:pb-0 relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <motion.div
          className="absolute top-0 -left-1/4 w-1/2 h-1/2 bg-gradient-to-br from-gt-primary/10 to-gt-secondary/10 rounded-full blur-3xl"
          animate={{
            x: [0, 100, 0],
            y: [0, 50, 0],
            scale: [1, 1.2, 1],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
        <motion.div
          className="absolute bottom-0 -right-1/4 w-1/2 h-1/2 bg-gradient-to-br from-gt-secondary/10 to-gt-accent/10 rounded-full blur-3xl"
          animate={{
            x: [0, -100, 0],
            y: [0, -50, 0],
            scale: [1, 1.2, 1],
          }}
          transition={{
            duration: 25,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      </div>

      {/* Enhanced Header with Glass Morphism */}
      <motion.header 
        ref={headerRef}
        style={{
          opacity: headerOpacity,
          backdropFilter: `blur(${headerBlur}px)`,
        }}
        className="glass-effect-light border-b border-white/20 sticky top-0 z-40 shadow-lg"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo and Mobile Menu */}
            <div className="flex items-center gap-4">
              <Sheet>
                <SheetTrigger asChild>
                  <motion.button 
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    className="lg:hidden p-2 hover:bg-gt-background rounded-lg transition-colors"
                  >
                    <Menu className="w-5 h-5" />
                  </motion.button>
                </SheetTrigger>
                <SheetContent side="left" className="w-64 glass-effect">
                  <div className="flex items-center gap-2 mb-8">
                    <motion.div 
                      className="w-8 h-8 bg-gradient-to-br from-gt-primary to-gt-secondary rounded-lg flex items-center justify-center shadow-lg"
                      whileHover={{ rotate: 360 }}
                      transition={{ duration: 0.6 }}
                    >
                      <Plane className="w-5 h-5 text-white" />
                    </motion.div>
                    <span className="font-bold text-gt-text-primary">GlobeTrotter</span>
                  </div>
                  <nav className="space-y-1">
                    {[
                      { icon: Home, label: 'Dashboard', active: true },
                      { icon: Plane, label: 'My Trips', active: false },
                      { icon: Calendar, label: 'Calendar', active: false },
                      { icon: DollarSign, label: 'Budget', active: false },
                      { icon: MapPin, label: 'Destinations', active: false },
                      { icon: Settings, label: 'Settings', active: false },
                    ].map((item, idx) => (
                      <motion.button
                        key={idx}
                        whileHover={{ x: 4 }}
                        whileTap={{ scale: 0.95 }}
                        className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-all duration-300 ${
                          item.active 
                            ? 'bg-gradient-to-r from-gt-primary to-gt-secondary text-white shadow-lg' 
                            : 'text-gt-text-secondary hover:bg-gt-background'
                        }`}
                      >
                        <item.icon className="w-5 h-5" />
                        <span>{item.label}</span>
                      </motion.button>
                    ))}
                  </nav>
                </SheetContent>
              </Sheet>

              <motion.div 
                className="flex items-center gap-2"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5 }}
              >
                <motion.div 
                  className="hidden sm:flex w-10 h-10 bg-gradient-to-br from-gt-primary to-gt-secondary rounded-xl items-center justify-center shadow-lg"
                  whileHover={{ rotate: [0, -10, 10, 0], scale: 1.1 }}
                  transition={{ duration: 0.5 }}
                >
                  <Plane className="w-6 h-6 text-white" />
                </motion.div>
                <span className="font-bold text-gt-text-primary text-lg hidden sm:block bg-gradient-to-r from-gt-primary to-gt-secondary bg-clip-text text-transparent">
                  GlobeTrotter
                </span>
              </motion.div>
            </div>

            {/* Search and Actions */}
            <div className="flex items-center gap-2 sm:gap-4">
              <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                <Button variant="ghost" size="icon" className="hidden sm:flex hover:bg-gt-primary/10">
                  <Search className="w-5 h-5" />
                </Button>
              </motion.div>
              
              <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} className="relative">
                <Button variant="ghost" size="icon" className="relative hover:bg-gt-primary/10">
                  <Bell className="w-5 h-5" />
                  <motion.span 
                    className="absolute top-1 right-1 w-2 h-2 bg-gt-error rounded-full"
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  />
                </Button>
              </motion.div>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                    <Button variant="ghost" size="icon">
                      <Avatar className="w-8 h-8 ring-2 ring-gt-primary/20 hover:ring-gt-primary/40 transition-all">
                        <AvatarFallback className="bg-gradient-to-br from-gt-primary to-gt-secondary text-white">
                          {userName.charAt(0).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                    </Button>
                  </motion.div>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48 glass-effect border-white/20">
                  <DropdownMenuLabel>{userName}</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem>
                    <User className="w-4 h-4 mr-2" />
                    Profile
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    <Settings className="w-4 h-4 mr-2" />
                    Settings
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={onLogout} className="text-gt-error">
                    <LogOut className="w-4 h-4 mr-2" />
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
      </motion.header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10">
        {/* Welcome Section with Animation */}
        <motion.div 
          className="mb-8"
          initial={{ opacity: 0, y: -20 }}
          animate={isMounted ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
        >
          <motion.h1 
            className="text-3xl sm:text-4xl font-bold mb-2 bg-gradient-to-r from-gt-primary via-gt-secondary to-gt-primary bg-clip-text text-transparent gradient-animated bg-[length:200%_auto]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            {greeting()}, {userName}! 👋
          </motion.h1>
          <motion.p 
            className="text-gt-text-secondary text-lg"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            Ready to plan your next adventure?
          </motion.p>
        </motion.div>

        {/* Enhanced Quick Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard
            icon={Plane}
            label="Total Trips"
            value={stats.totalTrips}
            format={(val) => val.toString()}
            gradient="from-gt-primary to-gt-primary-dark"
            delay={0.1}
          />
          <StatCard
            icon={DollarSign}
            label="Total Budget"
            value={stats.totalBudget}
            format={(val) => `$${(val / 1000).toFixed(1)}k`}
            gradient="from-gt-accent to-gt-accent/80"
            delay={0.2}
          />
          <StatCard
            icon={MapPin}
            label="Countries"
            value={stats.countries}
            format={(val) => val.toString()}
            gradient="from-gt-secondary to-gt-secondary-dark"
            delay={0.3}
          />
          <StatCard
            icon={TrendingUp}
            label="Total Spent"
            value={stats.totalSpent}
            format={(val) => `$${(val / 1000).toFixed(1)}k`}
            gradient="from-gt-warning to-gt-warning/80"
            delay={0.4}
          />
        </div>

        {/* CTA Button - Mobile */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={isMounted ? { opacity: 1, scale: 1 } : {}}
          transition={{ delay: 0.5 }}
          className="lg:hidden mb-6"
        >
          <Button 
            onClick={() => setCreateDialogOpen(true)}
            className="w-full h-14 bg-gradient-to-r from-gt-primary to-gt-secondary hover:opacity-90 text-white shadow-xl scale-on-hover"
            size="lg"
          >
            <Plus className="w-5 h-5 mr-2" />
            Plan New Trip
          </Button>
        </motion.div>

        {/* Main Content Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <motion.div 
            className="flex items-center justify-between mb-6"
            initial={{ opacity: 0 }}
            animate={isMounted ? { opacity: 1 } : {}}
            transition={{ delay: 0.6 }}
          >
            <TabsList className="glass-effect border-white/20">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="budget">Budget</TabsTrigger>
            </TabsList>
            
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Button 
                onClick={() => setCreateDialogOpen(true)}
                className="hidden lg:flex bg-gradient-to-r from-gt-primary to-gt-secondary hover:opacity-90 text-white shadow-lg"
              >
                <Plus className="w-4 h-4 mr-2" />
                Plan New Trip
              </Button>
            </motion.div>
          </motion.div>

          <TabsContent value="overview" className="space-y-6">
            {/* Upcoming Trips */}
            <div>
              <motion.h2 
                className="text-xl font-semibold text-gt-text-primary mb-4"
                initial={{ opacity: 0, x: -20 }}
                animate={isMounted ? { opacity: 1, x: 0 } : {}}
                transition={{ delay: 0.7 }}
              >
                Upcoming Trips
              </motion.h2>
              <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
                <AnimatePresence mode="popLayout">
                  {trips.length === 0 ? (
                    <motion.div
                      key="empty"
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      className="col-span-full"
                    >
                      <Card className="p-12 text-center glass-effect border-white/20">
                        <motion.div
                          animate={{ y: [0, -10, 0] }}
                          transition={{ duration: 2, repeat: Infinity }}
                        >
                          <Plane className="w-16 h-16 mx-auto mb-4 text-gt-text-secondary opacity-50" />
                        </motion.div>
                        <h3 className="font-semibold text-gt-text-primary mb-2">No trips yet</h3>
                        <p className="text-gt-text-secondary mb-4">Start planning your first adventure!</p>
                        <Button 
                          onClick={() => setCreateDialogOpen(true)} 
                          className="bg-gradient-to-r from-gt-primary to-gt-secondary hover:opacity-90 text-white"
                        >
                          <Plus className="w-4 h-4 mr-2" />
                          Create Your First Trip
                        </Button>
                      </Card>
                    </motion.div>
                  ) : (
                    trips.map((trip, index) => (
                      <motion.div
                        key={trip.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        transition={{ delay: index * 0.1, duration: 0.4 }}
                        layout
                      >
                        <TripCard
                          trip={trip}
                          variant="detailed"
                          onView={(id) => setSelectedTrip(trips.find(t => t.id === id) || null)}
                          onEdit={(id) => console.log('Edit trip:', id)}
                          onDelete={handleDeleteTrip}
                          onShare={(id) => console.log('Share trip:', id)}
                        />
                      </motion.div>
                    ))
                  )}
                </AnimatePresence>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="budget">
            <AnimatePresence mode="wait">
              {selectedTrip ? (
                <motion.div
                  key="budget"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3 }}
                >
                  <BudgetDashboard trip={selectedTrip} />
                </motion.div>
              ) : (
                <motion.div
                  key="no-budget"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                >
                  <Card className="p-12 text-center glass-effect border-white/20">
                    <DollarSign className="w-16 h-16 mx-auto mb-4 text-gt-text-secondary opacity-50" />
                    <h3 className="font-semibold text-gt-text-primary mb-2">No trip selected</h3>
                    <p className="text-gt-text-secondary">Select a trip to view budget details</p>
                  </Card>
                </motion.div>
              )}
            </AnimatePresence>
          </TabsContent>
        </Tabs>
      </main>

      {/* Mobile Navigation */}
      <MobileNav />

      {/* Create Trip Dialog */}
      <CreateTripDialog 
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        onCreateTrip={handleCreateTrip}
      />
    </div>
  );
}
