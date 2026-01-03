/**
 * SortableStopList - Drag & Drop Reorderable Stop List
 * Uses @dnd-kit for intuitive drag-and-drop reordering
 */
import React, { useState, useCallback } from 'react';
import {
    DndContext,
    DragEndEvent,
    DragStartEvent,
    DragOverlay,
    PointerSensor,
    KeyboardSensor,
    useSensor,
    useSensors,
    closestCenter,
} from '@dnd-kit/core';
import {
    SortableContext,
    verticalListSortingStrategy,
    useSortable,
    arrayMove,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { motion, AnimatePresence } from 'framer-motion';
import {
    GripVertical,
    MapPin,
    Calendar,
    ChevronRight,
    Trash2,
    Edit,
    MoreVertical
} from 'lucide-react';

interface TripStop {
    id: number;
    order_index: number;
    city_name: string;
    country_name?: string;
    arrival_date?: string;
    departure_date?: string;
    accommodation_name?: string;
    transport_mode?: string;
    city_image?: string;
}

interface SortableStopListProps {
    stops: TripStop[];
    onReorder: (newOrder: { stopId: number; orderIndex: number }[]) => Promise<void>;
    onStopClick?: (stop: TripStop) => void;
    onStopEdit?: (stop: TripStop) => void;
    onStopDelete?: (stopId: number) => void;
    isLoading?: boolean;
}

// Format date for display
function formatDate(dateString?: string): string {
    if (!dateString) return '';
    try {
        return new Date(dateString).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric'
        });
    } catch {
        return dateString;
    }
}

// Calculate days between dates
function getDayCount(arrival?: string, departure?: string): number | null {
    if (!arrival || !departure) return null;
    try {
        const start = new Date(arrival);
        const end = new Date(departure);
        return Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
    } catch {
        return null;
    }
}

