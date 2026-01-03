import { useState, useEffect } from 'react';
import { Calendar, MapPin, DollarSign, Edit2, Share2, Trash2 } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Progress } from './ui/progress';
import { Badge } from './ui/badge';
import { motion } from 'motion/react';

interface TripCardProps {
  trip: {
    id: string;
    name: string;
    coverImage?: string;
    startDate: string;
    endDate: string;
    destinations: string[];
    budget: number;
    spent: number;
    currency: string;
  };
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void;
  onShare?: (id: string) => void;
  onView?: (id: string) => void;
  variant?: 'compact' | 'detailed';
}

export function TripCard({ trip, onEdit, onDelete, onShare, onView, variant = 'compact' }: TripCardProps) {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  
  const budgetPercentage = (trip.spent / trip.budget) * 100;
  
  const getDuration = () => {
    const start = new Date(trip.startDate);
    const end = new Date(trip.endDate);
    const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    return `${days} day${days > 1 ? 's' : ''}`;
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  useEffect(() => {
    if (trip.coverImage) {
      const img = new Image();
      img.src = trip.coverImage;
      img.onload = () => setImageLoaded(true);
    } else {
      setImageLoaded(true);
    }
  }, [trip.coverImage]);

  if (variant === 'detailed') {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        whileHover={{ y: -8, scale: 1.02 }}
        transition={{ duration: 0.3 }}
        onHoverStart={() => setIsHovered(true)}
        onHoverEnd={() => setIsHovered(false)}
        className="relative group"
      >
        <Card className="overflow-hidden cursor-pointer border-0 shadow-lg hover:shadow-2xl transition-all duration-300 gradient-border card-3d">
          {/* Image Section with Gradient Overlay */}
          <div 
            className="h-48 relative overflow-hidden"
            style={trip.coverImage ? {} : { background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}
          >
            {/* Shimmer Loading State */}
            {!imageLoaded && trip.coverImage && (
              <div className="absolute inset-0 shimmer-dark" />
            )}
            
            {/* Actual Image */}
            {trip.coverImage && (
              <motion.img
                src={trip.coverImage}
                alt={trip.name}
                className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ${
                  imageLoaded ? 'opacity-100' : 'opacity-0'
                }`}
                initial={{ scale: 1 }}
                animate={isHovered ? { scale: 1.1 } : { scale: 1 }}
                transition={{ duration: 0.5 }}
              />
            )}
            
            {/* Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
            
            {/* Floating Badges */}
            <div className="absolute inset-0 flex flex-col justify-end p-6">
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.1 }}
              >
                <h3 className="text-white text-xl font-semibold mb-2 drop-shadow-lg">{trip.name}</h3>
                <div className="flex gap-2 flex-wrap">
                  {trip.destinations.slice(0, 3).map((dest, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ y: 10, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{ delay: 0.2 + idx * 0.1 }}
                      whileHover={{ scale: 1.1 }}
                    >
                      <Badge variant="secondary" className="bg-white/20 backdrop-blur-sm text-white border-0 hover:bg-white/30 transition-all">
                        <MapPin className="w-3 h-3 mr-1" />
                        {dest}
                      </Badge>
                    </motion.div>
                  ))}
                  {trip.destinations.length > 3 && (
                    <Badge variant="secondary" className="bg-white/20 backdrop-blur-sm text-white border-0">
                      +{trip.destinations.length - 3} more
                    </Badge>
                  )}
                </div>
              </motion.div>
            </div>
            
            {/* Progress Indicator on Hover */}
            <motion.div
              className="absolute top-4 right-4 bg-white/20 backdrop-blur-sm rounded-full px-3 py-1"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={isHovered ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.8 }}
              transition={{ duration: 0.2 }}
            >
              <span className="text-white text-xs font-semibold">
                {budgetPercentage.toFixed(0)}% spent
              </span>
            </motion.div>
          </div>
          
          {/* Content Section */}
          <div className="p-6 space-y-4 bg-white">
            {/* Date and Duration */}
            <motion.div 
              className="flex items-center justify-between text-sm text-gt-text-secondary"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-gt-primary" />
                <span>{formatDate(trip.startDate)} - {formatDate(trip.endDate)}</span>
              </div>
              <span className="font-medium">{getDuration()}</span>
            </motion.div>

            {/* Budget Progress */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gt-text-secondary">Budget</span>
                <span className="font-semibold text-gt-text-primary">
                  {trip.currency}{trip.spent.toLocaleString()} / {trip.currency}{trip.budget.toLocaleString()}
                </span>
              </div>
              <div className="relative">
                <Progress 
                  value={Math.min(budgetPercentage, 100)} 
                  className="h-3 bg-gt-background"
                />
                <motion.div
                  className={`absolute top-0 left-0 h-3 rounded-full ${
                    budgetPercentage > 100 
                      ? 'bg-gradient-to-r from-gt-error to-gt-warning' 
                      : 'bg-gradient-to-r from-gt-primary to-gt-secondary progress-glow'
                  }`}
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min(budgetPercentage, 100)}%` }}
                  transition={{ duration: 1, ease: "easeOut" }}
                />
              </div>
              {budgetPercentage > 100 && (
                <motion.p
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="text-xs text-gt-error font-medium"
                >
                  ⚠️ Over budget by {trip.currency}{(trip.spent - trip.budget).toLocaleString()}
                </motion.p>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2 pt-2">
              <motion.div className="flex-1" whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Button 
                  onClick={() => onView?.(trip.id)} 
                  className="w-full bg-gradient-to-r from-gt-primary to-gt-secondary hover:opacity-90 text-white shadow-lg"
                >
                  View Trip
                </Button>
              </motion.div>
              <motion.div whileHover={{ scale: 1.1, rotate: 5 }} whileTap={{ scale: 0.9 }}>
                <Button 
                  onClick={() => onShare?.(trip.id)} 
                  variant="outline" 
                  size="icon"
                  className="border-gt-border hover:bg-gt-primary/10 hover:border-gt-primary hover:text-gt-primary transition-all"
                >
                  <Share2 className="w-4 h-4" />
                </Button>
              </motion.div>
              <motion.div whileHover={{ scale: 1.1, rotate: -5 }} whileTap={{ scale: 0.9 }}>
                <Button 
                  onClick={() => onEdit?.(trip.id)} 
                  variant="outline" 
                  size="icon"
                  className="border-gt-border hover:bg-gt-accent/10 hover:border-gt-accent hover:text-gt-accent transition-all"
                >
                  <Edit2 className="w-4 h-4" />
                </Button>
              </motion.div>
            </div>
          </div>
        </Card>
      </motion.div>
    );
  }

  // Compact Variant
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      whileHover={{ y: -4, scale: 1.01 }}
      transition={{ duration: 0.3 }}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
    >
      <Card className="overflow-hidden hover:shadow-xl transition-all duration-300 cursor-pointer group border-0 shadow-md scale-on-hover">
        <div className="flex gap-4 p-4">
          {/* Image Thumbnail */}
          <motion.div 
            className="w-24 h-24 rounded-xl flex-shrink-0 overflow-hidden relative"
            whileHover={{ scale: 1.1, rotate: 2 }}
            transition={{ duration: 0.3 }}
          >
            {!imageLoaded && trip.coverImage && (
              <div className="absolute inset-0 shimmer bg-gradient-to-br from-gt-primary to-gt-secondary" />
            )}
            {trip.coverImage ? (
              <img
                src={trip.coverImage}
                alt={trip.name}
                className={`w-full h-full object-cover transition-opacity duration-500 ${
                  imageLoaded ? 'opacity-100' : 'opacity-0'
                }`}
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-gt-primary to-gt-secondary" />
            )}
          </motion.div>
          
          {/* Content */}
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-gt-text-primary mb-1 truncate group-hover:text-gt-primary transition-colors">
              {trip.name}
            </h3>
            
            <div className="flex items-center gap-2 text-sm text-gt-text-secondary mb-2">
              <Calendar className="w-3.5 h-3.5" />
              <span className="truncate">{formatDate(trip.startDate)} - {formatDate(trip.endDate)}</span>
            </div>

            <div className="flex items-center gap-2 mb-2">
              <Badge variant="secondary" className="text-xs bg-gt-primary/10 text-gt-primary border-0">
                {trip.destinations.length} destination{trip.destinations.length > 1 ? 's' : ''}
              </Badge>
            </div>

            {/* Compact Progress Bar */}
            <div className="space-y-1">
              <div className="relative">
                <Progress 
                  value={Math.min(budgetPercentage, 100)} 
                  className="h-1.5 bg-gt-background"
                />
                <motion.div
                  className={`absolute top-0 left-0 h-1.5 rounded-full ${
                    budgetPercentage > 100 
                      ? 'bg-gradient-to-r from-gt-error to-gt-warning' 
                      : 'bg-gradient-to-r from-gt-primary to-gt-secondary'
                  }`}
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min(budgetPercentage, 100)}%` }}
                  transition={{ duration: 0.8, ease: "easeOut" }}
                />
              </div>
              <div className="flex justify-between text-xs text-gt-text-secondary">
                <span>{trip.currency}{trip.spent.toLocaleString()} spent</span>
                <span className={budgetPercentage > 100 ? 'text-gt-error font-semibold' : ''}>
                  {budgetPercentage.toFixed(0)}%
                </span>
              </div>
            </div>
          </div>

          {/* Action Buttons - Reveal on Hover */}
          <motion.div 
            className="flex flex-col gap-1"
            initial={{ opacity: 0, x: -10 }}
            animate={isHovered ? { opacity: 1, x: 0 } : { opacity: 0, x: -10 }}
            transition={{ duration: 0.2 }}
          >
            <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
              <Button 
                onClick={(e) => { e.stopPropagation(); onEdit?.(trip.id); }} 
                variant="ghost" 
                size="icon"
                className="h-8 w-8 hover:bg-gt-primary/10 hover:text-gt-primary"
              >
                <Edit2 className="w-4 h-4" />
              </Button>
            </motion.div>
            <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
              <Button 
                onClick={(e) => { e.stopPropagation(); onShare?.(trip.id); }} 
                variant="ghost" 
                size="icon"
                className="h-8 w-8 hover:bg-gt-secondary/10 hover:text-gt-secondary"
              >
                <Share2 className="w-4 h-4" />
              </Button>
            </motion.div>
            <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
              <Button 
                onClick={(e) => { e.stopPropagation(); onDelete?.(trip.id); }} 
                variant="ghost" 
                size="icon"
                className="h-8 w-8 text-gt-error hover:bg-gt-error/10 hover:text-gt-error"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </motion.div>
          </motion.div>
        </div>
      </Card>
    </motion.div>
  );
}
