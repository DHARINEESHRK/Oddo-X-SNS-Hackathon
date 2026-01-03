import { useState } from 'react';
import { motion } from 'motion/react';
import { Eye, EyeOff, Mail, Lock, User, Phone, Globe, Loader2, AlertCircle, Check } from 'lucide-react';
// @ts-ignore
import styles from './RegisterScreen.module.css';

interface RegisterScreenProps {
    onRegister: () => void;
    onSwitchToLogin: () => void;
}

const API_BASE_URL = 'http://localhost:5000/api';

export function RegisterScreen({ onRegister, onSwitchToLogin }: RegisterScreenProps) {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        password: '',
        confirmPassword: ''
    });
    const [showPassword, setShowPassword] = useState(false);
    const [focusedField, setFocusedField] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleChange = (field: string, value: string) => {
        setFormData(prev => ({ ...prev, [field]: value }));
        setError(null);
    };

    const validateForm = (): string | null => {
        if (!formData.name.trim()) return 'Full name is required';
        if (!formData.email.trim()) return 'Email is required';
        if (!formData.email.includes('@')) return 'Invalid email format';
        if (formData.password.length < 6) return 'Password must be at least 6 characters';
        if (formData.password !== formData.confirmPassword) return 'Passwords do not match';
        return null;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        const validationError = validateForm();
        if (validationError) {
            setError(validationError);
            return;
        }

        setIsLoading(true);
        setError(null);

        try {
            const response = await fetch(`${API_BASE_URL}/auth/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email: formData.email,
                    password: formData.password,
                    full_name: formData.name,
                    phone: formData.phone || undefined
                })
            });

            const data = await response.json();

            if (data.success) {
                localStorage.setItem('accessToken', data.data.accessToken);
                localStorage.setItem('refreshToken', data.data.refreshToken);
                localStorage.setItem('user', JSON.stringify(data.data.user));
                onRegister();
            } else {
                if (data.errors && Array.isArray(data.errors)) {
                    setError(data.errors.map((e: any) => e.msg).join(', '));
                } else {
                    setError(data.message || 'Registration failed');
                }
            }
        } catch (err) {
            console.error('Register error:', err);
            setError('Network error. Please check if the server is running.');
        } finally {
            setIsLoading(false);
        }
    };

    const inputFields = [
        { name: 'name', type: 'text', label: 'Full Name', icon: User, placeholder: 'Enter your name' },
        { name: 'email', type: 'email', label: 'Email Address', icon: Mail, placeholder: 'Enter your email' },
        { name: 'phone', type: 'tel', label: 'Phone Number', icon: Phone, placeholder: 'Enter your phone' },
    ];

    return (
        <div className={styles.container}>
            {/* Decorative Background */}
            <div className={styles.backgroundPattern}></div>
            <div className={styles.decorativeOrb1}></div>
            <div className={styles.decorativeOrb2}></div>

            <motion.div
                className={styles.registerCard}
                initial={{ opacity: 0, y: 30, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
            >
                {/* Header */}
                <div className={styles.header}>
                    <motion.div
                        className={styles.logo}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.2, duration: 0.5 }}
                    >
                        <div className={styles.logoIcon}>
                            <Globe size={24} />
                        </div>
                        <span className={styles.logoText}>GlobeTrotter</span>
                    </motion.div>

                    <motion.h1
                        className={styles.title}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3, duration: 0.5 }}
                    >
                        Join the Adventure
                    </motion.h1>

                    <motion.p
                        className={styles.subtitle}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4, duration: 0.5 }}
                    >
                        Create your traveler account
                    </motion.p>
                </div>

                <motion.div
                    className={styles.divider}
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ delay: 0.5, duration: 0.6 }}
                >
                    <span className={styles.dividerOrnament}>✦</span>
                </motion.div>

                {/* Register Form */}
                <form onSubmit={handleSubmit} className={styles.form}>
                    {inputFields.map((field, index) => (
                        <motion.div
                            key={field.name}
                            className={`${styles.inputGroup} ${focusedField === field.name ? styles.focused : ''}`}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.5 + index * 0.1, duration: 0.4 }}
                        >
                            <label className={`${styles.label} ${formData[field.name as keyof typeof formData] || focusedField === field.name ? styles.labelActive : ''}`}>
                                {field.label}
                            </label>
                            <div className={styles.inputWrapper}>
                                <field.icon className={styles.inputIcon} size={18} />
                                <input
                                    type={field.type}
                                    value={formData[field.name as keyof typeof formData]}
                                    onChange={(e) => handleChange(field.name, e.target.value)}
                                    onFocus={() => setFocusedField(field.name)}
                                    onBlur={() => setFocusedField(null)}
                                    className={styles.input}
                                    placeholder={field.placeholder}
                                />
                            </div>
                        </motion.div>
                    ))}

                    {/* Password Field */}
                    <motion.div
                        className={`${styles.inputGroup} ${focusedField === 'password' ? styles.focused : ''}`}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.8, duration: 0.4 }}
                    >
                        <label className={`${styles.label} ${formData.password || focusedField === 'password' ? styles.labelActive : ''}`}>
                            Password
                        </label>
                        <div className={styles.inputWrapper}>
                            <Lock className={styles.inputIcon} size={18} />
                            <input
                                type={showPassword ? 'text' : 'password'}
                                value={formData.password}
                                onChange={(e) => handleChange('password', e.target.value)}
                                onFocus={() => setFocusedField('password')}
                                onBlur={() => setFocusedField(null)}
                                className={styles.input}
                                placeholder="Create a password"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className={styles.togglePassword}
                            >
                                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>
                    </motion.div>

                    {/* Confirm Password */}
                    <motion.div
                        className={`${styles.inputGroup} ${focusedField === 'confirmPassword' ? styles.focused : ''}`}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.9, duration: 0.4 }}
                    >
                        <label className={`${styles.label} ${formData.confirmPassword || focusedField === 'confirmPassword' ? styles.labelActive : ''}`}>
                            Confirm Password
                        </label>
                        <div className={styles.inputWrapper}>
                            <Lock className={styles.inputIcon} size={18} />
                            <input
                                type={showPassword ? 'text' : 'password'}
                                value={formData.confirmPassword}
                                onChange={(e) => handleChange('confirmPassword', e.target.value)}
                                onFocus={() => setFocusedField('confirmPassword')}
                                onBlur={() => setFocusedField(null)}
                                className={styles.input}
                                placeholder="Confirm your password"
                            />
                        </div>
                    </motion.div>

                    {/* Terms Checkbox */}
                    <motion.div
                        className={styles.termsGroup}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 1, duration: 0.4 }}
                    >
                        <label className={styles.checkboxLabel}>
                            <input type="checkbox" className={styles.checkbox} />
                            <span className={styles.checkboxCustom}></span>
                            <span className={styles.termsText}>
                                I agree to the <a href="#" className={styles.termsLink}>Terms of Service</a> and <a href="#" className={styles.termsLink}>Privacy Policy</a>
                            </span>
                        </label>
                    </motion.div>

                    {/* Error Message Display (Improved) */}
                    {error && (
                        <motion.div
                            className={styles.errorMessage}
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                                padding: '12px 16px',
                                background: 'rgba(239, 68, 68, 0.1)',
                                border: '1px solid rgba(239, 68, 68, 0.3)',
                                borderRadius: '8px',
                                color: '#EF4444',
                                fontSize: '0.875rem',
                                marginTop: '8px',
                                marginBottom: '12px'
                            }}
                        >
                            <AlertCircle size={16} />
                            {error}
                        </motion.div>
                    )}

                    <motion.button
                        type="submit"
                        className={styles.submitButton}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 1.1, duration: 0.4 }}
                        whileHover={{ scale: 1.02, boxShadow: '0 0 30px rgba(201, 162, 39, 0.3)' }}
                        whileTap={{ scale: 0.98 }}
                        disabled={isLoading}
                    >
                        {isLoading ? <Loader2 className="animate-spin" size={20} /> : <span>Create Account</span>}
                        <div className={styles.buttonGlow}></div>
                    </motion.button>
                </form>

                <motion.div
                    className={styles.loginSection}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 1.2, duration: 0.4 }}
                >
                    <p className={styles.loginText}>
                        Already have an account?{' '}
                        <button onClick={onSwitchToLogin} className={styles.loginLink}>
                            Sign In
                        </button>
                    </p>
                </motion.div>

                <motion.div
                    className={styles.bottomOrnament}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 1.3, duration: 0.5 }}
                >
                    <span>❈</span>
                </motion.div>
            </motion.div>
        </div>
    );
}
