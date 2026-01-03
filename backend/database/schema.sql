-- =====================================================
-- GlobeTrotter MySQL Database Schema
-- Version: 1.0.0
-- Date: January 3, 2026
-- =====================================================

-- Create database
CREATE DATABASE IF NOT EXISTS globetrotter_db
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE globetrotter_db;

-- =====================================================
-- 1. USERS TABLE
-- =====================================================
CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    bio TEXT,
    profile_picture_url VARCHAR(500),
    is_active BOOLEAN DEFAULT TRUE,
    is_admin BOOLEAN DEFAULT FALSE,
    email_verified BOOLEAN DEFAULT FALSE,
    email_verification_token VARCHAR(100),
    password_reset_token VARCHAR(100),
    password_reset_expires DATETIME,
    last_login DATETIME,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_email (email),
    INDEX idx_is_active (is_active)
) ENGINE=InnoDB;

-- =====================================================
-- 2. REFRESH TOKENS TABLE (for JWT authentication)
-- =====================================================
CREATE TABLE refresh_tokens (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    token VARCHAR(500) NOT NULL,
    expires_at DATETIME NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_token (token(255)),
    INDEX idx_user_id (user_id)
) ENGINE=InnoDB;

-- =====================================================
-- 3. COUNTRIES TABLE
-- =====================================================
CREATE TABLE countries (
    id INT PRIMARY KEY AUTO_INCREMENT,
    code CHAR(2) NOT NULL UNIQUE,
    name VARCHAR(100) NOT NULL,
    currency_code CHAR(3),
    currency_symbol VARCHAR(5),
    
    INDEX idx_code (code)
) ENGINE=InnoDB;

-- =====================================================
-- 4. CITIES TABLE
-- =====================================================
CREATE TABLE cities (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    country_id INT NOT NULL,
    state_province VARCHAR(100),
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    timezone VARCHAR(50),
    cost_index TINYINT CHECK (cost_index BETWEEN 1 AND 5),
    popularity_score INT DEFAULT 0,
    description TEXT,
    image_url VARCHAR(500),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (country_id) REFERENCES countries(id),
    INDEX idx_name (name),
    INDEX idx_country (country_id),
    INDEX idx_popularity (popularity_score DESC),
    FULLTEXT INDEX ft_city_search (name, description)
) ENGINE=InnoDB;

-- =====================================================
-- 5. ACTIVITY CATEGORIES TABLE
-- =====================================================
CREATE TABLE activity_categories (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(50) NOT NULL UNIQUE,
    icon VARCHAR(50),
    color VARCHAR(20),
    description VARCHAR(255)
) ENGINE=InnoDB;

-- =====================================================
-- 6. ACTIVITIES TABLE
-- =====================================================
CREATE TABLE activities (
    id INT PRIMARY KEY AUTO_INCREMENT,
    city_id INT NOT NULL,
    category_id INT NOT NULL,
    name VARCHAR(200) NOT NULL,
    description TEXT,
    address VARCHAR(500),
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    duration_minutes INT DEFAULT 60,
    cost_range_min DECIMAL(10, 2) DEFAULT 0,
    cost_range_max DECIMAL(10, 2) DEFAULT 0,
    currency_code CHAR(3) DEFAULT 'USD',
    image_url VARCHAR(500),
    website_url VARCHAR(500),
    phone VARCHAR(30),
    opening_hours JSON,
    rating_average DECIMAL(2, 1) DEFAULT 0,
    review_count INT DEFAULT 0,
    is_must_see BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (city_id) REFERENCES cities(id) ON DELETE CASCADE,
    FOREIGN KEY (category_id) REFERENCES activity_categories(id),
    INDEX idx_city (city_id),
    INDEX idx_category (category_id),
    INDEX idx_rating (rating_average DESC),
    FULLTEXT INDEX ft_activity_search (name, description)
) ENGINE=InnoDB;

