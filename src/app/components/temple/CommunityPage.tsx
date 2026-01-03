import { useState } from 'react';
import { motion } from 'motion/react';
import {
    MessageCircle,
    Heart,
    Share2,
    Bookmark,
    MoreHorizontal,
    Send,
    Image,
    Smile,
    TrendingUp,
    Users,
    MapPin
} from 'lucide-react';
import styles from './CommunityPage.module.css';

interface CommunityPageProps {
    onNavigate: (screen: any) => void;
}

const posts = [
    {
        id: 1,
        author: {
            name: 'Priya Menon',
            avatar: 'P',
            location: 'Kerala',
        },
        content: "Just returned from a life-changing visit to Varanasi. The morning Ganga Aarti was absolutely divine. Standing by the ghats at sunrise, watching the priests perform the rituals with such devotion... it's an experience that words can't capture. If you haven't been, I highly recommend going during Diwali season.",
        image: 'https://images.unsplash.com/photo-1561361513-2d000a50f0dc?w=800&q=80',
        likes: 248,
        comments: 32,
        shares: 15,
        time: '2 hours ago',
        tags: ['Varanasi', 'GangaAarti', 'SpiritualJourney'],
    },
    {
        id: 2,
        author: {
            name: 'Rahul Sharma',
            avatar: 'R',
            location: 'Delhi',
        },
        content: "Pro tip for anyone visiting Tirupati: Book your darshan tickets at least 2 weeks in advance through the official TTD website. We made the mistake of going without booking and had to wait 8 hours! The early morning 4 AM slot is the best - less crowded and you get to witness the Suprabhatam.",
        likes: 186,
        comments: 45,
        shares: 89,
        time: '5 hours ago',
        tags: ['Tirupati', 'TravelTips'],
    },
    {
        id: 3,
        author: {
            name: 'Ananya Iyer',
            avatar: 'A',
            location: 'Chennai',
        },
        content: "The Brihadeeswara Temple in Thanjavur never fails to amaze me. After my 10th visit, I'm still discovering new details in the carvings. This temple is a masterpiece of Chola architecture. Fun fact: The shadow of the main tower never falls on the ground!",
        image: 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?w=800&q=80',
        likes: 312,
        comments: 28,
        shares: 42,
        time: '1 day ago',
        tags: ['Thanjavur', 'CholaTemple', 'UNESCOHeritage'],
    },
];

const trendingTopics = [
    { tag: '#MakarSankranti2026', posts: 1240 },
    { tag: '#CharDhamYatra', posts: 890 },
    { tag: '#TempleTuesday', posts: 654 },
    { tag: '#SacredIndia', posts: 512 },
];

const suggestedUsers = [
    { name: 'Temple Tours India', handle: '@templetours', avatar: 'T', followers: '12.5K' },
    { name: 'Divine Destinations', handle: '@divinedest', avatar: 'D', followers: '8.2K' },
    { name: 'Pilgrim Guide', handle: '@pilgrimguide', avatar: 'P', followers: '5.4K' },
];