// Individual sortable stop item
function SortableStopItem({
    stop,
    index,
    isFirst,
    isLast,
    isDragging,
    onEdit,
    onDelete,
    onClick
}: {
    stop: TripStop;
    index: number;
    isFirst: boolean;
    isLast: boolean;
    isDragging?: boolean;
    onEdit?: () => void;
    onDelete?: () => void;
    onClick?: () => void;
}) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging: isItemDragging,
    } = useSortable({ id: stop.id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
    };

    const days = getDayCount(stop.arrival_date, stop.departure_date);
    const [showMenu, setShowMenu] = useState(false);

    return (
        <motion.div
            ref={setNodeRef}
            style={style}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: isItemDragging ? 0.5 : 1, y: 0 }}
            exit={{ opacity: 0, x: -100 }}
            className={`
                relative bg-white rounded-xl border-2 transition-all duration-200
                ${isItemDragging ? 'border-blue-400 shadow-xl scale-105 z-50' : 'border-gray-100 hover:border-blue-200'}
                ${isDragging ? 'cursor-grabbing' : ''}
            `}
        >
            {/* Connection line to next stop */}
            {!isLast && (
                <div className="absolute left-8 -bottom-6 w-0.5 h-6 bg-gradient-to-b from-blue-300 to-blue-100" />
            )}

            <div className="flex items-stretch">
                {/* Drag handle */}
                <div
                    {...attributes}
                    {...listeners}
                    className={`
                        flex items-center justify-center w-12 rounded-l-xl cursor-grab
                        ${isFirst ? 'bg-green-50' : isLast ? 'bg-red-50' : 'bg-blue-50'}
                        hover:bg-opacity-80 transition-colors
                    `}
                >
                    <GripVertical className={`
                        w-5 h-5
                        ${isFirst ? 'text-green-400' : isLast ? 'text-red-400' : 'text-blue-400'}
                    `} />
                </div>

                {/* Stop content */}
                <div
                    className="flex-1 p-4 cursor-pointer hover:bg-gray-50 transition-colors"
                    onClick={onClick}
                >
                    <div className="flex items-start gap-4">
                        {/* Stop number badge */}
                        <div className={`
                            w-10 h-10 rounded-full flex items-center justify-center text-white font-bold shrink-0
                            ${isFirst ? 'bg-green-500' : isLast ? 'bg-red-500' : 'bg-blue-500'}
                        `}>
                            {index + 1}
                        </div>

                        {/* City info */}
                        <div className="flex-1 min-w-0">
                            <h3 className="font-semibold text-gray-900 text-lg truncate">
                                {stop.city_name}
                            </h3>
                            {stop.country_name && (
                                <p className="text-sm text-gray-500 flex items-center gap-1">
                                    <MapPin className="w-3 h-3" />
                                    {stop.country_name}
                                </p>
                            )}

                            {/* Dates */}
                            {(stop.arrival_date || stop.departure_date) && (
                                <div className="flex items-center gap-2 mt-2 text-sm text-gray-600">
                                    <Calendar className="w-4 h-4 text-gray-400" />
                                    <span>{formatDate(stop.arrival_date)}</span>
                                    {stop.departure_date && stop.arrival_date !== stop.departure_date && (
                                        <>
                                            <ChevronRight className="w-3 h-3 text-gray-300" />
                                            <span>{formatDate(stop.departure_date)}</span>
                                        </>
                                    )}
                                    {days && (
                                        <span className="ml-2 px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">
                                            {days} {days === 1 ? 'day' : 'days'}
                                        </span>
                                    )}
                                </div>
                            )}

                            {/* Accommodation */}
                            {stop.accommodation_name && (
                                <p className="mt-1 text-sm text-gray-500 truncate">
                                    🏨 {stop.accommodation_name}
                                </p>
                            )}
                        </div>

                        {/* City image */}
                        {stop.city_image && (
                            <img
                                src={stop.city_image}
                                alt={stop.city_name}
                                className="w-16 h-16 rounded-lg object-cover shrink-0"
                            />
                        )}
                    </div>
                </div>

                {/* Actions menu */}
                <div className="relative flex items-center px-2">
                    <button
                        onClick={() => setShowMenu(!showMenu)}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                        <MoreVertical className="w-5 h-5 text-gray-400" />
                    </button>

                    <AnimatePresence>
                        {showMenu && (
                            <motion.div
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.9 }}
                                className="absolute right-full top-1/2 -translate-y-1/2 mr-2 bg-white rounded-lg shadow-lg border border-gray-100 overflow-hidden z-10"
                            >
                                <button
                                    onClick={() => { onEdit?.(); setShowMenu(false); }}
                                    className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 w-full"
                                >
                                    <Edit className="w-4 h-4" />
                                    Edit
                                </button>
                                <button
                                    onClick={() => { onDelete?.(); setShowMenu(false); }}
                                    className="flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 w-full"
                                >
                                    <Trash2 className="w-4 h-4" />
                                    Remove
                                </button>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>

            {/* Status badges */}
            <div className="absolute -top-2 -right-2">
                {isFirst && (
                    <span className="px-2 py-0.5 bg-green-500 text-white text-xs font-medium rounded-full shadow-sm">
                        Start
                    </span>
                )}
                {isLast && (
                    <span className="px-2 py-0.5 bg-red-500 text-white text-xs font-medium rounded-full shadow-sm">
                        End
                    </span>
                )}
            </div>
        </motion.div>
    );
}

// Drag overlay item (shown while dragging)
function DragOverlayItem({ stop, index }: { stop: TripStop; index: number }) {
    const days = getDayCount(stop.arrival_date, stop.departure_date);

    return (
        <div className="bg-white rounded-xl border-2 border-blue-400 shadow-2xl p-4 w-full max-w-md">
            <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-white font-bold">
                    {index + 1}
                </div>
                <div>
                    <h3 className="font-semibold text-gray-900">{stop.city_name}</h3>
                    {stop.country_name && (
                        <p className="text-sm text-gray-500">{stop.country_name}</p>
                    )}
                    {days && (
                        <span className="text-xs text-blue-600">{days} days</span>
                    )}
                </div>
            </div>
        </div>
    );
}

