/**
 * TripMap - Interactive Map Component for Travel Routes
 * Displays trip stops as markers connected by a polyline
 */
import React, { useMemo, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default marker icons in React-Leaflet
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: markerIcon2x,
    iconUrl: markerIcon,
    shadowUrl: markerShadow,
});

interface TripStop {
    id: number;
    order_index: number;
    city_name: string;
    country_name?: string;
    latitude: number;
    longitude: number;
    arrival_date?: string;
    departure_date?: string;
}

interface TripMapProps {
    stops: TripStop[];
    height?: string;
    showRoute?: boolean;
    onStopClick?: (stop: TripStop) => void;
    className?: string;
}

// Custom marker icons for different positions
const createCustomIcon = (index: number, isFirst: boolean, isLast: boolean) => {
    const color = isFirst ? '#10B981' : isLast ? '#EF4444' : '#3B82F6';
    const size = isFirst || isLast ? 40 : 32;

    return L.divIcon({
        className: 'custom-marker',
        html: `
            <div style="
                background: ${color};
                color: white;
                width: ${size}px;
                height: ${size}px;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                font-weight: bold;
                font-size: ${isFirst || isLast ? '16px' : '14px'};
                border: 3px solid white;
                box-shadow: 0 4px 12px rgba(0,0,0,0.3);
                transition: transform 0.2s;
            ">
                ${index + 1}
            </div>
        `,
        iconSize: [size, size],
        iconAnchor: [size / 2, size / 2],
        popupAnchor: [0, -size / 2],
    });
};

// Component to fit map bounds to markers
function FitBounds({ stops }: { stops: TripStop[] }) {
    const map = useMap();

    useEffect(() => {
        if (stops.length === 0) return;

        const bounds = L.latLngBounds(
            stops.map(stop => [stop.latitude, stop.longitude] as [number, number])
        );

        map.fitBounds(bounds, { padding: [50, 50], maxZoom: 12 });
    }, [stops, map]);

    return null;
}