-- =====================================================
-- 7. TRIPS TABLE
-- =====================================================
CREATE TABLE trips (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    name VARCHAR(200) NOT NULL,
    description TEXT,
    start_date DATE,
    end_date DATE,
    total_budget DECIMAL(12, 2) DEFAULT 0,
    currency_code CHAR(3) DEFAULT 'USD',
    is_public BOOLEAN DEFAULT FALSE,
    cover_image_url VARCHAR(500),
    status ENUM('draft', 'planning', 'booked', 'ongoing', 'completed', 'archived') DEFAULT 'draft',
    traveler_count INT DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user (user_id),
    INDEX idx_status (status),
    INDEX idx_dates (start_date, end_date),
    INDEX idx_public (is_public)
) ENGINE=InnoDB;

-- =====================================================
-- 8. TRIP STOPS TABLE (Cities within a trip)
-- =====================================================
CREATE TABLE trip_stops (
    id INT PRIMARY KEY AUTO_INCREMENT,
    trip_id INT NOT NULL,
    city_id INT NOT NULL,
    arrival_date DATE,
    departure_date DATE,
    order_index INT NOT NULL DEFAULT 0,
    accommodation_name VARCHAR(200),
    accommodation_address VARCHAR(500),
    accommodation_budget DECIMAL(10, 2) DEFAULT 0,
    transport_mode VARCHAR(50),
    transport_budget DECIMAL(10, 2) DEFAULT 0,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (trip_id) REFERENCES trips(id) ON DELETE CASCADE,
    FOREIGN KEY (city_id) REFERENCES cities(id),
    INDEX idx_trip (trip_id),
    INDEX idx_order (trip_id, order_index)
) ENGINE=InnoDB;

-- =====================================================
-- 9. TRIP ACTIVITIES TABLE
-- =====================================================
CREATE TABLE trip_activities (
    id INT PRIMARY KEY AUTO_INCREMENT,
    trip_stop_id INT NOT NULL,
    activity_id INT,
    custom_activity_name VARCHAR(200),
    scheduled_date DATE,
    scheduled_time TIME,
    duration_minutes INT,
    estimated_cost DECIMAL(10, 2) DEFAULT 0,
    actual_cost DECIMAL(10, 2),
    order_index INT DEFAULT 0,
    notes TEXT,
    status ENUM('planned', 'booked', 'completed', 'cancelled') DEFAULT 'planned',
    booking_reference VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (trip_stop_id) REFERENCES trip_stops(id) ON DELETE CASCADE,
    FOREIGN KEY (activity_id) REFERENCES activities(id) ON DELETE SET NULL,
    INDEX idx_stop (trip_stop_id),
    INDEX idx_date (scheduled_date)
) ENGINE=InnoDB;

-- =====================================================
-- 10. BUDGETS TABLE
-- =====================================================
CREATE TABLE budgets (
    id INT PRIMARY KEY AUTO_INCREMENT,
    trip_id INT NOT NULL,
    category ENUM('transport', 'accommodation', 'food', 'activities', 'shopping', 'emergency', 'misc') NOT NULL,
    allocated_amount DECIMAL(12, 2) DEFAULT 0,
    spent_amount DECIMAL(12, 2) DEFAULT 0,
    currency_code CHAR(3) DEFAULT 'USD',
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (trip_id) REFERENCES trips(id) ON DELETE CASCADE,
    UNIQUE KEY uk_trip_category (trip_id, category),
    INDEX idx_trip (trip_id)
) ENGINE=InnoDB;

-- =====================================================
-- 11. EXPENSES TABLE (Individual expense tracking)
-- =====================================================
CREATE TABLE expenses (
    id INT PRIMARY KEY AUTO_INCREMENT,
    trip_id INT NOT NULL,
    budget_id INT,
    trip_activity_id INT,
    description VARCHAR(255) NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    currency_code CHAR(3) DEFAULT 'USD',
    expense_date DATE NOT NULL,
    payment_method VARCHAR(50),
    receipt_url VARCHAR(500),
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (trip_id) REFERENCES trips(id) ON DELETE CASCADE,
    FOREIGN KEY (budget_id) REFERENCES budgets(id) ON DELETE SET NULL,
    FOREIGN KEY (trip_activity_id) REFERENCES trip_activities(id) ON DELETE SET NULL,
    INDEX idx_trip (trip_id),
    INDEX idx_date (expense_date)
) ENGINE=InnoDB;

