import { useState } from 'react';
import { motion } from 'motion/react';
import {
    Search,
    MapPin,
    Star,
    Filter,
    SlidersHorizontal,
    X,
    ChevronDown,
    Heart
} from 'lucide-react';
import styles from './SearchPage.module.css';

interface SearchPageProps {
    onNavigate: (screen: any) => void;
}

const filters = [
    { id: 'all', label: 'All' },
    { id: 'heritage', label: 'UNESCO Heritage' },
    { id: 'ancient', label: 'Ancient Temples' },
    { id: 'shiva', label: 'Shiva Temples' },
    { id: 'vishnu', label: 'Vishnu Temples' },
    { id: 'jyotirlinga', label: 'Jyotirlingas' },
];

const searchResults = [
    {
        id: 1,
        name: 'Brihadeeswara Temple',
        location: 'Thanjavur, Tamil Nadu',
        image: 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?w=600&q=80',
        rating: 4.9,
        reviews: 2840,
        category: 'UNESCO Heritage',
        description: 'One of the largest South Indian temples and an exemplary example of Dravidian architecture.',
        highlights: ['1000+ years old', 'Chola Dynasty', 'Granite Structure'],
        saved: false,
    },
    {
        id: 2,
        name: 'Meenakshi Amman Temple',
        location: 'Madurai, Tamil Nadu',
        image: 'https://images.unsplash.com/photo-1621427637753-6efb23f23b03?w=600&q=80',
        rating: 4.8,
        reviews: 3210,
        category: 'Historic Temple',
        description: 'Historic Hindu temple dedicated to Meenakshi and Lord Sundareswarar.',
        highlights: ['14 Gopurams', 'Thousand Pillar Hall', 'Golden Lotus Tank'],
        saved: true,
    },
    {
        id: 3,
        name: 'Konark Sun Temple',
        location: 'Konark, Odisha',
        image: 'https://images.unsplash.com/photo-1600100397608-2fe41e239fcc?w=600&q=80',
        rating: 4.7,
        reviews: 1890,
        category: 'UNESCO Heritage',
        description: '13th-century Sun temple in the shape of a giant chariot with intricately carved stone wheels.',
        highlights: ['Chariot Architecture', 'Stone Carvings', 'Narasimhadeva I'],
        saved: false,
    },
    {
        id: 4,
        name: 'Kashi Vishwanath Temple',
        location: 'Varanasi, Uttar Pradesh',
        image: 'https://images.unsplash.com/photo-1561361513-2d000a50f0dc?w=600&q=80',
        rating: 4.9,
        reviews: 5620,
        category: 'Jyotirlinga',
        description: 'One of the most famous Hindu temples dedicated to Lord Shiva.',
        highlights: ['Jyotirlinga', 'Holy Ganga', 'Gold Dome'],
        saved: true,
    },
];

export function SearchPage({ onNavigate }: SearchPageProps) {
    const [searchQuery, setSearchQuery] = useState('');
    const [activeFilter, setActiveFilter] = useState('all');
    const [showFilters, setShowFilters] = useState(false);
    const [savedTemples, setSavedTemples] = useState<number[]>([2, 4]);

    const toggleSave = (id: number) => {
        setSavedTemples(prev =>
            prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
        );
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
                    <span className={styles.pageTag}>✦ Explore Sacred Sites</span>
                    <h1 className={styles.pageTitle}>Discover Temples</h1>
                </div>
            </motion.div>

            {/* Search Bar */}
            <motion.div
                className={styles.searchContainer}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
            >
                <div className={styles.searchBar}>
                    <Search className={styles.searchIcon} size={20} />
                    <input
                        type="text"
                        placeholder="Search temples, cities, or experiences..."
                        className={styles.searchInput}
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                    {searchQuery && (
                        <button
                            className={styles.clearButton}
                            onClick={() => setSearchQuery('')}
                        >
                            <X size={18} />
                        </button>
                    )}
                </div>
                <motion.button
                    className={styles.filterButton}
                    onClick={() => setShowFilters(!showFilters)}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                >
                    <SlidersHorizontal size={18} />
                    Filters
                    <ChevronDown size={16} className={showFilters ? styles.rotated : ''} />
                </motion.button>
            </motion.div>

            {/* Filter Pills */}
            <motion.div
                className={styles.filterPills}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
            >
                {filters.map((filter) => (
                    <motion.button
                        key={filter.id}
                        className={`${styles.filterPill} ${activeFilter === filter.id ? styles.filterPillActive : ''}`}
                        onClick={() => setActiveFilter(filter.id)}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                    >
                        {filter.label}
                    </motion.button>
                ))}
            </motion.div>

            {/* Results Count */}
            <motion.div
                className={styles.resultsInfo}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
            >
                <span className={styles.resultsCount}>
                    Showing <strong>{searchResults.length}</strong> sacred sites
                </span>
                <select className={styles.sortSelect}>
                    <option>Most Popular</option>
                    <option>Highest Rated</option>
                    <option>Nearest</option>
                    <option>Recently Added</option>
                </select>
            </motion.div>

            {/* Search Results */}
            <div className={styles.resultsGrid}>
                {searchResults.map((temple, index) => (
                    <motion.div
                        key={temple.id}
                        className={styles.resultCard}
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 + 0.3 }}
                        whileHover={{ y: -4, boxShadow: 'var(--shadow-lg)' }}
                    >
                        {/* Image */}
                        <div className={styles.cardImage}>
                            <img src={temple.image} alt={temple.name} />
                            <div className={styles.cardOverlay}></div>
                            <span className={styles.categoryBadge}>{temple.category}</span>
                            <motion.button
                                className={`${styles.saveButton} ${savedTemples.includes(temple.id) ? styles.saved : ''}`}
                                onClick={() => toggleSave(temple.id)}
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                            >
                                <Heart size={18} fill={savedTemples.includes(temple.id) ? 'currentColor' : 'none'} />
                            </motion.button>
                        </div>

                        {/* Content */}
                        <div className={styles.cardContent}>
                            <h3 className={styles.templeName}>{temple.name}</h3>
                            <div className={styles.templeLocation}>
                                <MapPin size={14} />
                                {temple.location}
                            </div>
                            <p className={styles.templeDescription}>{temple.description}</p>

                            {/* Highlights */}
                            <div className={styles.highlights}>
                                {temple.highlights.map((highlight) => (
                                    <span key={highlight} className={styles.highlight}>
                                        {highlight}
                                    </span>
                                ))}
                            </div>

                            {/* Footer */}
                            <div className={styles.cardFooter}>
                                <div className={styles.rating}>
                                    <Star size={14} className={styles.starIcon} />
                                    <span className={styles.ratingValue}>{temple.rating}</span>
                                    <span className={styles.reviewCount}>({temple.reviews})</span>
                                </div>
                                <motion.button
                                    className={styles.exploreButton}
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                >
                                    Explore
                                </motion.button>
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Load More */}
            <motion.div
                className={styles.loadMore}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.8 }}
            >
                <motion.button
                    className={styles.loadMoreButton}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                >
                    Load More Temples
                </motion.button>
            </motion.div>
        </div>
    );
}
