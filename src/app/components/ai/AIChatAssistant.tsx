/**
 * AI Chat Assistant Component
 * Floating chat widget for AI-powered travel planning
 */
import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
    MessageCircle, X, Send, Loader2, Sparkles,
    MapPin, DollarSign, Lightbulb, Compass
} from 'lucide-react';
// @ts-ignore - CSS module imports
import styles from './AIChatAssistant.module.css';

interface ChatResponse {
    message: string;
    suggestions: string[];
}

// Inline chat function to avoid import issues
async function chatWithAI(params: {
    message: string;
    history?: { role: string; content: string }[];
    tripId?: number;
}): Promise<{ success: boolean; data?: ChatResponse; message?: string }> {
    const token = localStorage.getItem('accessToken');
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    try {
        const response = await fetch('http://localhost:5000/api/ai/chat', {
            method: 'POST',
            headers,
            body: JSON.stringify(params)
        });
        return await response.json();
    } catch {
        return { success: false, message: 'Network error' };
    }
}

interface Message {
    id: string;
    role: 'user' | 'assistant';
    content: string;
    suggestions?: string[];
    timestamp: Date;
}

interface AIChatAssistantProps {
    tripId?: number;
    tripContext?: {
        name: string;
        destinations: string[];
    };
}

export function AIChatAssistant({ tripId, tripContext }: AIChatAssistantProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<Message[]>([
        {
            id: '1',
            role: 'assistant',
            content: "Hi! I'm your AI travel assistant. I can help you plan trips, suggest destinations, optimize budgets, and answer travel questions. What would you like to know?",
            suggestions: [
                'Suggest destinations for me',
                'Help me plan an itinerary',
                'How can I save money traveling?'
            ],
            timestamp: new Date()
        }
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (isOpen && inputRef.current) {
            inputRef.current.focus();
        }
    }, [isOpen]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSend = async (messageText?: string) => {
        const text = messageText || input.trim();
        if (!text || isLoading) return;

        const userMessage: Message = {
            id: Date.now().toString(),
            role: 'user',
            content: text,
            timestamp: new Date()
        };

        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setIsLoading(true);

        try {
            const history = messages.slice(-10).map(m => ({
                role: m.role,
                content: m.content
            }));

            const response = await chatWithAI({
                message: text,
                history,
                tripId
            });

            if (response.success && response.data) {
                const assistantMessage: Message = {
                    id: (Date.now() + 1).toString(),
                    role: 'assistant',
                    content: response.data.message,
                    suggestions: response.data.suggestions,
                    timestamp: new Date()
                };
                setMessages(prev => [...prev, assistantMessage]);
            } else {
                throw new Error(response.message || 'Failed to get response');
            }
        } catch (error) {
            const errorMessage: Message = {
                id: (Date.now() + 1).toString(),
                role: 'assistant',
                content: "Sorry, I'm having trouble responding right now. Please try again.",
                timestamp: new Date()
            };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    const quickActions = [
        { icon: MapPin, label: 'Destinations', prompt: 'Suggest popular destinations for a first-time traveler' },
        { icon: DollarSign, label: 'Budget Tips', prompt: 'How can I travel on a budget?' },
        { icon: Lightbulb, label: 'Travel Tips', prompt: 'What are essential travel tips for international trips?' },
        { icon: Compass, label: 'Activities', prompt: 'What are unique activities to try while traveling?' }
    ];

    return (
        <>
            {/* Toggle Button */}
            <motion.button
                className={styles.toggleButton}
                onClick={() => setIsOpen(!isOpen)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
            >
                <AnimatePresence mode="wait">
                    {isOpen ? (
                        <motion.div
                            key="close"
                            initial={{ rotate: -90, opacity: 0 }}
                            animate={{ rotate: 0, opacity: 1 }}
                            exit={{ rotate: 90, opacity: 0 }}
                        >
                            <X size={24} />
                        </motion.div>
                    ) : (
                        <motion.div
                            key="open"
                            initial={{ rotate: 90, opacity: 0 }}
                            animate={{ rotate: 0, opacity: 1 }}
                            exit={{ rotate: -90, opacity: 0 }}
                            className={styles.buttonContent}
                        >
                            <Sparkles size={20} />
                            <span>AI Assistant</span>
                        </motion.div>
                    )}
                </AnimatePresence>
            </motion.button>

            {/* Chat Window */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        className={styles.chatWindow}
                        initial={{ opacity: 0, y: 20, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 20, scale: 0.95 }}
                        transition={{ duration: 0.2 }}
                    >
                        {/* Header */}
                        <div className={styles.header}>
                            <div className={styles.headerInfo}>
                                <div className={styles.aiAvatar}>
                                    <Sparkles size={18} />
                                </div>
                                <div>
                                    <h3 className={styles.headerTitle}>GlobeTrotter AI</h3>
                                    <span className={styles.headerStatus}>
                                        {tripContext ? `Planning: ${tripContext.name}` : 'Ready to help'}
                                    </span>
                                </div>
                            </div>
                            <button className={styles.closeButton} onClick={() => setIsOpen(false)}>
                                <X size={18} />
                            </button>
                        </div>

                        {/* Quick Actions */}
                        <div className={styles.quickActions}>
                            {quickActions.map((action, index) => (
                                <button
                                    key={index}
                                    className={styles.quickAction}
                                    onClick={() => handleSend(action.prompt)}
                                    disabled={isLoading}
                                >
                                    <action.icon size={14} />
                                    <span>{action.label}</span>
                                </button>
                            ))}
                        </div>

                        {/* Messages */}
                        <div className={styles.messages}>
                            {messages.map((message) => (
                                <motion.div
                                    key={message.id}
                                    className={`${styles.message} ${styles[message.role]}`}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                >
                                    {message.role === 'assistant' && (
                                        <div className={styles.messageAvatar}>
                                            <Sparkles size={14} />
                                        </div>
                                    )}
                                    <div className={styles.messageContent}>
                                        <div className={styles.messageText}>{message.content}</div>
                                        {message.suggestions && message.suggestions.length > 0 && (
                                            <div className={styles.suggestions}>
                                                {message.suggestions.map((suggestion, i) => (
                                                    <button
                                                        key={i}
                                                        className={styles.suggestionButton}
                                                        onClick={() => handleSend(suggestion)}
                                                        disabled={isLoading}
                                                    >
                                                        {suggestion}
                                                    </button>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </motion.div>
                            ))}

                            {isLoading && (
                                <motion.div
                                    className={`${styles.message} ${styles.assistant}`}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                >
                                    <div className={styles.messageAvatar}>
                                        <Sparkles size={14} />
                                    </div>
                                    <div className={styles.messageContent}>
                                        <div className={styles.typing}>
                                            <span></span>
                                            <span></span>
                                            <span></span>
                                        </div>
                                    </div>
                                </motion.div>
                            )}

                            <div ref={messagesEndRef} />
                        </div>

                        {/* Input */}
                        <div className={styles.inputArea}>
                            <input
                                ref={inputRef}
                                type="text"
                                className={styles.input}
                                placeholder="Ask me anything about travel..."
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyPress={handleKeyPress}
                                disabled={isLoading}
                            />
                            <button
                                className={styles.sendButton}
                                onClick={() => handleSend()}
                                disabled={!input.trim() || isLoading}
                            >
                                {isLoading ? <Loader2 size={18} className={styles.spinner} /> : <Send size={18} />}
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}

export default AIChatAssistant;
