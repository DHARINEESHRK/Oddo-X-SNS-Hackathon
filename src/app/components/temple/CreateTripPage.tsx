import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
    MapPin,
    Calendar,
    Users,
    Plus,
    Minus,
    ChevronRight,
    ChevronLeft,
    Sparkles,
    Clock,
    Wallet,
    Check
} from 'lucide-react';
import styles from './CreateTripPage.module.css';

interface CreateTripPageProps {
    onNavigate: (screen: any) => void;
}

const steps = [
    { id: 1, title: 'Destination', icon: MapPin },
    { id: 2, title: 'Dates', icon: Calendar },
    { id: 3, title: 'Travelers', icon: Users },
    { id: 4, title: 'Preferences', icon: Sparkles },
    { id: 5, title: 'Budget', icon: Wallet },
];

const popularDestinations = [
    { name: 'Varanasi', temples: 84, selected: false },
    { name: 'Tirupati', temples: 12, selected: false },
    { name: 'Rishikesh', temples: 45, selected: false },
    { name: 'Haridwar', temples: 52, selected: false },
    { name: 'Madurai', temples: 28, selected: false },
    { name: 'Puri', temples: 15, selected: false },
];

const travelPreferences = [
    { id: 'heritage', name: 'Heritage Sites', icon: '🏛️' },
    { id: 'spiritual', name: 'Spiritual Experience', icon: '🕉️' },
    { id: 'photography', name: 'Photography', icon: '📷' },
    { id: 'architecture', name: 'Architecture', icon: '🏗️' },
    { id: 'festivals', name: 'Festivals', icon: '🎊' },
    { id: 'meditation', name: 'Meditation', icon: '🧘' },
];