export function CommunityPage({ onNavigate }: CommunityPageProps) {
    const [newPost, setNewPost] = useState('');
    const [likedPosts, setLikedPosts] = useState<number[]>([]);
    const [savedPosts, setSavedPosts] = useState<number[]>([]);

    const toggleLike = (postId: number) => {
        setLikedPosts(prev =>
            prev.includes(postId) ? prev.filter(id => id !== postId) : [...prev, postId]
        );
    };

    const toggleSave = (postId: number) => {
        setSavedPosts(prev =>
            prev.includes(postId) ? prev.filter(id => id !== postId) : [...prev, postId]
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
                    <span className={styles.pageTag}>✦ Temple Community</span>
                    <h1 className={styles.pageTitle}>Share Your Sacred Experiences</h1>
                </div>
            </motion.div>

            <div className={styles.content}>
                {/* Main Feed */}
                <div className={styles.feed}>
                    {/* Create Post */}
                    <motion.div
                        className={styles.createPost}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                    >
                        <div className={styles.postInput}>
                            <div className={styles.userAvatar}>A</div>
                            <textarea
                                placeholder="Share your temple experience, travel tips, or photos..."
                                className={styles.textarea}
                                value={newPost}
                                onChange={(e) => setNewPost(e.target.value)}
                            />
                        </div>
                        <div className={styles.postActions}>
                            <div className={styles.postOptions}>
                                <button className={styles.optionButton}>
                                    <Image size={18} />
                                </button>
                                <button className={styles.optionButton}>
                                    <MapPin size={18} />
                                </button>
                                <button className={styles.optionButton}>
                                    <Smile size={18} />
                                </button>
                            </div>
                            <motion.button
                                className={styles.postButton}
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                            >
                                <Send size={16} />
                                Post
                            </motion.button>
                        </div>
                    </motion.div>

                    {/* Posts */}
                    {posts.map((post, index) => (
                        <motion.div
                            key={post.id}
                            className={styles.postCard}
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 + index * 0.1 }}
                        >
                            {/* Post Header */}
                            <div className={styles.postHeader}>
                                <div className={styles.authorInfo}>
                                    <div className={styles.authorAvatar}>{post.author.avatar}</div>
                                    <div>
                                        <h4 className={styles.authorName}>{post.author.name}</h4>
                                        <span className={styles.postMeta}>
                                            <MapPin size={12} />
                                            {post.author.location} · {post.time}
                                        </span>
                                    </div>
                                </div>
                                <button className={styles.moreButton}>
                                    <MoreHorizontal size={18} />
                                </button>
                            </div>

                            {/* Post Content */}
                            <div className={styles.postContent}>
                                <p className={styles.postText}>{post.content}</p>
                                {post.image && (
                                    <div className={styles.postImage}>
                                        <img src={post.image} alt="" />
                                    </div>
                                )}
                                <div className={styles.postTags}>
                                    {post.tags.map(tag => (
                                        <span key={tag} className={styles.tag}>#{tag}</span>
                                    ))}
                                </div>
                            </div>

                            {/* Post Footer */}
                            <div className={styles.postFooter}>
                                <motion.button
                                    className={`${styles.actionButton} ${likedPosts.includes(post.id) ? styles.liked : ''}`}
                                    onClick={() => toggleLike(post.id)}
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                >
                                    <Heart size={18} fill={likedPosts.includes(post.id) ? 'currentColor' : 'none'} />
                                    <span>{likedPosts.includes(post.id) ? post.likes + 1 : post.likes}</span>
                                </motion.button>
                                <button className={styles.actionButton}>
                                    <MessageCircle size={18} />
                                    <span>{post.comments}</span>
                                </button>
                                <button className={styles.actionButton}>
                                    <Share2 size={18} />
                                    <span>{post.shares}</span>
                                </button>
                                <motion.button
                                    className={`${styles.actionButton} ${styles.saveButton} ${savedPosts.includes(post.id) ? styles.saved : ''}`}
                                    onClick={() => toggleSave(post.id)}
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                >
                                    <Bookmark size={18} fill={savedPosts.includes(post.id) ? 'currentColor' : 'none'} />
                                </motion.button>
                            </div>
                        </motion.div>
                    ))}
                </div>

                {/* Sidebar */}
                <div className={styles.sidebar}>
                    {/* Trending Topics */}
                    <motion.div
                        className={styles.sidebarCard}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.3 }}
                    >
                        <h3 className={styles.sidebarTitle}>
                            <TrendingUp size={18} />
                            Trending Topics
                        </h3>
                        <div className={styles.trendingList}>
                            {trendingTopics.map((topic, index) => (
                                <div key={topic.tag} className={styles.trendingItem}>
                                    <span className={styles.trendingRank}>{index + 1}</span>
                                    <div>
                                        <span className={styles.trendingTag}>{topic.tag}</span>
                                        <span className={styles.trendingPosts}>{topic.posts} posts</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </motion.div>

                    {/* Suggested Users */}
                    <motion.div
                        className={styles.sidebarCard}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.4 }}
                    >
                        <h3 className={styles.sidebarTitle}>
                            <Users size={18} />
                            Who to Follow
                        </h3>
                        <div className={styles.usersList}>
                            {suggestedUsers.map((user) => (
                                <div key={user.handle} className={styles.userItem}>
                                    <div className={styles.userAvatar}>{user.avatar}</div>
                                    <div className={styles.userInfo}>
                                        <span className={styles.userName}>{user.name}</span>
                                        <span className={styles.userHandle}>{user.handle}</span>
                                    </div>
                                    <motion.button
                                        className={styles.followButton}
                                        whileHover={{ scale: 1.02 }}
                                        whileTap={{ scale: 0.98 }}
                                    >
                                        Follow
                                    </motion.button>
                                </div>
                            ))}
                        </div>
                    </motion.div>
                </div>
            </div>
        </div>
    );
}