-- =====================================================
-- 12. SHARED TRIPS TABLE
-- =====================================================
CREATE TABLE shared_trips (
    id INT PRIMARY KEY AUTO_INCREMENT,
    trip_id INT NOT NULL,
    shared_by_user_id INT NOT NULL,
    shared_with_user_id INT,
    shared_with_email VARCHAR(255),
    permission_level ENUM('view', 'comment', 'edit') DEFAULT 'view',
    share_token VARCHAR(100) UNIQUE,
    message TEXT,
    is_accepted BOOLEAN DEFAULT FALSE,
    expires_at DATETIME,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (trip_id) REFERENCES trips(id) ON DELETE CASCADE,
    FOREIGN KEY (shared_by_user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (shared_with_user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_trip (trip_id),
    INDEX idx_token (share_token),
    INDEX idx_shared_with_email (shared_with_email)
) ENGINE=InnoDB;

-- =====================================================
-- 13. REVIEWS TABLE
-- =====================================================
CREATE TABLE reviews (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    activity_id INT,
    city_id INT,
    trip_id INT,
    rating TINYINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
    title VARCHAR(200),
    content TEXT,
    visit_date DATE,
    helpful_count INT DEFAULT 0,
    images JSON,
    is_verified BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (activity_id) REFERENCES activities(id) ON DELETE CASCADE,
    FOREIGN KEY (city_id) REFERENCES cities(id) ON DELETE CASCADE,
    FOREIGN KEY (trip_id) REFERENCES trips(id) ON DELETE SET NULL,
    INDEX idx_user (user_id),
    INDEX idx_activity (activity_id),
    INDEX idx_city (city_id),
    INDEX idx_rating (rating DESC)
) ENGINE=InnoDB;

-- =====================================================
-- 14. USER FAVORITES TABLE
-- =====================================================
CREATE TABLE user_favorites (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    activity_id INT,
    city_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (activity_id) REFERENCES activities(id) ON DELETE CASCADE,
    FOREIGN KEY (city_id) REFERENCES cities(id) ON DELETE CASCADE,
    UNIQUE KEY uk_user_activity (user_id, activity_id),
    UNIQUE KEY uk_user_city (user_id, city_id)
) ENGINE=InnoDB;

-- =====================================================
-- 15. NOTIFICATIONS TABLE
-- =====================================================
CREATE TABLE notifications (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    type ENUM('trip_reminder', 'share_invite', 'share_accepted', 'review_response', 'system') NOT NULL,
    title VARCHAR(200) NOT NULL,
    message TEXT,
    data JSON,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user (user_id),
    INDEX idx_read (user_id, is_read)
) ENGINE=InnoDB;

-- =====================================================
-- 16. COMMUNITY POSTS TABLE
-- =====================================================
CREATE TABLE community_posts (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    trip_id INT,
    content TEXT NOT NULL,
    images JSON,
    location VARCHAR(200),
    like_count INT DEFAULT 0,
    comment_count INT DEFAULT 0,
    share_count INT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (trip_id) REFERENCES trips(id) ON DELETE SET NULL,
    INDEX idx_user (user_id),
    INDEX idx_created (created_at DESC)
) ENGINE=InnoDB;

-- =====================================================
-- 17. POST LIKES TABLE
-- =====================================================
CREATE TABLE post_likes (
    id INT PRIMARY KEY AUTO_INCREMENT,
    post_id INT NOT NULL,
    user_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (post_id) REFERENCES community_posts(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY uk_post_user (post_id, user_id)
) ENGINE=InnoDB;

-- =====================================================
-- 18. POST COMMENTS TABLE
-- =====================================================
CREATE TABLE post_comments (
    id INT PRIMARY KEY AUTO_INCREMENT,
    post_id INT NOT NULL,
    user_id INT NOT NULL,
    parent_id INT,
    content TEXT NOT NULL,
    like_count INT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (post_id) REFERENCES community_posts(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (parent_id) REFERENCES post_comments(id) ON DELETE CASCADE,
    INDEX idx_post (post_id)
) ENGINE=InnoDB;

-- =====================================================
-- 19. ADMIN AUDIT LOG TABLE
-- =====================================================
CREATE TABLE audit_logs (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT,
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(50),
    entity_id INT,
    old_values JSON,
    new_values JSON,
    ip_address VARCHAR(45),
    user_agent VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_user (user_id),
    INDEX idx_entity (entity_type, entity_id),
    INDEX idx_created (created_at)
) ENGINE=InnoDB;

-- =====================================================
-- TRIGGERS
-- =====================================================

-- Update activity rating when review is added
DELIMITER //
CREATE TRIGGER after_review_insert
AFTER INSERT ON reviews
FOR EACH ROW
BEGIN
    IF NEW.activity_id IS NOT NULL THEN
        UPDATE activities 
        SET rating_average = (
            SELECT AVG(rating) FROM reviews WHERE activity_id = NEW.activity_id AND is_active = TRUE
        ),
        review_count = (
            SELECT COUNT(*) FROM reviews WHERE activity_id = NEW.activity_id AND is_active = TRUE
        )
        WHERE id = NEW.activity_id;
    END IF;
END//
DELIMITER ;

-- Update post like count
DELIMITER //
CREATE TRIGGER after_like_insert
AFTER INSERT ON post_likes
FOR EACH ROW
BEGIN
    UPDATE community_posts 
    SET like_count = like_count + 1 
    WHERE id = NEW.post_id;
END//
DELIMITER ;

DELIMITER //
CREATE TRIGGER after_like_delete
AFTER DELETE ON post_likes
FOR EACH ROW
BEGIN
    UPDATE community_posts 
    SET like_count = GREATEST(like_count - 1, 0) 
    WHERE id = OLD.post_id;
END//
DELIMITER ;

-- Update comment count
DELIMITER //
CREATE TRIGGER after_comment_insert
AFTER INSERT ON post_comments
FOR EACH ROW
BEGIN
    UPDATE community_posts 
    SET comment_count = comment_count + 1 
    WHERE id = NEW.post_id;
END//
DELIMITER ;

DELIMITER //
CREATE TRIGGER after_comment_delete
AFTER DELETE ON post_comments
FOR EACH ROW
BEGIN
    UPDATE community_posts 
    SET comment_count = GREATEST(comment_count - 1, 0) 
    WHERE id = OLD.post_id;
END//
DELIMITER ;

-- =====================================================
-- VIEWS
-- =====================================================

-- Trip summary view
CREATE VIEW v_trip_summary AS
SELECT 
    t.id,
    t.user_id,
    t.name,
    t.start_date,
    t.end_date,
    t.status,
    t.total_budget,
    t.traveler_count,
    DATEDIFF(t.end_date, t.start_date) + 1 AS duration_days,
    COUNT(DISTINCT ts.id) AS stop_count,
    COUNT(DISTINCT ta.id) AS activity_count,
    COALESCE(SUM(b.spent_amount), 0) AS total_spent
FROM trips t
LEFT JOIN trip_stops ts ON t.id = ts.trip_id
LEFT JOIN trip_activities ta ON ts.id = ta.trip_stop_id
LEFT JOIN budgets b ON t.id = b.trip_id
GROUP BY t.id;

-- City popularity view
CREATE VIEW v_city_popularity AS
SELECT 
    c.id,
    c.name,
    co.name AS country_name,
    c.popularity_score,
    COUNT(DISTINCT ts.trip_id) AS trip_count,
    COUNT(DISTINCT r.id) AS review_count,
    AVG(r.rating) AS avg_rating
FROM cities c
JOIN countries co ON c.country_id = co.id
LEFT JOIN trip_stops ts ON c.id = ts.city_id
LEFT JOIN reviews r ON c.id = r.city_id
WHERE c.is_active = TRUE
GROUP BY c.id;

COMMIT;