// Animated route line
function AnimatedRoute({ positions }: { positions: [number, number][] }) {
    const map = useMap();
    const lineRef = useRef<L.Polyline | null>(null);

    useEffect(() => {
        if (positions.length < 2) return;

        // Create gradient polyline segments
        const gradient = positions.map((_, index) => {
            const progress = index / (positions.length - 1);
            const r = Math.round(59 + progress * (239 - 59));
            const g = Math.round(130 + progress * (68 - 130));
            const b = Math.round(246 + progress * (68 - 246));
            return `rgb(${r}, ${g}, ${b})`;
        });

        return () => {
            if (lineRef.current) {
                map.removeLayer(lineRef.current);
            }
        };
    }, [positions, map]);

    if (positions.length < 2) return null;

    return (
        <Polyline
            positions={positions}
            pathOptions={{
                color: '#3B82F6',
                weight: 4,
                opacity: 0.8,
                dashArray: '10, 10',
                lineCap: 'round',
                lineJoin: 'round'
            }}
        />
    );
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

// Calculate trip statistics
function calculateTripStats(stops: TripStop[]) {
    if (stops.length < 2) return null;

    let totalDistance = 0;

    for (let i = 0; i < stops.length - 1; i++) {
        const from = stops[i];
        const to = stops[i + 1];

        // Haversine formula for distance
        const R = 6371; // Earth's radius in km
        const dLat = (to.latitude - from.latitude) * Math.PI / 180;
        const dLon = (to.longitude - from.longitude) * Math.PI / 180;
        const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(from.latitude * Math.PI / 180) *
            Math.cos(to.latitude * Math.PI / 180) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        totalDistance += R * c;
    }

    return {
        totalDistance: Math.round(totalDistance),
        stopCount: stops.length
    };
}

export function TripMap({
    stops,
    height = '400px',
    showRoute = true,
    onStopClick,
    className = ''
}: TripMapProps) {
    // Sort stops by order_index
    const sortedStops = useMemo(() =>
        [...stops]
            .filter(s => s.latitude && s.longitude)
            .sort((a, b) => a.order_index - b.order_index),
        [stops]
    );

    // Calculate route positions
    const routePositions = useMemo(() =>
        sortedStops.map(stop => [stop.latitude, stop.longitude] as [number, number]),
        [sortedStops]
    );

    // Default center (world view)
    const defaultCenter: [number, number] = sortedStops.length > 0
        ? [sortedStops[0].latitude, sortedStops[0].longitude]
        : [20, 0];

    // Trip statistics
    const stats = useMemo(() => calculateTripStats(sortedStops), [sortedStops]);

    if (sortedStops.length === 0) {
        return (
            <div
                className={`flex items-center justify-center bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl ${className}`}
                style={{ height }}
            >
                <div className="text-center">
                    <div className="text-4xl mb-2">🗺️</div>
                    <p className="text-gray-500">Add stops to see your route on the map</p>
                </div>
            </div>
        );
    }

    return (
        <div className={`relative ${className}`}>
            {/* Trip Statistics Overlay */}
            {stats && (
                <div className="absolute top-4 left-4 z-[1000] bg-white/95 backdrop-blur-sm rounded-lg shadow-lg px-4 py-3">
                    <div className="flex items-center gap-4">
                        <div className="text-center">
                            <div className="text-2xl font-bold text-blue-600">{stats.stopCount}</div>
                            <div className="text-xs text-gray-500 uppercase tracking-wider">Cities</div>
                        </div>
                        <div className="h-8 w-px bg-gray-200" />
                        <div className="text-center">
                            <div className="text-2xl font-bold text-blue-600">{stats.totalDistance.toLocaleString()}</div>
                            <div className="text-xs text-gray-500 uppercase tracking-wider">km Total</div>
                        </div>
                    </div>
                </div>
            )}

            {/* Map Legend */}
            <div className="absolute bottom-4 left-4 z-[1000] bg-white/95 backdrop-blur-sm rounded-lg shadow-lg px-3 py-2">
                <div className="flex items-center gap-3 text-xs">
                    <div className="flex items-center gap-1">
                        <div className="w-3 h-3 rounded-full bg-green-500"></div>
                        <span>Start</span>
                    </div>
                    <div className="flex items-center gap-1">
                        <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                        <span>Stop</span>
                    </div>
                    <div className="flex items-center gap-1">
                        <div className="w-3 h-3 rounded-full bg-red-500"></div>
                        <span>End</span>
                    </div>
                </div>
            </div>

            <MapContainer
                center={defaultCenter}
                zoom={4}
                style={{ height, width: '100%', borderRadius: '12px' }}
                scrollWheelZoom={true}
            >
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                {/* Alternative tile layer for better aesthetics */}
                {/* 
                <TileLayer
                    attribution='&copy; <a href="https://carto.com/">CARTO</a>'
                    url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
                />
                */}

                {/* Route polyline */}
                {showRoute && routePositions.length >= 2 && (
                    <AnimatedRoute positions={routePositions} />
                )}

                {/* Stop markers */}
                {sortedStops.map((stop, index) => {
                    const isFirst = index === 0;
                    const isLast = index === sortedStops.length - 1;

                    return (
                        <Marker
                            key={stop.id}
                            position={[stop.latitude, stop.longitude]}
                            icon={createCustomIcon(index, isFirst, isLast)}
                            eventHandlers={{
                                click: () => onStopClick?.(stop)
                            }}
                        >
                            <Popup>
                                <div className="min-w-[200px]">
                                    <div className="flex items-center gap-2 mb-2">
                                        <span className={`
                                            w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-bold
                                            ${isFirst ? 'bg-green-500' : isLast ? 'bg-red-500' : 'bg-blue-500'}
                                        `}>
                                            {index + 1}
                                        </span>
                                        <div>
                                            <h3 className="font-semibold text-gray-900">{stop.city_name}</h3>
                                            {stop.country_name && (
                                                <p className="text-xs text-gray-500">{stop.country_name}</p>
                                            )}
                                        </div>
                                    </div>

                                    {(stop.arrival_date || stop.departure_date) && (
                                        <div className="text-sm text-gray-600 pt-2 border-t border-gray-100">
                                            📅 {formatDate(stop.arrival_date)}
                                            {stop.departure_date && ` - ${formatDate(stop.departure_date)}`}
                                        </div>
                                    )}

                                    <div className="text-xs text-gray-400 mt-1">
                                        {isFirst ? '🚀 Starting point' : isLast ? '🏁 Final destination' : `Stop ${index + 1}`}
                                    </div>
                                </div>
                            </Popup>
                        </Marker>
                    );
                })}

                {/* Fit bounds to markers */}
                <FitBounds stops={sortedStops} />
            </MapContainer>
        </div>
    );
}

export default TripMap;
