import { motion } from 'motion/react';
import { Search, MapPin, Calendar, Star, ArrowRight, ChevronRight, Compass } from 'lucide-react';
import styles from './HomePage.module.css';

interface HomePageProps {
    onNavigate: (screen: any) => void;
    userName: string;
}

const featuredTemples = [
    {
        id: 1,
        name: 'Brihadeeswara Temple',
        location: 'Thanjavur, Tamil Nadu',
        image: 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?w=600&q=80',
        rating: 4.9,
        reviews: 2840,
        category: 'UNESCO Heritage'
    },
    {
        id: 2,
        name: 'Meenakshi Temple',
        location: 'Madurai, Tamil Nadu',
        image: 'https://images.unsplash.com/photo-1621427637753-6efb23f23b03?w=600&q=80',
        rating: 4.8,
        reviews: 3210,
        category: 'Dravidian Marvel'
    },
    {
        id: 3,
        name: 'Golden Temple',
        location: 'Amritsar, Punjab',
        image: 'https://images.unsplash.com/photo-1514222134-b57cbb8ce073?w=600&q=80',
        rating: 4.9,
        reviews: 5420,
        category: 'Most Visited'
    },
    {
        id: 4,
        name: 'Konark Sun Temple',
        location: 'Konark, Odisha',
        image: 'https://images.unsplash.com/photo-1600100397608-2fe41e239fcc?w=600&q=80',
        rating: 4.7,
        reviews: 1890,
        category: 'UNESCO Heritage'
    },
];