export function SortableStopList({
    stops,
    onReorder,
    onStopClick,
    onStopEdit,
    onStopDelete,
    isLoading = false
}: SortableStopListProps) {
    const [items, setItems] = useState(stops);
    const [activeId, setActiveId] = useState<number | null>(null);
    const [isSaving, setIsSaving] = useState(false);

    // Update local state when props change
    React.useEffect(() => {
        setItems(stops);
    }, [stops]);

    // Sensors for drag detection
    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 8, // 8px movement required to start drag
            },
        }),
        useSensor(KeyboardSensor)
    );

    // Handle drag start
    const handleDragStart = useCallback((event: DragStartEvent) => {
        setActiveId(event.active.id as number);
    }, []);

    // Handle drag end - reorder and save
    const handleDragEnd = useCallback(async (event: DragEndEvent) => {
        const { active, over } = event;
        setActiveId(null);

        if (!over || active.id === over.id) return;

        // Find indices
        const oldIndex = items.findIndex(item => item.id === active.id);
        const newIndex = items.findIndex(item => item.id === over.id);

        if (oldIndex === -1 || newIndex === -1) return;

        // Optimistically update UI
        const newItems = arrayMove(items, oldIndex, newIndex);
        setItems(newItems);

        // Build new order array
        const newOrder = newItems.map((item, index) => ({
            stopId: item.id,
            orderIndex: index + 1
        }));

        // Save to backend
        setIsSaving(true);
        try {
            await onReorder(newOrder);
        } catch (error) {
            // Revert on error
            setItems(stops);
            console.error('Failed to reorder stops:', error);
        } finally {
            setIsSaving(false);
        }
    }, [items, stops, onReorder]);

    // Find active item for overlay
    const activeItem = activeId ? items.find(item => item.id === activeId) : null;
    const activeIndex = activeId ? items.findIndex(item => item.id === activeId) : -1;

    if (items.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-12 text-center">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4">
                    <MapPin className="w-8 h-8 text-blue-500" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No stops yet</h3>
                <p className="text-gray-500 max-w-sm">
                    Add cities to your trip to start building your itinerary
                </p>
            </div>
        );
    }

    return (
        <div className={`relative ${isLoading || isSaving ? 'opacity-60 pointer-events-none' : ''}`}>
            {/* Saving indicator */}
            {isSaving && (
                <div className="absolute inset-0 flex items-center justify-center z-10">
                    <div className="bg-white/90 backdrop-blur-sm rounded-lg px-4 py-2 shadow-lg flex items-center gap-2">
                        <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                        <span className="text-sm text-gray-600">Saving order...</span>
                    </div>
                </div>
            )}

            <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragStart={handleDragStart}
                onDragEnd={handleDragEnd}
            >
                <SortableContext items={items.map(i => i.id)} strategy={verticalListSortingStrategy}>
                    <div className="space-y-6">
                        <AnimatePresence>
                            {items.map((stop, index) => (
                                <SortableStopItem
                                    key={stop.id}
                                    stop={stop}
                                    index={index}
                                    isFirst={index === 0}
                                    isLast={index === items.length - 1}
                                    isDragging={activeId !== null}
                                    onEdit={() => onStopEdit?.(stop)}
                                    onDelete={() => onStopDelete?.(stop.id)}
                                    onClick={() => onStopClick?.(stop)}
                                />
                            ))}
                        </AnimatePresence>
                    </div>
                </SortableContext>

                {/* Drag overlay - shows dragged item */}
                <DragOverlay>
                    {activeItem ? (
                        <DragOverlayItem stop={activeItem} index={activeIndex} />
                    ) : null}
                </DragOverlay>
            </DndContext>

            {/* Instructions */}
            <p className="text-center text-xs text-gray-400 mt-6">
                💡 Drag stops to reorder your itinerary
            </p>
        </div>
    );
}

export default SortableStopList;
