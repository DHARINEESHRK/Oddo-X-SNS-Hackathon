import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import {
    Plane,
    CheckCircle,
    Circle,
    Loader2
} from 'lucide-react';
import { EnhancedTripCard } from '../EnhancedTripCard';
import styles from './UserTripsPage.module.css';
import { toast } from 'sonner';

interface UserTripsPageProps {
    onNavigate: (screen: any, params?: any) => void;
}

interface Trip {
    id: number;
    name: string;
    description: string;
    start_date: string;
    end_date: string;
    status: string;
    cover_image_url?: string;
    total_budget?: number;
    traveler_count?: number;
}

// Map trip status to tab status
const getTripStatus = (status: string) => {
    switch (status) {
        case 'active':
            return 'ongoing';
        case 'planning':
        case 'booked':
        case 'draft':
            return 'upcoming';
        case 'completed':
            return 'completed';
        default:
            return 'upcoming';
    }
};

export function UserTripsPage({ onNavigate }: UserTripsPageProps) {
    const [trips, setTrips] = useState<Trip[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [activeTab, setActiveTab] = useState('ongoing');

    useEffect(() => {
        const fetchTrips = async () => {
            try {
                const token = localStorage.getItem('accessToken');
                const response = await fetch('http://localhost:5000/api/trips', {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });
                const data = await response.json();

                if (data.success) {
                    setTrips(data.data);
                } else {
                    setError(data.message || 'Failed to fetch trips');
                }
            } catch (err) {
                console.error('Error fetching trips:', err);
                setError('Failed to load trips. Please try again.');
            } finally {
                setIsLoading(false);
            }
        };

        fetchTrips();
    }, []);

    const handleDelete = async (tripId: number) => {
        if (!confirm('Are you sure you want to delete this trip? This action cannot be undone.')) return;

        try {
            const token = localStorage.getItem('accessToken');
            const response = await fetch(`http://localhost:5000/api/trips/${tripId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            const data = await response.json();

            if (data.success) {
                setTrips(prev => prev.filter(t => t.id !== tripId));
                toast.success('Trip deleted successfully');
            } else {
                toast.error(data.message || 'Failed to delete trip');
            }
        } catch (err) {
            console.error('Error deleting trip:', err);
            toast.error('Failed to delete trip');
        }
    };

    const handleEdit = (tripId: number) => {
        // As requested, navigate to itinerary for editing
        onNavigate('itinerary', { tripId });
    };

    // Filter trips based on active tab
    const currentTrips = trips.filter(trip => getTripStatus(trip.status) === activeTab);

    // Calculate counts for tabs
    const counts = {
        ongoing: trips.filter(t => getTripStatus(t.status) === 'ongoing').length,
        upcoming: trips.filter(t => getTripStatus(t.status) === 'upcoming').length,
        completed: trips.filter(t => getTripStatus(t.status) === 'completed').length
    };

    const tabs = [
        { id: 'ongoing', label: 'Ongoing', icon: Plane, count: counts.ongoing },
        { id: 'upcoming', label: 'Upcoming', icon: Circle, count: counts.upcoming },
        { id: 'completed', label: 'Completed', icon: CheckCircle, count: counts.completed },
    ];

    if (isLoading) {
        return (
            <div className="flex justify-center items-center h-[60vh]">
                <Loader2 className="animate-spin text-blue-500" size={48} />
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex justify-center items-center h-[60vh] text-red-500">
                <p>{error}</p>
            </div>
        );
    }

    return (
        <div className={styles.container}>
            {/* Header */}
            <motion.div
                className={styles.header}
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
            >
                <div>
                    <span className={styles.pageTag}>✦ Your Journeys</span>
                    <h1 className={styles.pageTitle}>My Trips</h1>
                </div>
                <motion.button
                    className={styles.createButton}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => onNavigate('create-trip')}
                >
                    Plan New Trip
                </motion.button>
            </motion.div>

            {/* Tabs */}
            <motion.div
                className={styles.tabs}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
            >
                {tabs.map((tab) => (
                    <motion.button
                        key={tab.id}
                        className={`${styles.tab} ${activeTab === tab.id ? styles.tabActive : ''}`}
                        onClick={() => setActiveTab(tab.id)}
                        whileHover={{ y: -2 }}
                        whileTap={{ scale: 0.98 }}
                    >
                        <tab.icon size={18} />
                        <span>{tab.label}</span>
                        <span className={styles.tabCount}>{tab.count}</span>
                        {activeTab === tab.id && (
                            <motion.div
                                className={styles.tabIndicator}
                                layoutId="tabIndicator"
                            />
                        )}
                    </motion.button>
                ))}
            </motion.div>

            {/* Trips Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {currentTrips.map((trip) => (
                    <EnhancedTripCard
                        key={trip.id}
                        trip={{
                            id: trip.id,
                            name: trip.name,
                            description: trip.description || 'No description',
                            start_date: trip.start_date,
                            end_date: trip.end_date,
                            status: trip.status as any,
                            cover_image_url: trip.cover_image_url,
                            first_destination: trip.description,
                            is_public: false
                        }}
                        onClick={() => onNavigate('itinerary', { tripId: trip.id })}
                        onEdit={() => handleEdit(trip.id)}
                        onDelete={() => handleDelete(trip.id)}
                        className="h-full"
                    />
                ))}
            </div>

            {/* Empty State */}
            {currentTrips.length === 0 && (
                <motion.div
                    className={styles.emptyState}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                >
                    <div className={styles.emptyIcon}>🕌</div>
                    <h3 className={styles.emptyTitle}>No {activeTab} trips</h3>
                    <p className={styles.emptyText}>
                        {activeTab === 'upcoming' && "Plan your next sacred journey"}
                        {activeTab === 'completed' && "Your completed pilgrimages will appear here"}
                        {activeTab === 'ongoing' && "You don't have any active trips"}
                    </p>
                    {activeTab !== 'completed' && (
                        <motion.button
                            className={styles.emptyButton}
                            whileHover={{ scale: 1.02 }}
                            onClick={() => onNavigate('create-trip')}
                        >
                            Plan a Trip
                        </motion.button>
                    )}
                </motion.div>
            )}
        </div>
    );
}
