import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
    Home,
    Search,
    Map,
    Calendar,
    User,
    MessageCircle,
    LogOut,
    Menu,
    X,
    Globe,
    PlusCircle,
    LayoutDashboard
} from 'lucide-react';
import styles from './Navigation.module.css';

interface NavigationProps {
    currentScreen: string;
    onNavigate: (screen: any) => void;
    userName: string;
    onLogout: () => void;
}

export function Navigation({ currentScreen, onNavigate, userName, onLogout }: NavigationProps) {
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);

    const navItems = [
        { id: 'home', label: 'Home', icon: Home },
        { id: 'search', label: 'Explore', icon: Search },
        { id: 'create-trip', label: 'Plan Trip', icon: PlusCircle },
        { id: 'my-trips', label: 'My Trips', icon: Map },
        { id: 'calendar', label: 'Calendar', icon: Calendar },
        { id: 'community', label: 'Community', icon: MessageCircle },
    ];

    return (
        <>
            <motion.nav
                className={styles.navbar}
                initial={{ y: -80 }}
                animate={{ y: 0 }}
                transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
            >
                <div className={styles.navContainer}>
                    {/* Logo */}
                    <motion.div
                        className={styles.logo}
                        whileHover={{ scale: 1.02 }}
                        onClick={() => onNavigate('home')}
                    >
                        <div className={styles.logoIcon}>
                            <Globe size={20} />
                        </div>
                        <span className={styles.logoText}>GlobeTrotter</span>
                    </motion.div>

                    {/* Desktop Navigation */}
                    <div className={styles.navLinks}>
                        {navItems.map((item) => (
                            <motion.button
                                key={item.id}
                                className={`${styles.navLink} ${currentScreen === item.id ? styles.navLinkActive : ''}`}
                                onClick={() => onNavigate(item.id)}
                                whileHover={{ y: -2 }}
                                whileTap={{ scale: 0.95 }}
                            >
                                <item.icon size={18} />
                                <span>{item.label}</span>
                                {currentScreen === item.id && (
                                    <motion.div
                                        className={styles.activeIndicator}
                                        layoutId="activeIndicator"
                                    />
                                )}
                            </motion.button>
                        ))}
                    </div>

                    {/* Profile Section */}
                    <div className={styles.profileSection}>
                        {/* Admin Link */}
                        <motion.button
                            className={styles.adminLink}
                            onClick={() => onNavigate('admin')}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                        >
                            <LayoutDashboard size={18} />
                        </motion.button>

                        {/* Profile Dropdown */}
                        <div className={styles.profileWrapper}>
                            <motion.button
                                className={styles.profileButton}
                                onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}
                                whileHover={{ scale: 1.02 }}
                            >
                                <div className={styles.avatar}>
                                    <span>{userName.charAt(0)}</span>
                                </div>
                                <span className={styles.profileName}>{userName}</span>
                            </motion.button>

                            <AnimatePresence>
                                {isProfileDropdownOpen && (
                                    <motion.div
                                        className={styles.profileDropdown}
                                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                        animate={{ opacity: 1, y: 0, scale: 1 }}
                                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                        transition={{ duration: 0.2 }}
                                    >
                                        <button
                                            className={styles.dropdownItem}
                                            onClick={() => { onNavigate('profile'); setIsProfileDropdownOpen(false); }}
                                        >
                                            <User size={16} />
                                            <span>My Profile</span>
                                        </button>
                                        <button
                                            className={styles.dropdownItem}
                                            onClick={() => { onNavigate('itinerary'); setIsProfileDropdownOpen(false); }}
                                        >
                                            <Map size={16} />
                                            <span>Itinerary</span>
                                        </button>
                                        <div className={styles.dropdownDivider}></div>
                                        <button
                                            className={`${styles.dropdownItem} ${styles.logoutItem}`}
                                            onClick={onLogout}
                                        >
                                            <LogOut size={16} />
                                            <span>Logout</span>
                                        </button>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>

                        {/* Mobile Menu Toggle */}
                        <button
                            className={styles.mobileMenuToggle}
                            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                        >
                            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
                        </button>
                    </div>
                </div>
            </motion.nav>

            {/* Mobile Menu */}
            <AnimatePresence>
                {isMobileMenuOpen && (
                    <motion.div
                        className={styles.mobileMenu}
                        initial={{ opacity: 0, x: '100%' }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: '100%' }}
                        transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
                    >
                        <div className={styles.mobileMenuContent}>
                            {navItems.map((item, index) => (
                                <motion.button
                                    key={item.id}
                                    className={`${styles.mobileNavLink} ${currentScreen === item.id ? styles.mobileNavLinkActive : ''}`}
                                    onClick={() => { onNavigate(item.id); setIsMobileMenuOpen(false); }}
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: index * 0.1 }}
                                >
                                    <item.icon size={20} />
                                    <span>{item.label}</span>
                                </motion.button>
                            ))}

                            <div className={styles.mobileDivider}></div>

                            <motion.button
                                className={styles.mobileNavLink}
                                onClick={() => { onNavigate('profile'); setIsMobileMenuOpen(false); }}
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.6 }}
                            >
                                <User size={20} />
                                <span>My Profile</span>
                            </motion.button>

                            <motion.button
                                className={`${styles.mobileNavLink} ${styles.mobileLogout}`}
                                onClick={onLogout}
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.7 }}
                            >
                                <LogOut size={20} />
                                <span>Logout</span>
                            </motion.button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Overlay */}
            <AnimatePresence>
                {(isMobileMenuOpen || isProfileDropdownOpen) && (
                    <motion.div
                        className={styles.overlay}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => { setIsMobileMenuOpen(false); setIsProfileDropdownOpen(false); }}
                    />
                )}
            </AnimatePresence>
        </>
    );
}
