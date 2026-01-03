import { useState, useCallback, useEffect, useMemo } from 'react';
import { motion } from 'motion/react';
import {
    MapPin,
    Share2,
    Download,
    Calendar,
    Plus,
    Clock,
    Wallet,
    Edit2,
    ChevronDown,
    ChevronUp,
    Loader2
} from 'lucide-react';
import { TripMap } from '../TripMap';
import { SortableStopList } from '../SortableStopList';
import { AddStopModal } from './AddStopModal';
import styles from './ItineraryPage.module.css';
import { toast } from 'sonner';
import { useTripSocket } from '../../../services/useTripSocket';

interface ItineraryPageProps {
    onNavigate: (screen: any, params?: any) => void;
    tripId?: number | string;
}

export function ItineraryPage({ onNavigate, tripId }: ItineraryPageProps) {
    const [stops, setStops] = useState<any[]>([]);
    const [tripDetails, setTripDetails] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [activeTab, setActiveTab] = useState<'timeline' | 'map' | 'planner'>('planner');
    const [expandedDay, setExpandedDay] = useState<number | null>(1);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);

    // Socket.io Integration
    const token = localStorage.getItem('accessToken');

    // Callbacks for socket events
    const socketEvents = useMemo(() => ({
        onStopsReordered: ({ newOrder, reorderedBy }: { newOrder: any[]; reorderedBy?: any }) => {
            console.log('Socket: Stops reordered', newOrder);
            setStops(prevStops => {
                const reordered = [...prevStops];
                reordered.sort((a, b) => {
                    const orderA = newOrder.find(x => x.stopId === a.id)?.orderIndex ?? 0;
                    const orderB = newOrder.find(x => x.stopId === b.id)?.orderIndex ?? 0;
                    return orderA - orderB;
                });
                return reordered.map((stop, index) => ({ ...stop, order_index: index }));
            });
            if (reorderedBy) {
                toast.info(`Trip order updated by ${reorderedBy.name}`);
            }
        },
        onStopAdded: ({ stop, addedBy }: { stop: any; addedBy?: any }) => {
            console.log('Socket: Stop added', stop);
            // We could append directly, but fetching trip ensures full consistency
            fetchTrip();
            if (addedBy) {
                toast.success(`${addedBy.name} added a new destination: ${stop.city?.name || 'New Stop'}`);
            }
        },
        onStopDeleted: ({ deletedBy }: { deletedBy?: any }) => {
            fetchTrip();
            if (deletedBy) {
                toast.info(`A destination was removed by ${deletedBy.name}`);
            }
        },
        onUserJoined: (data: any) => {
            toast.info(`${data.user.name} is viewing this trip`);
        }
    }), []); // Dependencies? fetchTrip, but it's defined inside component... 
    // Circular dependency if we include fetchTrip which depends on state...
    // Ideally define fetchTrip with useCallback logic before used here? 
    // But useTripSocket takes events on init.
    // Actually, the useTripSocket hook likely attaches listeners in useEffect.
    // Let's make fetchTrip stable.

    // Move fetchTrip to useCallback
    const fetchTrip = useCallback(async () => {
        if (!tripId) return;
        try {
            const token = localStorage.getItem('accessToken');
            const response = await fetch(`http://localhost:5000/api/trips/${tripId}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await response.json();

            if (data.success) {
                setTripDetails(data.data);
                setStops(data.data.stops || []);
            } else {
                setError(data.message || 'Failed to fetch trip details');
            }
        } catch (err) {
            console.error('Error fetching trip details:', err);
            setError('Failed to load trip details');
        } finally {
            setIsLoading(false);
        }
    }, [tripId]);

    // Now useTripSocket
    const {
        joinTrip,
        leaveTrip,
        emitStopsReordered,
        emitStopAdded,
        activeUsers
    } = useTripSocket(token, {
        ...socketEvents,
        // We can override or add to socketEvents here if needed, but defining them in useMemo is cleaner.
        // However, since fetchTrip is now stable and depends on tripId, we can pass it.
        onStopAdded: (data) => {
            fetchTrip();
            if (data.addedBy) toast.success(`${data.addedBy.name} added a destination`);
        },
        onStopDeleted: (data) => {
            fetchTrip();
            if (data.deletedBy) toast.info(`${data.deletedBy.name} removed a destination`);
        }
    });

    // Initial fetch
    useEffect(() => {
        if (!tripId) {
            setIsLoading(false);
            return;
        }
        fetchTrip();
        joinTrip(typeof tripId === 'string' ? parseInt(tripId) : tripId);

        return () => {
            leaveTrip();
        };
    }, [tripId, fetchTrip, joinTrip, leaveTrip]);


    const handleAddStop = async (stopData: any) => {
        try {
            const token = localStorage.getItem('accessToken');
            const response = await fetch(`http://localhost:5000/api/trips/${tripId}/stops`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(stopData)
            });
            const data = await response.json();

            if (data.success) {
                toast.success('Destination added successfully');
                fetchTrip(); // Refresh local data

                // Emit socket event
                // Note: Ideally backend emits this automatically on success, 
                // but if we need manual emit we can use emitStopAdded(data.data)
                // Assuming backend emits it, we don't need to double emit.
                // If backend does NOT emit, we do it here.
                // Let's assume we rely on backend broadcast first. If not, we can uncomment:
                // emitStopAdded(data.data); 
            } else {
                toast.error(data.message || 'Failed to add destination');
            }
        } catch (error) {
            console.error('Add stop error:', error);
            toast.error('Failed to add destination');
        }
    };

    const handleReorder = useCallback(async (newOrder: { stopId: number; orderIndex: number }[]) => {
        // Optimistic update
        setStops(prevStops => {
            const reordered = [...prevStops];
            reordered.sort((a, b) => {
                const orderA = newOrder.find(x => x.stopId === a.id)?.orderIndex ?? 0;
                const orderB = newOrder.find(x => x.stopId === b.id)?.orderIndex ?? 0;
                return orderA - orderB;
            });
            return reordered.map((stop, index) => ({ ...stop, order_index: index }));
        });

        // Backend sync
        try {
            const token = localStorage.getItem('accessToken');
            await fetch(`http://localhost:5000/api/trips/${tripId}/stops/reorder`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ order: newOrder })
            });

            // Emit socket event for others
            emitStopsReordered(newOrder);

        } catch (error) {
            console.error('Reorder error:', error);
            toast.error('Failed to save order');
            fetchTrip(); // Revert on error
        }
    }, [tripId, fetchTrip, emitStopsReordered]);

    const handleShare = () => {
        const url = window.location.href;
        navigator.clipboard.writeText(`Check out my trip to ${tripDetails?.name}!`);
        toast.success('Trip link copied to clipboard!');
    };

    if (isLoading) {
        return (
            <div className="flex justify-center items-center h-[60vh]">
                <Loader2 className="animate-spin text-blue-500" size={48} />
            </div>
        );
    }

    if (!tripId) {
        return (
            <div className="flex flex-col justify-center items-center h-[60vh]">
                <h2 className="text-xl font-semibold mb-4">No Trip Selected</h2>
                <button
                    onClick={() => onNavigate('my-trips')}
                    className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                >
                    Back to My Trips
                </button>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex flex-col justify-center items-center h-[60vh] text-red-500">
                <p className="mb-4">{error}</p>
                <button
                    onClick={() => onNavigate('my-trips')}
                    className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300 text-black"
                >
                    Back
                </button>
            </div>
        );
    }

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    };

    const dateRange = tripDetails ? `${formatDate(tripDetails.start_date)} - ${formatDate(tripDetails.end_date)}` : '';

    return (
        <div className={styles.container}>
            <AddStopModal
                isOpen={isAddModalOpen}
                onClose={() => setIsAddModalOpen(false)}
                onAdd={handleAddStop}
            />

            {/* Header */}
            <motion.div
                className={styles.header}
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
            >
                <div className={styles.tripInfo}>
                    <span className={styles.tripTag}>✦ Your Itinerary</span>
                    <h1 className={styles.tripName}>{tripDetails?.name}</h1>
                    <div className={styles.tripMeta}>
                        <span className={styles.metaItem}>
                            <MapPin size={16} />
                            {tripDetails?.description || 'Multiple Destinations'}
                        </span>
                        <span className={styles.metaItem}>
                            <Calendar size={16} />
                            {dateRange}
                        </span>
                        {/* Active Viewers Indicator */}
                        {activeUsers.length > 0 && (
                            <span className="flex items-center gap-1 text-sm text-green-600 bg-green-50 px-2 py-1 rounded-full">
                                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                                {activeUsers.length} viewing
                            </span>
                        )}
                    </div>
                </div>

                <div className={styles.headerActions}>
                    <button className={styles.actionButton} onClick={handleShare}>
                        <Share2 size={18} />
                        <span>Share</span>
                    </button>
                    <button className={`${styles.actionButton} ${styles.primaryAction}`}>
                        <Download size={18} />
                        <span>PDF</span>
                    </button>
                </div>
            </motion.div>

            {/* Tabs */}
            <div className="flex gap-4 mb-6 px-8 border-b border-gray-100">
                {['planner', 'map', 'timeline'].map((tab) => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab as any)}
                        className={`
                            px-4 py-3 text-sm font-medium capitalize border-b-2 transition-colors
                            ${activeTab === tab
                                ? 'border-blue-600 text-blue-600'
                                : 'border-transparent text-gray-500 hover:text-gray-700'}
                        `}
                    >
                        {tab}
                    </button>
                ))}
            </div>

            <div className="px-8 pb-12">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left Column */}
                    <div className="lg:col-span-2 space-y-8">
                        {activeTab === 'planner' && (
                            <motion.div
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                            >
                                <div className="flex items-center justify-between mb-4">
                                    <h2 className="text-xl font-bold text-gray-900">Trip Route</h2>
                                    <button
                                        className="flex items-center gap-2 text-sm text-blue-600 font-medium hover:text-blue-700"
                                        onClick={() => setIsAddModalOpen(true)}
                                    >
                                        <Plus size={16} /> Add Destination
                                    </button>
                                </div>
                                <SortableStopList
                                    stops={stops}
                                    onReorder={handleReorder}
                                />
                            </motion.div>
                        )}

                        {activeTab === 'map' && (
                            <motion.div
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="h-[600px] rounded-2xl overflow-hidden shadow-lg border border-gray-100"
                            >
                                <TripMap stops={stops} height="100%" />
                            </motion.div>
                        )}

                        {/* Timeline View Placeholder */}
                        {activeTab === 'timeline' && (
                            <div className={styles.timeline}>
                                <div className="p-8 text-center bg-gray-50 rounded-lg border border-dashed border-gray-300">
                                    <p className="text-gray-500">Timeline view coming soon with real activity data.</p>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Right Column */}
                    <div className="space-y-6">
                        {activeTab !== 'map' && (
                            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                                <div className="p-4 border-b border-gray-100 flex justify-between items-center">
                                    <h3 className="font-semibold text-gray-900">Route Overview</h3>
                                    <button
                                        onClick={() => setActiveTab('map')}
                                        className="text-xs text-blue-600 font-medium hover:underline"
                                    >
                                        Expand Map
                                    </button>
                                </div>
                                <TripMap stops={stops} height="250px" showRoute={true} />
                            </div>
                        )}

                        <div className={styles.budgetSummary}>
                            <div className={styles.budgetCard}>
                                <Wallet className={styles.budgetIcon} size={24} />
                                <div className={styles.budgetInfo}>
                                    <span className={styles.budgetLabel}>Estimated Budget</span>
                                    <span className={styles.budgetValue}>
                                        {tripDetails?.currency_code || 'USD'} {tripDetails?.total_budget?.toLocaleString() || '0'}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
