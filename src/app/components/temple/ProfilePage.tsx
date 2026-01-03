import { useState } from 'react';
import { motion } from 'motion/react';
import {
    User,
    Mail,
    Phone,
    MapPin,
    Camera,
    Edit2,
    Save,
    X,
    Shield,
    Bell,
    CreditCard,
    Heart,
    Award,
    Calendar
} from 'lucide-react';
import styles from './ProfilePage.module.css';

interface ProfilePageProps {
    userName: string;
    onNavigate: (screen: any) => void;
}

const userStats = [
    { label: 'Trips Completed', value: 12, icon: Award },
    { label: 'Temples Visited', value: 47, icon: MapPin },
    { label: 'Saved Places', value: 28, icon: Heart },
];

const settingsSections = [
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'privacy', label: 'Privacy & Security', icon: Shield },
    { id: 'payment', label: 'Payment Methods', icon: CreditCard },
];

export function ProfilePage({ userName, onNavigate }: ProfilePageProps) {
    const [isEditing, setIsEditing] = useState(false);
    const [profileData, setProfileData] = useState({
        name: 'Arjun Sharma',
        email: 'arjun.sharma@email.com',
        phone: '+91 98765 43210',
        location: 'Chennai, Tamil Nadu',
        bio: 'Passionate about exploring sacred temples and spiritual heritage of India.',
        memberSince: 'January 2024',
    });

    const handleChange = (field: string, value: string) => {
        setProfileData(prev => ({ ...prev, [field]: value }));
    };

    return (
        <div className={styles.container}>
            {/* Header Card */}
            <motion.div
                className={styles.headerCard}
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
            >
                <div className={styles.headerBackground}></div>

                <div className={styles.profileHeader}>
                    {/* Avatar */}
                    <motion.div
                        className={styles.avatarContainer}
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ delay: 0.2 }}
                    >
                        <div className={styles.avatar}>
                            <span>{profileData.name.charAt(0)}</span>
                        </div>
                        <button className={styles.avatarEdit}>
                            <Camera size={16} />
                        </button>
                    </motion.div>

                    {/* Name & Info */}
                    <motion.div
                        className={styles.profileInfo}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.3 }}
                    >
                        <h1 className={styles.profileName}>{profileData.name}</h1>
                        <p className={styles.profileBio}>{profileData.bio}</p>
                        <div className={styles.memberInfo}>
                            <Calendar size={14} />
                            <span>Member since {profileData.memberSince}</span>
                        </div>
                    </motion.div>

                    {/* Edit Button */}
                    <motion.button
                        className={`${styles.editButton} ${isEditing ? styles.cancelButton : ''}`}
                        onClick={() => setIsEditing(!isEditing)}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                    >
                        {isEditing ? (
                            <>
                                <X size={18} />
                                Cancel
                            </>
                        ) : (
                            <>
                                <Edit2 size={18} />
                                Edit Profile
                            </>
                        )}
                    </motion.button>
                </div>

                {/* Stats */}
                <motion.div
                    className={styles.statsContainer}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                >
                    {userStats.map((stat, index) => (
                        <div key={stat.label} className={styles.statItem}>
                            <stat.icon className={styles.statIcon} size={20} />
                            <span className={styles.statValue}>{stat.value}</span>
                            <span className={styles.statLabel}>{stat.label}</span>
                        </div>
                    ))}
                </motion.div>
            </motion.div>

            {/* Main Content */}
            <div className={styles.contentGrid}>
                {/* Personal Information */}
                <motion.div
                    className={styles.infoCard}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.5 }}
                >
                    <div className={styles.cardHeader}>
                        <h2 className={styles.cardTitle}>Personal Information</h2>
                        {isEditing && (
                            <motion.button
                                className={styles.saveButton}
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => setIsEditing(false)}
                            >
                                <Save size={16} />
                                Save Changes
                            </motion.button>
                        )}
                    </div>

                    <div className={styles.infoGrid}>
                        <div className={styles.infoField}>
                            <label className={styles.infoLabel}>
                                <User size={16} />
                                Full Name
                            </label>
                            {isEditing ? (
                                <input
                                    type="text"
                                    className={styles.infoInput}
                                    value={profileData.name}
                                    onChange={(e) => handleChange('name', e.target.value)}
                                />
                            ) : (
                                <span className={styles.infoValue}>{profileData.name}</span>
                            )}
                        </div>

                        <div className={styles.infoField}>
                            <label className={styles.infoLabel}>
                                <Mail size={16} />
                                Email Address
                            </label>
                            {isEditing ? (
                                <input
                                    type="email"
                                    className={styles.infoInput}
                                    value={profileData.email}
                                    onChange={(e) => handleChange('email', e.target.value)}
                                />
                            ) : (
                                <span className={styles.infoValue}>{profileData.email}</span>
                            )}
                        </div>

                        <div className={styles.infoField}>
                            <label className={styles.infoLabel}>
                                <Phone size={16} />
                                Phone Number
                            </label>
                            {isEditing ? (
                                <input
                                    type="tel"
                                    className={styles.infoInput}
                                    value={profileData.phone}
                                    onChange={(e) => handleChange('phone', e.target.value)}
                                />
                            ) : (
                                <span className={styles.infoValue}>{profileData.phone}</span>
                            )}
                        </div>

                        <div className={styles.infoField}>
                            <label className={styles.infoLabel}>
                                <MapPin size={16} />
                                Location
                            </label>
                            {isEditing ? (
                                <input
                                    type="text"
                                    className={styles.infoInput}
                                    value={profileData.location}
                                    onChange={(e) => handleChange('location', e.target.value)}
                                />
                            ) : (
                                <span className={styles.infoValue}>{profileData.location}</span>
                            )}
                        </div>
                    </div>
                </motion.div>

                {/* Settings */}
                <motion.div
                    className={styles.settingsCard}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.6 }}
                >
                    <h2 className={styles.cardTitle}>Account Settings</h2>

                    <div className={styles.settingsList}>
                        {settingsSections.map((section, index) => (
                            <motion.button
                                key={section.id}
                                className={styles.settingsItem}
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.7 + index * 0.1 }}
                                whileHover={{ x: 4 }}
                            >
                                <div className={styles.settingsIcon}>
                                    <section.icon size={20} />
                                </div>
                                <span className={styles.settingsLabel}>{section.label}</span>
                                <div className={styles.settingsArrow}>→</div>
                            </motion.button>
                        ))}
                    </div>

                    <div className={styles.dangerZone}>
                        <h3 className={styles.dangerTitle}>Danger Zone</h3>
                        <button className={styles.deleteAccount}>
                            Delete Account
                        </button>
                    </div>
                </motion.div>
            </div>
        </div>
    );
}
