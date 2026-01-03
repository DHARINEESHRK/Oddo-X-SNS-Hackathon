import { useState } from 'react';
import { motion } from 'motion/react';
import {
    ChevronLeft,
    ChevronRight,
    MapPin,
    CircleDot
} from 'lucide-react';
import styles from './CalendarPage.module.css';

interface CalendarPageProps {
    onNavigate: (screen: any) => void;
}

const tripEvents = [
    { date: '2026-01-15', title: 'South India Pilgrimage Start', color: 'maroon' },
    { date: '2026-01-16', title: 'Kanchipuram Visit', color: 'maroon' },
    { date: '2026-01-17', title: 'Mahabalipuram', color: 'maroon' },
    { date: '2026-01-18', title: 'Pondicherry', color: 'maroon' },
    { date: '2026-01-19', title: 'Chidambaram Temple', color: 'maroon' },
    { date: '2026-01-20', title: 'Return Journey', color: 'maroon' },
    { date: '2026-02-10', title: 'Varanasi Trip Start', color: 'gold' },
    { date: '2026-02-14', title: 'Varanasi Trip End', color: 'gold' },
];

const upcomingEvents = [
    { date: 'Jan 15', trip: 'South India Pilgrimage', location: 'Tamil Nadu', daysUntil: 12 },
    { date: 'Feb 10', trip: 'Varanasi Spiritual Journey', location: 'Uttar Pradesh', daysUntil: 38 },
    { date: 'Mar 5', trip: 'Golden Temple Darshan', location: 'Punjab', daysUntil: 61 },
];

export function CalendarPage({ onNavigate }: CalendarPageProps) {
    const [currentDate, setCurrentDate] = useState(new Date(2026, 0, 1));

    const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
    const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay();

    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'];
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    const goToPrevMonth = () => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
    };

    const goToNextMonth = () => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
    };

    const formatDateString = (day: number) => {
        const month = (currentDate.getMonth() + 1).toString().padStart(2, '0');
        const dayStr = day.toString().padStart(2, '0');
        return `${currentDate.getFullYear()}-${month}-${dayStr}`;
    };

    const getEventsForDay = (day: number) => {
        const dateStr = formatDateString(day);
        return tripEvents.filter(event => event.date === dateStr);
    };

    const isToday = (day: number) => {
        const today = new Date();
        return day === today.getDate() &&
            currentDate.getMonth() === today.getMonth() &&
            currentDate.getFullYear() === today.getFullYear();
    };

    const renderCalendarDays = () => {
        const days = [];

        // Empty cells for days before the first day of month
        for (let i = 0; i < firstDayOfMonth; i++) {
            days.push(<div key={`empty-${i}`} className={styles.emptyDay}></div>);
        }

        // Days of the month
        for (let day = 1; day <= daysInMonth; day++) {
            const events = getEventsForDay(day);
            const hasEvent = events.length > 0;

            days.push(
                <motion.div
                    key={day}
                    className={`${styles.day} ${isToday(day) ? styles.today : ''} ${hasEvent ? styles.hasEvent : ''}`}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                >
                    <span className={styles.dayNumber}>{day}</span>
                    {hasEvent && (
                        <div className={styles.eventIndicators}>
                            {events.map((event, idx) => (
                                <span
                                    key={idx}
                                    className={`${styles.eventDot} ${styles[event.color]}`}
                                    title={event.title}
                                ></span>
                            ))}
                        </div>
                    )}
                    {hasEvent && events.length === 1 && (
                        <span className={styles.eventTitle}>{events[0].title.split(' ').slice(0, 2).join(' ')}</span>
                    )}
                </motion.div>
            );
        }

        return days;
    };

    return (
        <div className={styles.container}>
            {/* Header */}
            <motion.div
                className={styles.header}
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
            >
                <div>
                    <span className={styles.pageTag}>✦ Travel Calendar</span>
                    <h1 className={styles.pageTitle}>Your Sacred Schedule</h1>
                </div>
            </motion.div>

            <div className={styles.content}>
                {/* Calendar */}
                <motion.div
                    className={styles.calendarCard}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 }}
                >
                    {/* Calendar Header */}
                    <div className={styles.calendarHeader}>
                        <motion.button
                            className={styles.navButton}
                            onClick={goToPrevMonth}
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                        >
                            <ChevronLeft size={20} />
                        </motion.button>
                        <h2 className={styles.monthYear}>
                            {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
                        </h2>
                        <motion.button
                            className={styles.navButton}
                            onClick={goToNextMonth}
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                        >
                            <ChevronRight size={20} />
                        </motion.button>
                    </div>

                    {/* Day Names */}
                    <div className={styles.dayNames}>
                        {dayNames.map(day => (
                            <div key={day} className={styles.dayName}>{day}</div>
                        ))}
                    </div>

                    {/* Calendar Grid */}
                    <div className={styles.calendarGrid}>
                        {renderCalendarDays()}
                    </div>

                    {/* Legend */}
                    <div className={styles.legend}>
                        <div className={styles.legendItem}>
                            <span className={`${styles.legendDot} ${styles.maroon}`}></span>
                            <span>Active Trip</span>
                        </div>
                        <div className={styles.legendItem}>
                            <span className={`${styles.legendDot} ${styles.gold}`}></span>
                            <span>Upcoming Trip</span>
                        </div>
                    </div>
                </motion.div>

                {/* Upcoming Events Sidebar */}
                <motion.div
                    className={styles.sidebar}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 }}
                >
                    <h3 className={styles.sidebarTitle}>Upcoming Journeys</h3>

                    <div className={styles.eventsList}>
                        {upcomingEvents.map((event, index) => (
                            <motion.div
                                key={index}
                                className={styles.eventCard}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.3 + index * 0.1 }}
                                whileHover={{ x: 4 }}
                            >
                                <div className={styles.eventDate}>
                                    <span className={styles.eventDay}>{event.date.split(' ')[1]}</span>
                                    <span className={styles.eventMonth}>{event.date.split(' ')[0]}</span>
                                </div>
                                <div className={styles.eventInfo}>
                                    <h4 className={styles.eventName}>{event.trip}</h4>
                                    <p className={styles.eventLocation}>
                                        <MapPin size={12} />
                                        {event.location}
                                    </p>
                                </div>
                                <div className={styles.daysUntil}>
                                    <span className={styles.daysNumber}>{event.daysUntil}</span>
                                    <span className={styles.daysLabel}>days</span>
                                </div>
                            </motion.div>
                        ))}
                    </div>

                    <motion.button
                        className={styles.planButton}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => onNavigate('create-trip')}
                    >
                        Plan New Journey
                    </motion.button>
                </motion.div>
            </div>
        </div>
    );
}
