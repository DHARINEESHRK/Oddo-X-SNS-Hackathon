/**
 * Enhanced TripCard - Premium Styled Trip Card Component
 * Features: Glassmorphism, smooth animations, interactive states
 */
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Calendar,
    MapPin,
    Users,
    Wallet,
    ChevronRight,
    MoreHorizontal,
    Share2,
    Copy,
    Trash2,
    Edit,
    Clock,
    Sparkles
} from 'lucide-react';

interface Trip {
    id: number;
    name: string;
    description?: string;
    start_date?: string;
    end_date?: string;
    total_budget?: number;
    currency_code?: string;
    traveler_count?: number;
    status?: 'draft' | 'planning' | 'booked' | 'ongoing' | 'completed';
    cover_image_url?: string;
    stop_count?: number;
    first_destination?: string;
    is_public?: boolean;
}

interface EnhancedTripCardProps {
    trip: Trip;
    onClick?: () => void;
    onEdit?: () => void;
    onDelete?: () => void;
    onDuplicate?: () => void;
    onShare?: () => void;
    className?: string;
}

// Default cover images based on status
const defaultCovers: Record<string, string> = {
    planning: 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=400&h=250&fit=crop',
    booked: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400&h=250&fit=crop',
    ongoing: 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=400&h=250&fit=crop',
    completed: 'https://images.unsplash.com/photo-1530789253388-582c481c54b0?w=400&h=250&fit=crop',
    draft: 'https://images.unsplash.com/photo-1452421822248-d4c2b47f0c81?w=400&h=250&fit=crop',
};

// Status configurations
const statusConfig: Record<string, { label: string; color: string; bgColor: string; icon: React.ReactNode }> = {
    draft: {
        label: 'Draft',
        color: 'text-gray-600',
        bgColor: 'bg-gray-100',
        icon: <Edit className="w-3 h-3" />
    },
    planning: {
        label: 'Planning',
        color: 'text-blue-600',
        bgColor: 'bg-blue-100',
        icon: <Sparkles className="w-3 h-3" />
    },
    booked: {
        label: 'Booked',
        color: 'text-green-600',
        bgColor: 'bg-green-100',
        icon: <Calendar className="w-3 h-3" />
    },
    ongoing: {
        label: 'Ongoing',
        color: 'text-orange-600',
        bgColor: 'bg-orange-100',
        icon: <Clock className="w-3 h-3" />
    },
    completed: {
        label: 'Completed',
        color: 'text-purple-600',
        bgColor: 'bg-purple-100',
        icon: <MapPin className="w-3 h-3" />
    },
};

// Format date
function formatDate(dateString?: string): string {
    if (!dateString) return '';
    try {
        return new Date(dateString).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
    } catch {
        return dateString;
    }
}

// Calculate trip duration
function getDuration(startDate?: string, endDate?: string): string | null {
    if (!startDate || !endDate) return null;
    try {
        const start = new Date(startDate);
        const end = new Date(endDate);
        const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
        return `${days} ${days === 1 ? 'day' : 'days'}`;
    } catch {
        return null;
    }
}

// Format currency
function formatCurrency(amount?: number, currency?: string): string {
    if (amount === undefined) return '';
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: currency || 'USD',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(amount);
}