const popularDestinations = [
    { name: 'Varanasi', temples: 84, image: 'https://images.unsplash.com/photo-1561361513-2d000a50f0dc?w=400&q=80' },
    { name: 'Tirupati', temples: 12, image: 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=400&q=80' },
    { name: 'Rishikesh', temples: 45, image: 'https://images.unsplash.com/photo-1593019678290-bc67ebce71f0?w=400&q=80' },
    { name: 'Haridwar', temples: 52, image: 'https://images.unsplash.com/photo-1534308143481-c55f00be8bd7?w=400&q=80' },
];

export function HomePage({ onNavigate, userName }: HomePageProps) {
    return (
        <div className={styles.container}>
            {/* Hero Section */}
            <section className={styles.hero}>
                <div className={styles.heroBackground}>
                    <div className={styles.heroOverlay}></div>
                    <div className={styles.heroPattern}></div>
                </div>

                <div className={styles.heroContent}>
                    <motion.div
                        className={styles.heroTextContainer}
                        initial={{ opacity: 0, y: 40 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, delay: 0.2 }}
                    >
                        <span className={styles.heroTagline}>✦ Your Journey Awaits ✦</span>
                        <h1 className={styles.heroTitle}>
                            Explore the World's <br />
                            <span className={styles.heroTitleAccent}>Amazing Destinations</span>
                        </h1>
                        <p className={styles.heroSubtitle}>
                            Plan your personalized journey with curated itineraries,
                            amazing experiences, and seamless travel planning.
                        </p>
                    </motion.div>

                    {/* Search Bar */}
                    <motion.div
                        className={styles.searchContainer}
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.5 }}
                    >
                        <div className={styles.searchBar}>
                            <div className={styles.searchField}>
                                <MapPin className={styles.searchIcon} size={20} />
                                <input
                                    type="text"
                                    placeholder="Where do you want to go?"
                                    className={styles.searchInput}
                                />
                            </div>
                            <div className={styles.searchDivider}></div>
                            <div className={styles.searchField}>
                                <Calendar className={styles.searchIcon} size={20} />
                                <input
                                    type="text"
                                    placeholder="When?"
                                    className={styles.searchInput}
                                />
                            </div>
                            <motion.button
                                className={styles.searchButton}
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                onClick={() => onNavigate('search')}
                            >
                                <Search size={20} />
                                <span>Search</span>
                            </motion.button>
                        </div>

                        <div className={styles.quickLinks}>
                            <span className={styles.quickLabel}>Popular:</span>
                            {['Varanasi', 'Tirupati', 'Rishikesh', 'Haridwar'].map((place) => (
                                <button key={place} className={styles.quickLink}>
                                    {place}
                                </button>
                            ))}
                        </div>
                    </motion.div>
                </div>

                {/* Scroll Indicator */}
                <motion.div
                    className={styles.scrollIndicator}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 1.2 }}
                >
                    <span>Scroll to explore</span>
                    <div className={styles.scrollLine}></div>
                </motion.div>
            </section>

            {/* Featured Temples Section */}
            <section className={styles.section}>
                <div className={styles.sectionHeader}>
                    <div>
                        <motion.span
                            className={styles.sectionTag}
                            initial={{ opacity: 0, x: -20 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                        >
                            ✦ Featured Destinations
                        </motion.span>
                        <motion.h2
                            className={styles.sectionTitle}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                        >
                            Top Places to Visit
                        </motion.h2>
                    </div>
                    <motion.button
                        className={styles.viewAllButton}
                        whileHover={{ x: 5 }}
                        onClick={() => onNavigate('search')}
                    >
                        View All <ChevronRight size={18} />
                    </motion.button>
                </div>

                <div className={styles.templeGrid}>
                    {featuredTemples.map((temple, index) => (
                        <motion.div
                            key={temple.id}
                            className={styles.templeCard}
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: index * 0.1 }}
                            whileHover={{ y: -8, boxShadow: 'var(--shadow-xl)' }}
                        >
                            <div className={styles.templeImageContainer}>
                                <img src={temple.image} alt={temple.name} className={styles.templeImage} />
                                <div className={styles.templeCategory}>{temple.category}</div>
                                <div className={styles.templeImageOverlay}></div>
                            </div>
                            <div className={styles.templeInfo}>
                                <h3 className={styles.templeName}>{temple.name}</h3>
                                <p className={styles.templeLocation}>
                                    <MapPin size={14} />
                                    {temple.location}
                                </p>
                                <div className={styles.templeRating}>
                                    <Star size={14} className={styles.starIcon} />
                                    <span className={styles.ratingValue}>{temple.rating}</span>
                                    <span className={styles.reviewCount}>({temple.reviews} reviews)</span>
                                </div>
                            </div>
                            <motion.button
                                className={styles.templeButton}
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                            >
                                Explore <ArrowRight size={16} />
                            </motion.button>
                        </motion.div>
                    ))}
                </div>
            </section>

            {/* Popular Destinations */}
            <section className={`${styles.section} ${styles.destinationsSection}`}>
                <div className={styles.sectionHeader}>
                    <div>
                        <motion.span
                            className={styles.sectionTag}
                            initial={{ opacity: 0, x: -20 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                        >
                            ✦ Popular Destinations
                        </motion.span>
                        <motion.h2
                            className={styles.sectionTitle}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                        >
                            Popular Cities to Explore
                        </motion.h2>
                    </div>
                </div>

                <div className={styles.destinationsGrid}>
                    {popularDestinations.map((dest, index) => (
                        <motion.div
                            key={dest.name}
                            className={styles.destinationCard}
                            initial={{ opacity: 0, scale: 0.9 }}
                            whileInView={{ opacity: 1, scale: 1 }}
                            viewport={{ once: true }}
                            transition={{ delay: index * 0.1 }}
                            whileHover={{ scale: 1.03 }}
                        >
                            <img src={dest.image} alt={dest.name} className={styles.destinationImage} />
                            <div className={styles.destinationOverlay}></div>
                            <div className={styles.destinationInfo}>
                                <h3 className={styles.destinationName}>{dest.name}</h3>
                                <p className={styles.destinationCount}>{dest.temples} Temples</p>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </section>

            {/* CTA Section */}
            <section className={styles.ctaSection}>
                <motion.div
                    className={styles.ctaContent}
                    initial={{ opacity: 0, y: 40 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                >
                    <Compass className={styles.ctaIcon} size={48} />
                    <h2 className={styles.ctaTitle}>Ready to Begin Your Adventure?</h2>
                    <p className={styles.ctaSubtitle}>
                        Create your personalized travel itinerary with our intelligent trip planner.
                    </p>
                    <motion.button
                        className={styles.ctaButton}
                        whileHover={{ scale: 1.03, boxShadow: 'var(--shadow-gold)' }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => onNavigate('create-trip')}
                    >
                        Plan Your Trip <ArrowRight size={18} />
                    </motion.button>
                </motion.div>
            </section>

            {/* Footer */}
            <footer className={styles.footer}>
                <div className={styles.footerContent}>
                    <div className={styles.footerBrand}>
                        <span className={styles.footerLogo}>✦ GlobeTrotter</span>
                        <p className={styles.footerTagline}>Your personal travel companion</p>
                    </div>
                    <div className={styles.footerLinks}>
                        <a href="#">About</a>
                        <a href="#">Contact</a>
                        <a href="#">Privacy</a>
                        <a href="#">Terms</a>
                    </div>
                    <p className={styles.footerCopyright}>© 2026 GlobeTrotter. All rights reserved.</p>
                </div>
            </footer>
        </div>
    );
}
