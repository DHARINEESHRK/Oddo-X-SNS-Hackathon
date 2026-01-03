import { motion } from 'motion/react';
import {
    Users,
    MapPin,
    Calendar,
    TrendingUp,
    Eye,
    ArrowUpRight,
    ArrowDownRight,
    MoreVertical,
    Download,
    Filter
} from 'lucide-react';
import styles from './AdminDashboard.module.css';

interface AdminDashboardProps {
    onNavigate: (screen: any) => void;
}

const statsCards = [
    {
        title: 'Total Users',
        value: '24,589',
        change: '+12.5%',
        trend: 'up',
        icon: Users,
        color: 'maroon'
    },
    {
        title: 'Active Trips',
        value: '1,847',
        change: '+8.2%',
        trend: 'up',
        icon: MapPin,
        color: 'gold'
    },
    {
        title: 'Temples Listed',
        value: '2,456',
        change: '+4.1%',
        trend: 'up',
        icon: Eye,
        color: 'bronze'
    },
    {
        title: 'Bookings Today',
        value: '342',
        change: '-2.3%',
        trend: 'down',
        icon: Calendar,
        color: 'sandstone'
    },
];

const recentActivity = [
    { type: 'user', action: 'New user registered', name: 'Priya Menon', time: '2 mins ago' },
    { type: 'trip', action: 'Trip created', name: 'South India Pilgrimage', time: '15 mins ago' },
    { type: 'review', action: 'New review posted', name: 'Brihadeeswara Temple', time: '32 mins ago' },
    { type: 'booking', action: 'Booking confirmed', name: 'Varanasi Package', time: '1 hour ago' },
    { type: 'user', action: 'Profile updated', name: 'Rahul Sharma', time: '2 hours ago' },
];

const topTemples = [
    { rank: 1, name: 'Golden Temple, Amritsar', visits: 15420, growth: 18.5 },
    { rank: 2, name: 'Kashi Vishwanath, Varanasi', visits: 12850, growth: 12.3 },
    { rank: 3, name: 'Tirupati Balaji', visits: 11230, growth: 8.7 },
    { rank: 4, name: 'Meenakshi Temple, Madurai', visits: 9870, growth: 15.2 },
    { rank: 5, name: 'Jagannath Temple, Puri', visits: 8540, growth: 6.1 },
];

const monthlyData = [
    { month: 'Jul', value: 65 },
    { month: 'Aug', value: 78 },
    { month: 'Sep', value: 82 },
    { month: 'Oct', value: 95 },
    { month: 'Nov', value: 88 },
    { month: 'Dec', value: 100 },
];

export function AdminDashboard({ onNavigate }: AdminDashboardProps) {
    return (
        <div className={styles.container}>
            {/* Header */}
            <motion.div
                className={styles.header}
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
            >
                <div>
                    <span className={styles.pageTag}>✦ Admin Panel</span>
                    <h1 className={styles.pageTitle}>Dashboard Overview</h1>
                </div>
                <div className={styles.headerActions}>
                    <button className={styles.filterButton}>
                        <Filter size={18} />
                        Filter
                    </button>
                    <motion.button
                        className={styles.exportButton}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                    >
                        <Download size={18} />
                        Export Report
                    </motion.button>
                </div>
            </motion.div>

            {/* Stats Grid */}
            <motion.div
                className={styles.statsGrid}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
            >
                {statsCards.map((stat, index) => (
                    <motion.div
                        key={stat.title}
                        className={`${styles.statCard} ${styles[stat.color]}`}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 + index * 0.05 }}
                        whileHover={{ y: -4 }}
                    >
                        <div className={styles.statIcon}>
                            <stat.icon size={24} />
                        </div>
                        <div className={styles.statInfo}>
                            <span className={styles.statTitle}>{stat.title}</span>
                            <span className={styles.statValue}>{stat.value}</span>
                        </div>
                        <div className={`${styles.statChange} ${stat.trend === 'up' ? styles.up : styles.down}`}>
                            {stat.trend === 'up' ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
                            {stat.change}
                        </div>
                    </motion.div>
                ))}
            </motion.div>

            <div className={styles.contentGrid}>
                {/* Chart Section */}
                <motion.div
                    className={styles.chartCard}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 }}
                >
                    <div className={styles.cardHeader}>
                        <h2 className={styles.cardTitle}>User Growth</h2>
                        <button className={styles.cardAction}>
                            <MoreVertical size={18} />
                        </button>
                    </div>

                    {/* Simple Bar Chart */}
                    <div className={styles.chart}>
                        <div className={styles.chartBars}>
                            {monthlyData.map((data, index) => (
                                <motion.div
                                    key={data.month}
                                    className={styles.barContainer}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ delay: 0.3 + index * 0.05 }}
                                >
                                    <motion.div
                                        className={styles.bar}
                                        initial={{ height: 0 }}
                                        animate={{ height: `${data.value}%` }}
                                        transition={{ delay: 0.4 + index * 0.05, duration: 0.5 }}
                                    ></motion.div>
                                    <span className={styles.barLabel}>{data.month}</span>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </motion.div>

                {/* Top Temples */}
                <motion.div
                    className={styles.tableCard}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 }}
                >
                    <div className={styles.cardHeader}>
                        <h2 className={styles.cardTitle}>Top Performing Temples</h2>
                        <button className={styles.cardAction}>
                            <MoreVertical size={18} />
                        </button>
                    </div>

                    <div className={styles.tableContainer}>
                        <table className={styles.table}>
                            <thead>
                                <tr>
                                    <th>#</th>
                                    <th>Temple</th>
                                    <th>Visits</th>
                                    <th>Growth</th>
                                </tr>
                            </thead>
                            <tbody>
                                {topTemples.map((temple, index) => (
                                    <motion.tr
                                        key={temple.rank}
                                        initial={{ opacity: 0, x: 20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: 0.4 + index * 0.05 }}
                                    >
                                        <td className={styles.rankCell}>{temple.rank}</td>
                                        <td className={styles.nameCell}>{temple.name}</td>
                                        <td className={styles.visitsCell}>{temple.visits.toLocaleString()}</td>
                                        <td className={styles.growthCell}>
                                            <span className={styles.growthBadge}>
                                                <TrendingUp size={12} />
                                                {temple.growth}%
                                            </span>
                                        </td>
                                    </motion.tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </motion.div>
            </div>

            {/* Recent Activity */}
            <motion.div
                className={styles.activityCard}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
            >
                <div className={styles.cardHeader}>
                    <h2 className={styles.cardTitle}>Recent Activity</h2>
                    <button className={styles.viewAllButton}>View All</button>
                </div>

                <div className={styles.activityList}>
                    {recentActivity.map((activity, index) => (
                        <motion.div
                            key={index}
                            className={styles.activityItem}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.5 + index * 0.05 }}
                        >
                            <div className={`${styles.activityIcon} ${styles[activity.type]}`}>
                                {activity.type === 'user' && <Users size={16} />}
                                {activity.type === 'trip' && <MapPin size={16} />}
                                {activity.type === 'review' && <Eye size={16} />}
                                {activity.type === 'booking' && <Calendar size={16} />}
                            </div>
                            <div className={styles.activityContent}>
                                <span className={styles.activityAction}>{activity.action}</span>
                                <span className={styles.activityName}>{activity.name}</span>
                            </div>
                            <span className={styles.activityTime}>{activity.time}</span>
                        </motion.div>
                    ))}
                </div>
            </motion.div>
        </div>
    );
}