export function EnhancedTripCard({
    trip,
    onClick,
    onEdit,
    onDelete,
    onDuplicate,
    onShare,
    className = ''
}: EnhancedTripCardProps) {
    const [isHovered, setIsHovered] = useState(false);
    const [showMenu, setShowMenu] = useState(false);
    const [imageLoaded, setImageLoaded] = useState(false);

    const status = statusConfig[trip.status || 'draft'];
    const coverImage = trip.cover_image_url || defaultCovers[trip.status || 'draft'];
    const duration = getDuration(trip.start_date, trip.end_date);

    return (
        <motion.div
            className={`relative group ${className}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            whileHover={{ y: -4 }}
            transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => { setIsHovered(false); setShowMenu(false); }}
        >
            {/* Card Container */}
            <div
                className={`
                    relative overflow-hidden rounded-2xl bg-white 
                    border border-gray-100 shadow-lg
                    transition-all duration-300 ease-out cursor-pointer
                    ${isHovered ? 'shadow-2xl border-blue-200' : ''}
                `}
                onClick={onClick}
            >
                {/* Cover Image Section */}
                <div className="relative h-48 overflow-hidden">
                    {/* Shimmer loading effect */}
                    {!imageLoaded && (
                        <div className="absolute inset-0 bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 animate-shimmer"
                            style={{ backgroundSize: '200% 100%' }}
                        />
                    )}

                    {/* Cover image */}
                    <motion.img
                        src={coverImage}
                        alt={trip.name}
                        className={`
                            w-full h-full object-cover
                            transition-all duration-500
                            ${imageLoaded ? 'opacity-100' : 'opacity-0'}
                        `}
                        animate={{ scale: isHovered ? 1.05 : 1 }}
                        transition={{ duration: 0.4 }}
                        onLoad={() => setImageLoaded(true)}
                    />

                    {/* Gradient overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

                    {/* Status badge */}
                    <div className="absolute top-4 left-4">
                        <motion.div
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            className={`
                                flex items-center gap-1.5 px-3 py-1.5 rounded-full
                                ${status.bgColor} ${status.color}
                                text-xs font-semibold backdrop-blur-sm
                            `}
                        >
                            {status.icon}
                            {status.label}
                        </motion.div>
                    </div>

                    {/* Public badge */}
                    {trip.is_public && (
                        <div className="absolute top-4 right-4">
                            <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-white/90 text-gray-700 text-xs font-medium">
                                <Share2 className="w-3 h-3" />
                                Public
                            </div>
                        </div>
                    )}

                    {/* Destination overlay */}
                    {trip.first_destination && (
                        <div className="absolute bottom-4 left-4 right-4">
                            <div className="flex items-center gap-2 text-white">
                                <MapPin className="w-4 h-4" />
                                <span className="font-medium truncate">{trip.first_destination}</span>
                                {trip.stop_count && trip.stop_count > 1 && (
                                    <span className="text-white/70 text-sm">
                                        +{trip.stop_count - 1} more
                                    </span>
                                )}
                            </div>
                        </div>
                    )}
                </div>

                {/* Content Section */}
                <div className="p-5">
                    {/* Title */}
                    <h3 className="text-lg font-bold text-gray-900 mb-2 line-clamp-1 group-hover:text-blue-600 transition-colors">
                        {trip.name}
                    </h3>

                    {/* Description */}
                    {trip.description && (
                        <p className="text-sm text-gray-500 line-clamp-2 mb-4">
                            {trip.description}
                        </p>
                    )}

                    {/* Trip details grid */}
                    <div className="grid grid-cols-3 gap-3 mb-4">
                        {/* Dates */}
                        <div className="flex flex-col">
                            <span className="text-xs text-gray-400 uppercase tracking-wider mb-1">Dates</span>
                            <span className="text-sm font-medium text-gray-700">
                                {trip.start_date ? formatDate(trip.start_date).split(',')[0] : 'Not set'}
                            </span>
                            {duration && (
                                <span className="text-xs text-blue-600 font-medium">{duration}</span>
                            )}
                        </div>

                        {/* Budget */}
                        <div className="flex flex-col">
                            <span className="text-xs text-gray-400 uppercase tracking-wider mb-1">Budget</span>
                            <span className="text-sm font-medium text-gray-700">
                                {trip.total_budget ? formatCurrency(trip.total_budget, trip.currency_code) : 'Not set'}
                            </span>
                        </div>

                        {/* Travelers */}
                        <div className="flex flex-col">
                            <span className="text-xs text-gray-400 uppercase tracking-wider mb-1">Travelers</span>
                            <span className="text-sm font-medium text-gray-700">
                                {trip.traveler_count || 1} {(trip.traveler_count || 1) === 1 ? 'person' : 'people'}
                            </span>
                        </div>
                    </div>

                    {/* Action bar */}
                    <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                        {/* View trip button */}
                        <motion.button
                            className="flex items-center gap-2 text-sm font-medium text-blue-600 hover:text-blue-700"
                            whileHover={{ x: 4 }}
                            onClick={(e) => { e.stopPropagation(); onClick?.(); }}
                        >
                            View Itinerary
                            <ChevronRight className="w-4 h-4" />
                        </motion.button>

                        {/* Menu button */}
                        <div className="relative">
                            <motion.button
                                className="p-2 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors"
                                whileTap={{ scale: 0.95 }}
                                onClick={(e) => { e.stopPropagation(); setShowMenu(!showMenu); }}
                            >
                                <MoreHorizontal className="w-5 h-5" />
                            </motion.button>

                            {/* Dropdown menu */}
                            <AnimatePresence>
                                {showMenu && (
                                    <motion.div
                                        initial={{ opacity: 0, scale: 0.95, y: -10 }}
                                        animate={{ opacity: 1, scale: 1, y: 0 }}
                                        exit={{ opacity: 0, scale: 0.95, y: -10 }}
                                        className="absolute right-0 bottom-full mb-2 w-48 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden z-20"
                                        onClick={(e) => e.stopPropagation()}
                                    >
                                        <button
                                            className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                                            onClick={() => { onEdit?.(); setShowMenu(false); }}
                                        >
                                            <Edit className="w-4 h-4 text-gray-400" />
                                            Edit Trip
                                        </button>
                                        <button
                                            className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                                            onClick={() => { onDuplicate?.(); setShowMenu(false); }}
                                        >
                                            <Copy className="w-4 h-4 text-gray-400" />
                                            Duplicate
                                        </button>
                                        <button
                                            className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                                            onClick={() => { onShare?.(); setShowMenu(false); }}
                                        >
                                            <Share2 className="w-4 h-4 text-gray-400" />
                                            Share
                                        </button>
                                        <div className="border-t border-gray-100" />
                                        <button
                                            className="w-full flex items-center gap-3 px-4 py-3 text-sm text-red-600 hover:bg-red-50 transition-colors"
                                            onClick={() => { onDelete?.(); setShowMenu(false); }}
                                        >
                                            <Trash2 className="w-4 h-4" />
                                            Delete
                                        </button>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    </div>
                </div>
            </div>

            {/* Hover glow effect */}
            <div className={`
                absolute -inset-0.5 rounded-2xl bg-gradient-to-r from-blue-500 to-purple-500 opacity-0
                transition-opacity duration-300 -z-10 blur-sm
                ${isHovered ? 'opacity-20' : ''}
            `} />
        </motion.div>
    );
}

export default EnhancedTripCard;
