import { useState } from 'react';
import { motion } from 'motion/react';
import { Eye, EyeOff, Mail, Lock, Globe, Loader2, AlertCircle } from 'lucide-react';
// @ts-ignore
import styles from './LoginScreen.module.css';

interface LoginScreenProps {
    onLogin: () => void;
    onSwitchToRegister: () => void;
}

const API_BASE_URL = 'http://localhost:5000/api';

export function LoginScreen({ onLogin, onSwitchToRegister }: LoginScreenProps) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [focusedField, setFocusedField] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);

        // Basic validation
        if (!email || !password) {
            setError('Please enter both email and password');
            return;
        }

        setIsLoading(true);

        try {
            const response = await fetch(`${API_BASE_URL}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });

            const data = await response.json();

            if (data.success) {
                // Store tokens
                localStorage.setItem('accessToken', data.data.accessToken);
                localStorage.setItem('refreshToken', data.data.refreshToken);
                localStorage.setItem('user', JSON.stringify(data.data.user));
                onLogin();
            } else {
                if (data.errors && Array.isArray(data.errors)) {
                    setError(data.errors.map((e: any) => e.msg).join(', '));
                } else {
                    setError(data.message || 'Invalid email or password');
                }
            }
        } catch (err) {
            console.error('Login error:', err);
            setError('Network error. Please check if the server is running.');
        } finally {
            setIsLoading(false);
        }
    };

    // Demo login handler
    const handleDemoLogin = async () => {
        setEmail('demo@globetrotter.com');
        setPassword('Demo@123');
        setTimeout(() => {
            const form = document.querySelector('form');
            if (form) form.requestSubmit();
        }, 500);
    };

    return (
        <div className={styles.container}>
            {/* Decorative Background Elements */}
            <div className={styles.backgroundPattern}></div>
            <div className={styles.decorativeOrb1}></div>
            <div className={styles.decorativeOrb2}></div>

            {/* Main Login Card */}
            <motion.div
                className={styles.loginCard}
                initial={{ opacity: 0, y: 30, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
            >
                {/* Header with Temple Motif */}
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
                        Welcome Back
                    </motion.h1>

                    <motion.p
                        className={styles.subtitle}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4, duration: 0.5 }}
                    >
                        Start your adventure
                    </motion.p>
                </div>

                {/* Decorative Divider */}
                <motion.div
                    className={styles.divider}
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ delay: 0.5, duration: 0.6 }}
                >
                    <span className={styles.dividerOrnament}>✦</span>
                </motion.div>

                {/* Login Form */}
                <form onSubmit={handleSubmit} className={styles.form}>
                    {/* Email Field */}
                    <motion.div
                        className={`${styles.inputGroup} ${focusedField === 'email' ? styles.focused : ''}`}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.5, duration: 0.4 }}
                    >
                        <label className={`${styles.label} ${email || focusedField === 'email' ? styles.labelActive : ''}`}>
                            Email Address
                        </label>
                        <div className={styles.inputWrapper}>
                            <Mail className={styles.inputIcon} size={18} />
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                onFocus={() => setFocusedField('email')}
                                onBlur={() => setFocusedField(null)}
                                className={styles.input}
                                placeholder="Enter your email"
                            />
                        </div>
                    </motion.div>

                    {/* Password Field */}
                    <motion.div
                        className={`${styles.inputGroup} ${focusedField === 'password' ? styles.focused : ''}`}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.6, duration: 0.4 }}
                    >
                        <label className={`${styles.label} ${password || focusedField === 'password' ? styles.labelActive : ''}`}>
                            Password
                        </label>
                        <div className={styles.inputWrapper}>
                            <Lock className={styles.inputIcon} size={18} />
                            <input
                                type={showPassword ? 'text' : 'password'}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                onFocus={() => setFocusedField('password')}
                                onBlur={() => setFocusedField(null)}
                                className={styles.input}
                                placeholder="Enter your password"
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

                    {/* Forgot Password */}
                    <motion.div
                        className={styles.forgotPassword}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.7, duration: 0.4 }}
                    >
                        <a href="#" className={styles.forgotLink}>Forgot Password?</a>
                    </motion.div>

                    {/* Error Message */}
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
                                marginTop: '8px'
                            }}
                        >
                            <AlertCircle size={16} />
                            {error}
                        </motion.div>
                    )}

                    {/* Submit Button */}
                    <motion.button
                        type="submit"
                        className={styles.submitButton}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.8, duration: 0.4 }}
                        whileHover={{ scale: isLoading ? 1 : 1.02, boxShadow: '0 0 30px rgba(201, 162, 39, 0.3)' }}
                        whileTap={{ scale: isLoading ? 1 : 0.98 }}
                        disabled={isLoading}
                        style={{ opacity: isLoading ? 0.7 : 1, cursor: isLoading ? 'wait' : 'pointer' }}
                    >
                        {isLoading ? (
                            <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} />
                                <span>Logging in...</span>
                            </span>
                        ) : (
                            <span>Start Exploring</span>
                        )}
                        <div className={styles.buttonGlow}></div>
                    </motion.button>

                    {/* Demo Login Button */}
                    <motion.button
                        type="button"
                        onClick={handleDemoLogin}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.9, duration: 0.4 }}
                        disabled={isLoading}
                        style={{
                            marginTop: '12px',
                            padding: '10px 20px',
                            background: 'transparent',
                            border: '1px solid var(--border)',
                            borderRadius: '8px',
                            color: 'var(--text-secondary)',
                            fontSize: '0.875rem',
                            cursor: isLoading ? 'wait' : 'pointer',
                            width: '100%',
                            transition: 'all 0.2s'
                        }}
                    >
                        Try Demo Account
                    </motion.button>
                </form>

                {/* Register Link */}
                <motion.div
                    className={styles.registerSection}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.9, duration: 0.4 }}
                >
                    <p className={styles.registerText}>
                        New to GlobeTrotter?{' '}
                        <button onClick={onSwitchToRegister} className={styles.registerLink}>
                            Create Account
                        </button>
                    </p>
                </motion.div>

                {/* Bottom Ornament */}
                <motion.div
                    className={styles.bottomOrnament}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 1, duration: 0.5 }}
                >
                    <span>❈</span>
                </motion.div>
            </motion.div>
        </div>
    );
}