export function CreateTripPage({ onNavigate }: CreateTripPageProps) {
    const [currentStep, setCurrentStep] = useState(1);
    const [formData, setFormData] = useState({
        destinations: [] as string[],
        startDate: '',
        endDate: '',
        travelers: 2,
        preferences: [] as string[],
        budget: 'moderate',
    });

    const nextStep = () => {
        if (currentStep < steps.length) {
            setCurrentStep(currentStep + 1);
        }
    };

    const prevStep = () => {
        if (currentStep > 1) {
            setCurrentStep(currentStep - 1);
        }
    };

    const toggleDestination = (name: string) => {
        setFormData(prev => ({
            ...prev,
            destinations: prev.destinations.includes(name)
                ? prev.destinations.filter(d => d !== name)
                : [...prev.destinations, name]
        }));
    };

    const togglePreference = (id: string) => {
        setFormData(prev => ({
            ...prev,
            preferences: prev.preferences.includes(id)
                ? prev.preferences.filter(p => p !== id)
                : [...prev.preferences, id]
        }));
    };

    const renderStepContent = () => {
        switch (currentStep) {
            case 1:
                return (
                    <motion.div
                        className={styles.stepContent}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                    >
                        <h2 className={styles.stepTitle}>Where would you like to go?</h2>
                        <p className={styles.stepDescription}>
                            Select one or more sacred destinations for your pilgrimage.
                        </p>

                        <div className={styles.destinationGrid}>
                            {popularDestinations.map((dest, index) => (
                                <motion.div
                                    key={dest.name}
                                    className={`${styles.destinationCard} ${formData.destinations.includes(dest.name) ? styles.destinationSelected : ''}`}
                                    onClick={() => toggleDestination(dest.name)}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: index * 0.05 }}
                                    whileHover={{ y: -4 }}
                                    whileTap={{ scale: 0.98 }}
                                >
                                    <div className={styles.destinationCheck}>
                                        {formData.destinations.includes(dest.name) && <Check size={16} />}
                                    </div>
                                    <h3 className={styles.destinationName}>{dest.name}</h3>
                                    <p className={styles.destinationCount}>{dest.temples} temples</p>
                                </motion.div>
                            ))}
                        </div>
                    </motion.div>
                );

            case 2:
                return (
                    <motion.div
                        className={styles.stepContent}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                    >
                        <h2 className={styles.stepTitle}>When are you traveling?</h2>
                        <p className={styles.stepDescription}>
                            Choose your travel dates for the sacred journey.
                        </p>

                        <div className={styles.dateInputs}>
                            <div className={styles.dateField}>
                                <label className={styles.dateLabel}>
                                    <Calendar size={18} />
                                    Start Date
                                </label>
                                <input
                                    type="date"
                                    className={styles.dateInput}
                                    value={formData.startDate}
                                    onChange={(e) => setFormData(prev => ({ ...prev, startDate: e.target.value }))}
                                />
                            </div>

                            <div className={styles.dateDivider}>
                                <span>to</span>
                            </div>

                            <div className={styles.dateField}>
                                <label className={styles.dateLabel}>
                                    <Calendar size={18} />
                                    End Date
                                </label>
                                <input
                                    type="date"
                                    className={styles.dateInput}
                                    value={formData.endDate}
                                    onChange={(e) => setFormData(prev => ({ ...prev, endDate: e.target.value }))}
                                />
                            </div>
                        </div>

                        <div className={styles.durationInfo}>
                            <Clock size={16} />
                            <span>Recommended duration: 5-7 days for a fulfilling experience</span>
                        </div>
                    </motion.div>
                );

            case 3:
                return (
                    <motion.div
                        className={styles.stepContent}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                    >
                        <h2 className={styles.stepTitle}>How many travelers?</h2>
                        <p className={styles.stepDescription}>
                            Tell us about your group size.
                        </p>

                        <div className={styles.travelerCounter}>
                            <motion.button
                                className={styles.counterButton}
                                onClick={() => setFormData(prev => ({ ...prev, travelers: Math.max(1, prev.travelers - 1) }))}
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                            >
                                <Minus size={20} />
                            </motion.button>

                            <div className={styles.counterValue}>
                                <span className={styles.counterNumber}>{formData.travelers}</span>
                                <span className={styles.counterLabel}>Travelers</span>
                            </div>

                            <motion.button
                                className={styles.counterButton}
                                onClick={() => setFormData(prev => ({ ...prev, travelers: prev.travelers + 1 }))}
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                            >
                                <Plus size={20} />
                            </motion.button>
                        </div>

                        <div className={styles.travelerTypes}>
                            <div className={styles.travelerType}>
                                <span className={styles.travelerIcon}>👤</span>
                                <span>Adults</span>
                            </div>
                            <div className={styles.travelerType}>
                                <span className={styles.travelerIcon}>👶</span>
                                <span>Include Children</span>
                            </div>
                            <div className={styles.travelerType}>
                                <span className={styles.travelerIcon}>👴</span>
                                <span>Senior Citizens</span>
                            </div>
                        </div>
                    </motion.div>
                );

            case 4:
                return (
                    <motion.div
                        className={styles.stepContent}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                    >
                        <h2 className={styles.stepTitle}>What interests you most?</h2>
                        <p className={styles.stepDescription}>
                            Select your preferences to personalize your itinerary.
                        </p>

                        <div className={styles.preferenceGrid}>
                            {travelPreferences.map((pref, index) => (
                                <motion.div
                                    key={pref.id}
                                    className={`${styles.preferenceCard} ${formData.preferences.includes(pref.id) ? styles.preferenceSelected : ''}`}
                                    onClick={() => togglePreference(pref.id)}
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{ delay: index * 0.05 }}
                                    whileHover={{ y: -4 }}
                                    whileTap={{ scale: 0.98 }}
                                >
                                    <span className={styles.preferenceIcon}>{pref.icon}</span>
                                    <span className={styles.preferenceName}>{pref.name}</span>
                                    <div className={styles.preferenceCheck}>
                                        {formData.preferences.includes(pref.id) && <Check size={14} />}
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </motion.div>
                );

            case 5:
                return (
                    <motion.div
                        className={styles.stepContent}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                    >
                        <h2 className={styles.stepTitle}>What's your budget?</h2>
                        <p className={styles.stepDescription}>
                            Choose your preferred budget range.
                        </p>

                        <div className={styles.budgetOptions}>
                            {[
                                { id: 'budget', label: 'Budget-Friendly', range: '₹5,000 - ₹15,000', icon: '💰' },
                                { id: 'moderate', label: 'Moderate', range: '₹15,000 - ₹40,000', icon: '💎' },
                                { id: 'luxury', label: 'Luxury', range: '₹40,000+', icon: '👑' },
                            ].map((option, index) => (
                                <motion.div
                                    key={option.id}
                                    className={`${styles.budgetCard} ${formData.budget === option.id ? styles.budgetSelected : ''}`}
                                    onClick={() => setFormData(prev => ({ ...prev, budget: option.id }))}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: index * 0.1 }}
                                    whileHover={{ y: -4 }}
                                >
                                    <span className={styles.budgetIcon}>{option.icon}</span>
                                    <h3 className={styles.budgetLabel}>{option.label}</h3>
                                    <p className={styles.budgetRange}>{option.range}</p>
                                    {formData.budget === option.id && (
                                        <div className={styles.budgetCheck}><Check size={16} /></div>
                                    )}
                                </motion.div>
                            ))}
                        </div>
                    </motion.div>
                );

            default:
                return null;
        }
    };

    return (
        <div className={styles.container}>
            <div className={styles.pageHeader}>
                <motion.h1
                    className={styles.pageTitle}
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                >
                    Plan Your Journey
                </motion.h1>
                <motion.p
                    className={styles.pageSubtitle}
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                >
                    Create a personalized pilgrimage itinerary
                </motion.p>
            </div>

            {/* Progress Steps */}
            <motion.div
                className={styles.stepsContainer}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
            >
                {steps.map((step, index) => (
                    <div
                        key={step.id}
                        className={`${styles.step} ${currentStep >= step.id ? styles.stepActive : ''} ${currentStep === step.id ? styles.stepCurrent : ''}`}
                    >
                        <div className={styles.stepIcon}>
                            <step.icon size={18} />
                        </div>
                        <span className={styles.stepLabel}>{step.title}</span>
                        {index < steps.length - 1 && <div className={styles.stepLine}></div>}
                    </div>
                ))}
            </motion.div>

            {/* Step Content */}
            <div className={styles.contentContainer}>
                <AnimatePresence mode="wait">
                    {renderStepContent()}
                </AnimatePresence>
            </div>

            {/* Navigation Buttons */}
            <div className={styles.navigationButtons}>
                <motion.button
                    className={`${styles.navButton} ${styles.prevButton}`}
                    onClick={prevStep}
                    disabled={currentStep === 1}
                    whileHover={{ scale: currentStep > 1 ? 1.02 : 1 }}
                    whileTap={{ scale: currentStep > 1 ? 0.98 : 1 }}
                >
                    <ChevronLeft size={18} />
                    Previous
                </motion.button>

                {currentStep < steps.length ? (
                    <motion.button
                        className={`${styles.navButton} ${styles.nextButton}`}
                        onClick={nextStep}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                    >
                        Continue
                        <ChevronRight size={18} />
                    </motion.button>
                ) : (
                    <motion.button
                        className={`${styles.navButton} ${styles.createButton}`}
                        onClick={() => onNavigate('itinerary')}
                        whileHover={{ scale: 1.02, boxShadow: 'var(--shadow-gold)' }}
                        whileTap={{ scale: 0.98 }}
                    >
                        <Sparkles size={18} />
                        Create Itinerary
                    </motion.button>
                )}
            </div>
        </div>
    );
}
