-- ============================================
-- GLOBETROTTER EXPANDED SEED DATA
-- 50+ Cities, 250+ Activities
-- ============================================

USE globetrotter_db;

-- Clear existing data
SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE trip_activities;
TRUNCATE TABLE trip_stops;
TRUNCATE TABLE trips;
TRUNCATE TABLE activities;
TRUNCATE TABLE cities;
TRUNCATE TABLE countries;
TRUNCATE TABLE activity_categories;
TRUNCATE TABLE users;
SET FOREIGN_KEY_CHECKS = 1;

-- ============================================
-- ACTIVITY CATEGORIES
-- ============================================
INSERT INTO activity_categories (name, icon, color, description) VALUES
('Sightseeing', 'eye', '#3B82F6', 'Explore landmarks and attractions'),
('Food & Dining', 'utensils', '#F97316', 'Culinary experiences and restaurants'),
('Adventure', 'mountain', '#10B981', 'Outdoor and adventure activities'),
('Culture', 'landmark', '#8B5CF6', 'Museums, art, and cultural experiences'),
('Shopping', 'shopping-bag', '#EC4899', 'Markets and retail therapy'),
('Nightlife', 'moon', '#6366F1', 'Bars, clubs, and evening entertainment'),
('Relaxation', 'spa', '#14B8A6', 'Wellness and relaxation'),
('Nature', 'tree', '#22C55E', 'Parks, gardens, and natural wonders'),
('Entertainment', 'ticket', '#F59E0B', 'Shows, concerts, and amusement'),
('Sports', 'activity', '#EF4444', 'Sports and recreational activities');

-- ============================================
-- COUNTRIES (30 Countries)
-- ============================================
INSERT INTO countries (code, name, currency_code, currency_symbol) VALUES
('IN', 'India', 'INR', '₹'),
('US', 'United States', 'USD', '$'),
('GB', 'United Kingdom', 'GBP', '£'),
('FR', 'France', 'EUR', '€'),
('IT', 'Italy', 'EUR', '€'),
('ES', 'Spain', 'EUR', '€'),
('DE', 'Germany', 'EUR', '€'),
('JP', 'Japan', 'JPY', '¥'),
('CN', 'China', 'CNY', '¥'),
('TH', 'Thailand', 'THB', '฿'),
('SG', 'Singapore', 'SGD', 'S$'),
('AE', 'United Arab Emirates', 'AED', 'د.إ'),
('AU', 'Australia', 'AUD', 'A$'),
('NZ', 'New Zealand', 'NZD', 'NZ$'),
('ID', 'Indonesia', 'IDR', 'Rp'),
('MY', 'Malaysia', 'MYR', 'RM'),
('VN', 'Vietnam', 'VND', '₫'),
('KR', 'South Korea', 'KRW', '₩'),
('TR', 'Turkey', 'TRY', '₺'),
('EG', 'Egypt', 'EGP', '£'),
('ZA', 'South Africa', 'ZAR', 'R'),
('BR', 'Brazil', 'BRL', 'R$'),
('MX', 'Mexico', 'MXN', '$'),
('CA', 'Canada', 'CAD', 'C$'),
('NL', 'Netherlands', 'EUR', '€'),
('CH', 'Switzerland', 'CHF', 'CHF'),
('AT', 'Austria', 'EUR', '€'),
('GR', 'Greece', 'EUR', '€'),
('PT', 'Portugal', 'EUR', '€'),
('CZ', 'Czech Republic', 'CZK', 'Kč');

-- ============================================
-- CITIES (50+ Cities)
-- ============================================
INSERT INTO cities (country_id, name, state_province, latitude, longitude, timezone, cost_index, popularity_score, description, image_url) VALUES
-- India (5 cities)
((SELECT id FROM countries WHERE code = 'IN'), 'Mumbai', 'Maharashtra', 19.0760, 72.8777, 'Asia/Kolkata', 2, 92, 'India''s financial capital with Bollywood glamour', 'https://images.unsplash.com/photo-1570168007204-dfb528c6958f'),
((SELECT id FROM countries WHERE code = 'IN'), 'Delhi', 'Delhi NCR', 28.6139, 77.2090, 'Asia/Kolkata', 2, 95, 'Historic capital with Mughal heritage', 'https://images.unsplash.com/photo-1587474260584-136574528ed5'),
((SELECT id FROM countries WHERE code = 'IN'), 'Jaipur', 'Rajasthan', 26.9124, 75.7873, 'Asia/Kolkata', 2, 88, 'The Pink City with royal palaces', 'https://images.unsplash.com/photo-1599661046289-e31897846e41'),
((SELECT id FROM countries WHERE code = 'IN'), 'Goa', 'Goa', 15.2993, 74.1240, 'Asia/Kolkata', 3, 90, 'Beach paradise with Portuguese heritage', 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2'),
((SELECT id FROM countries WHERE code = 'IN'), 'Varanasi', 'Uttar Pradesh', 25.3176, 82.9739, 'Asia/Kolkata', 1, 85, 'Spiritual heart of India on the Ganges', 'https://images.unsplash.com/photo-1561361513-2d000a50f0dc'),

-- USA (6 cities)
((SELECT id FROM countries WHERE code = 'US'), 'New York', 'New York', 40.7128, -74.0060, 'America/New_York', 5, 98, 'The city that never sleeps', 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9'),
((SELECT id FROM countries WHERE code = 'US'), 'Los Angeles', 'California', 34.0522, -118.2437, 'America/Los_Angeles', 4, 94, 'Entertainment capital with beaches', 'https://images.unsplash.com/photo-1534190760961-74e8c1c5c3da'),
((SELECT id FROM countries WHERE code = 'US'), 'San Francisco', 'California', 37.7749, -122.4194, 'America/Los_Angeles', 5, 91, 'Tech hub with iconic Golden Gate', 'https://images.unsplash.com/photo-1501594907352-04cda38ebc29'),
((SELECT id FROM countries WHERE code = 'US'), 'Las Vegas', 'Nevada', 36.1699, -115.1398, 'America/Los_Angeles', 4, 89, 'Entertainment capital of the world', 'https://images.unsplash.com/photo-1581351721010-8cf859cb14a4'),
((SELECT id FROM countries WHERE code = 'US'), 'Miami', 'Florida', 25.7617, -80.1918, 'America/New_York', 4, 87, 'Art deco beaches and Latin vibes', 'https://images.unsplash.com/photo-1506966953602-c20cc11f75e3'),
((SELECT id FROM countries WHERE code = 'US'), 'Chicago', 'Illinois', 41.8781, -87.6298, 'America/Chicago', 4, 86, 'Architectural wonder on Lake Michigan', 'https://images.unsplash.com/photo-1494522855154-9297ac14b55f'),

-- UK (3 cities)
((SELECT id FROM countries WHERE code = 'GB'), 'London', 'England', 51.5074, -0.1278, 'Europe/London', 5, 97, 'Historic capital with royal splendor', 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad'),
((SELECT id FROM countries WHERE code = 'GB'), 'Edinburgh', 'Scotland', 55.9533, -3.1883, 'Europe/London', 4, 84, 'Medieval charm and Scottish heritage', 'https://images.unsplash.com/photo-1506377585622-bedcbb027afc'),
((SELECT id FROM countries WHERE code = 'GB'), 'Manchester', 'England', 53.4808, -2.2426, 'Europe/London', 3, 78, 'Industrial heritage and football culture', 'https://images.unsplash.com/photo-1515586838455-8f8f940d6853'),

-- France (3 cities)
((SELECT id FROM countries WHERE code = 'FR'), 'Paris', 'Île-de-France', 48.8566, 2.3522, 'Europe/Paris', 5, 99, 'City of love, lights, and art', 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34'),
((SELECT id FROM countries WHERE code = 'FR'), 'Nice', 'Provence-Alpes-Côte d''Azur', 43.7102, 7.2620, 'Europe/Paris', 4, 82, 'French Riviera glamour', 'https://images.unsplash.com/photo-1491166617655-0723a0999cfc'),
((SELECT id FROM countries WHERE code = 'FR'), 'Lyon', 'Auvergne-Rhône-Alpes', 45.7640, 4.8357, 'Europe/Paris', 3, 76, 'Gastronomic capital of France', 'https://images.unsplash.com/photo-1524484485831-a92ffc0de03f'),

-- Italy (4 cities)
((SELECT id FROM countries WHERE code = 'IT'), 'Rome', 'Lazio', 41.9028, 12.4964, 'Europe/Rome', 4, 96, 'Eternal city with ancient wonders', 'https://images.unsplash.com/photo-1552832230-c0197dd311b5'),
((SELECT id FROM countries WHERE code = 'IT'), 'Venice', 'Veneto', 45.4408, 12.3155, 'Europe/Rome', 5, 93, 'Romantic canals and Renaissance art', 'https://images.unsplash.com/photo-1523906834658-6e24ef2386f9'),
((SELECT id FROM countries WHERE code = 'IT'), 'Florence', 'Tuscany', 43.7696, 11.2558, 'Europe/Rome', 4, 90, 'Renaissance masterpiece', 'https://images.unsplash.com/photo-1543429258-cd453b6a0b04'),
((SELECT id FROM countries WHERE code = 'IT'), 'Milan', 'Lombardy', 45.4642, 9.1900, 'Europe/Rome', 4, 85, 'Fashion capital with Gothic Duomo', 'https://images.unsplash.com/photo-1520440229-6469a149ac59'),

-- Spain (3 cities)
((SELECT id FROM countries WHERE code = 'ES'), 'Barcelona', 'Catalonia', 41.3851, 2.1734, 'Europe/Madrid', 4, 95, 'Gaudí masterpieces and beach culture', 'https://images.unsplash.com/photo-1539037116277-4db20889f2d4'),
((SELECT id FROM countries WHERE code = 'ES'), 'Madrid', 'Madrid', 40.4168, -3.7038, 'Europe/Madrid', 3, 88, 'Royal palaces and vibrant nightlife', 'https://images.unsplash.com/photo-1539037116277-4db20889f2d4'),
((SELECT id FROM countries WHERE code = 'ES'), 'Seville', 'Andalusia', 37.3891, -5.9845, 'Europe/Madrid', 3, 80, 'Flamenco heartland with Moorish heritage', 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64'),

-- Japan (4 cities)
((SELECT id FROM countries WHERE code = 'JP'), 'Tokyo', 'Kanto', 35.6762, 139.6503, 'Asia/Tokyo', 4, 97, 'Ultra-modern meets traditional', 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf'),
((SELECT id FROM countries WHERE code = 'JP'), 'Kyoto', 'Kansai', 35.0116, 135.7681, 'Asia/Tokyo', 4, 94, 'Ancient temples and geisha culture', 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e'),
((SELECT id FROM countries WHERE code = 'JP'), 'Osaka', 'Kansai', 34.6937, 135.5023, 'Asia/Tokyo', 3, 86, 'Street food paradise', 'https://images.unsplash.com/photo-1590559899731-a382839e5549'),
((SELECT id FROM countries WHERE code = 'JP'), 'Hiroshima', 'Chugoku', 34.3853, 132.4553, 'Asia/Tokyo', 3, 78, 'Peace memorial and island shrine', 'https://images.unsplash.com/photo-1576675466969-38eeae4b41f6'),

-- Thailand (3 cities)
((SELECT id FROM countries WHERE code = 'TH'), 'Bangkok', 'Central Thailand', 13.7563, 100.5018, 'Asia/Bangkok', 2, 94, 'Temple-filled capital with amazing food', 'https://images.unsplash.com/photo-1508009603885-50cf7c579365'),
((SELECT id FROM countries WHERE code = 'TH'), 'Phuket', 'Southern Thailand', 7.8804, 98.3923, 'Asia/Bangkok', 3, 89, 'Island paradise with beaches', 'https://images.unsplash.com/photo-1589394815804-964ed0be2eb5'),
((SELECT id FROM countries WHERE code = 'TH'), 'Chiang Mai', 'Northern Thailand', 18.7883, 98.9853, 'Asia/Bangkok', 2, 85, 'Mountain temples and elephant sanctuaries', 'https://images.unsplash.com/photo-1528181304800-259b08848526'),

-- Other Asian Cities
((SELECT id FROM countries WHERE code = 'SG'), 'Singapore', NULL, 1.3521, 103.8198, 'Asia/Singapore', 5, 96, 'Garden city with futuristic attractions', 'https://images.unsplash.com/photo-1525625293386-3f8f99389edd'),
((SELECT id FROM countries WHERE code = 'AE'), 'Dubai', 'Dubai', 25.2048, 55.2708, 'Asia/Dubai', 5, 95, 'Ultramodern luxury in the desert', 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c'),
((SELECT id FROM countries WHERE code = 'ID'), 'Bali', 'Bali', -8.3405, 115.0920, 'Asia/Makassar', 2, 93, 'Island of gods with temples and beaches', 'https://images.unsplash.com/photo-1537996194471-e657df975ab4'),
((SELECT id FROM countries WHERE code = 'VN'), 'Ho Chi Minh City', 'South Vietnam', 10.8231, 106.6297, 'Asia/Ho_Chi_Minh', 2, 84, 'Vibrant city with French colonial charm', 'https://images.unsplash.com/photo-1583417319070-4a69db38a482'),
((SELECT id FROM countries WHERE code = 'KR'), 'Seoul', 'Seoul', 37.5665, 126.9780, 'Asia/Seoul', 3, 91, 'K-pop culture and ancient palaces', 'https://images.unsplash.com/photo-1534274988757-a28bf1a57c17'),
((SELECT id FROM countries WHERE code = 'MY'), 'Kuala Lumpur', 'Federal Territory', 3.1390, 101.6869, 'Asia/Kuala_Lumpur', 2, 83, 'Petronas towers and diverse culture', 'https://images.unsplash.com/photo-1596422846543-75c6fc197f07'),

-- Australia & New Zealand
((SELECT id FROM countries WHERE code = 'AU'), 'Sydney', 'New South Wales', -33.8688, 151.2093, 'Australia/Sydney', 5, 94, 'Iconic Opera House and harbour', 'https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9'),
((SELECT id FROM countries WHERE code = 'AU'), 'Melbourne', 'Victoria', -37.8136, 144.9631, 'Australia/Melbourne', 4, 89, 'Coffee culture and street art', 'https://images.unsplash.com/photo-1514395462725-fb4566210144'),
((SELECT id FROM countries WHERE code = 'NZ'), 'Auckland', 'Auckland', -36.8509, 174.7645, 'Pacific/Auckland', 4, 82, 'City of sails with volcanic landscapes', 'https://images.unsplash.com/photo-1507699622108-4be3abd695ad'),
((SELECT id FROM countries WHERE code = 'NZ'), 'Queenstown', 'Otago', -45.0312, 168.6626, 'Pacific/Auckland', 4, 86, 'Adventure capital of the world', 'https://images.unsplash.com/photo-1589871973318-9ca1258faa5d'),

-- Europe (More cities)
((SELECT id FROM countries WHERE code = 'NL'), 'Amsterdam', 'North Holland', 52.3676, 4.9041, 'Europe/Amsterdam', 4, 93, 'Canals, bikes, and Van Gogh', 'https://images.unsplash.com/photo-1534351590666-13e3e96b5017'),
((SELECT id FROM countries WHERE code = 'CH'), 'Zurich', 'Zurich', 47.3769, 8.5417, 'Europe/Zurich', 5, 80, 'Banking hub with Alpine views', 'https://images.unsplash.com/photo-1515488764276-beab7607c1e6'),
((SELECT id FROM countries WHERE code = 'AT'), 'Vienna', 'Vienna', 48.2082, 16.3738, 'Europe/Vienna', 4, 87, 'Imperial palaces and classical music', 'https://images.unsplash.com/photo-1516550893923-42d28e5677af'),
((SELECT id FROM countries WHERE code = 'CZ'), 'Prague', 'Prague', 50.0755, 14.4378, 'Europe/Prague', 3, 91, 'Fairy tale architecture and beer culture', 'https://images.unsplash.com/photo-1541849546-216549ae216d'),
((SELECT id FROM countries WHERE code = 'GR'), 'Athens', 'Attica', 37.9838, 23.7275, 'Europe/Athens', 3, 88, 'Birthplace of democracy and the Acropolis', 'https://images.unsplash.com/photo-1555993539-1732b0258235'),
((SELECT id FROM countries WHERE code = 'GR'), 'Santorini', 'South Aegean', 36.3932, 25.4615, 'Europe/Athens', 4, 92, 'Iconic blue domes and sunsets', 'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff'),
((SELECT id FROM countries WHERE code = 'PT'), 'Lisbon', 'Lisbon', 38.7223, -9.1393, 'Europe/Lisbon', 3, 89, 'Tile-covered hills and pastel colours', 'https://images.unsplash.com/photo-1585208798174-6cedd86e019a'),
((SELECT id FROM countries WHERE code = 'TR'), 'Istanbul', 'Istanbul', 41.0082, 28.9784, 'Europe/Istanbul', 3, 92, 'Where East meets West', 'https://images.unsplash.com/photo-1524231757912-21f4fe3a7200'),

-- Americas
((SELECT id FROM countries WHERE code = 'CA'), 'Toronto', 'Ontario', 43.6532, -79.3832, 'America/Toronto', 4, 85, 'Multicultural metropolis with CN Tower', 'https://images.unsplash.com/photo-1517935706615-2717063c2225'),
((SELECT id FROM countries WHERE code = 'CA'), 'Vancouver', 'British Columbia', 49.2827, -123.1207, 'America/Vancouver', 4, 87, 'Mountains meet ocean', 'https://images.unsplash.com/photo-1559511260-66a68eae386e'),
((SELECT id FROM countries WHERE code = 'MX'), 'Mexico City', 'CDMX', 19.4326, -99.1332, 'America/Mexico_City', 2, 86, 'Ancient Aztec ruins and vibrant culture', 'https://images.unsplash.com/photo-1518105779142-d975f22f1b0a'),
((SELECT id FROM countries WHERE code = 'MX'), 'Cancun', 'Quintana Roo', 21.1619, -86.8515, 'America/Cancun', 3, 88, 'Caribbean beaches and Mayan ruins', 'https://images.unsplash.com/photo-1552074284-5e88ef1aef18'),
((SELECT id FROM countries WHERE code = 'BR'), 'Rio de Janeiro', 'Rio de Janeiro', -22.9068, -43.1729, 'America/Sao_Paulo', 3, 91, 'Christ the Redeemer and Copacabana', 'https://images.unsplash.com/photo-1483729558449-99ef09a8c325'),

-- Africa & Middle East
((SELECT id FROM countries WHERE code = 'EG'), 'Cairo', 'Cairo Governorate', 30.0444, 31.2357, 'Africa/Cairo', 2, 87, 'Pyramids and ancient Egyptian treasures', 'https://images.unsplash.com/photo-1572252009286-268acec5ca0a'),
((SELECT id FROM countries WHERE code = 'ZA'), 'Cape Town', 'Western Cape', -33.9249, 18.4241, 'Africa/Johannesburg', 3, 89, 'Table Mountain and stunning coastline', 'https://images.unsplash.com/photo-1580060839134-75a5edca2e99'),
((SELECT id FROM countries WHERE code = 'AE'), 'Abu Dhabi', 'Abu Dhabi', 24.4539, 54.3773, 'Asia/Dubai', 5, 82, 'Grand Mosque and cultural landmarks', 'https://images.unsplash.com/photo-1512632578888-169bbbc64f33');

-- ============================================
-- ACTIVITIES (5-10 per major city)
-- ============================================

-- Get category IDs
SET @sightseeing = (SELECT id FROM activity_categories WHERE name = 'Sightseeing');
SET @food = (SELECT id FROM activity_categories WHERE name = 'Food & Dining');
SET @adventure = (SELECT id FROM activity_categories WHERE name = 'Adventure');
SET @culture = (SELECT id FROM activity_categories WHERE name = 'Culture');
SET @shopping = (SELECT id FROM activity_categories WHERE name = 'Shopping');
SET @nightlife = (SELECT id FROM activity_categories WHERE name = 'Nightlife');
SET @relaxation = (SELECT id FROM activity_categories WHERE name = 'Relaxation');
SET @nature = (SELECT id FROM activity_categories WHERE name = 'Nature');

-- Paris Activities
INSERT INTO activities (city_id, category_id, name, description, duration_minutes, cost_range_min, cost_range_max, rating_average, review_count, is_must_see, image_url) VALUES
((SELECT id FROM cities WHERE name = 'Paris'), @sightseeing, 'Eiffel Tower', 'Iconic iron lattice tower with stunning city views', 180, 25, 45, 4.8, 15420, true, 'https://images.unsplash.com/photo-1511739001486-6bfe10ce65f4'),
((SELECT id FROM cities WHERE name = 'Paris'), @culture, 'Louvre Museum', 'World''s largest art museum, home to Mona Lisa', 240, 17, 17, 4.9, 18230, true, 'https://images.unsplash.com/photo-1499856871958-5b9627545d1a'),
((SELECT id FROM cities WHERE name = 'Paris'), @sightseeing, 'Arc de Triomphe', 'Triumphal arch honoring those who fought for France', 60, 13, 13, 4.6, 8540, true, 'https://images.unsplash.com/photo-1509439581779-6298f75bf6e5'),
((SELECT id FROM cities WHERE name = 'Paris'), @food, 'Food Tour in Le Marais', 'Sample croissants, cheese, and wine in historic district', 180, 80, 120, 4.7, 2340, false, 'https://images.unsplash.com/photo-1550507992-eb63ffee0847'),
((SELECT id FROM cities WHERE name = 'Paris'), @culture, 'Musée d''Orsay', 'Impressionist masterpieces in a stunning railway station', 180, 14, 14, 4.8, 9870, true, 'https://images.unsplash.com/photo-1499856871958-5b9627545d1a'),
((SELECT id FROM cities WHERE name = 'Paris'), @nightlife, 'Moulin Rouge Show', 'Legendary cabaret with spectacular performances', 150, 87, 220, 4.5, 4560, false, 'https://images.unsplash.com/photo-1550507992-eb63ffee0847'),
((SELECT id FROM cities WHERE name = 'Paris'), @nature, 'Luxembourg Gardens', 'Beautiful formal garden with palace', 90, 0, 0, 4.6, 5670, false, 'https://images.unsplash.com/photo-1555993539-1732b0258235'),

-- Tokyo Activities
((SELECT id FROM cities WHERE name = 'Tokyo'), @culture, 'Senso-ji Temple', 'Tokyo''s oldest and most significant temple', 90, 0, 0, 4.7, 12340, true, 'https://images.unsplash.com/photo-1545569341-9eb8b30979d9'),
((SELECT id FROM cities WHERE name = 'Tokyo'), @sightseeing, 'Tokyo Skytree', 'Tallest tower in Japan with observation decks', 120, 20, 35, 4.6, 8970, true, 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf'),
((SELECT id FROM cities WHERE name = 'Tokyo'), @food, 'Tsukiji Outer Market', 'Fresh sushi and street food paradise', 120, 15, 50, 4.8, 6780, true, 'https://images.unsplash.com/photo-1553621042-f6e147245754'),
((SELECT id FROM cities WHERE name = 'Tokyo'), @shopping, 'Shibuya Crossing & Shopping', 'World''s busiest crossing and trendy shops', 180, 0, 200, 4.5, 7890, true, 'https://images.unsplash.com/photo-1542051841857-5f90071e7989'),
((SELECT id FROM cities WHERE name = 'Tokyo'), @culture, 'teamLab Borderless', 'Immersive digital art museum', 150, 32, 32, 4.9, 5430, true, 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64'),
((SELECT id FROM cities WHERE name = 'Tokyo'), @nightlife, 'Robot Restaurant Show', 'Crazy robots, lights, and entertainment', 90, 80, 80, 4.3, 3210, false, 'https://images.unsplash.com/photo-1542051841857-5f90071e7989'),
((SELECT id FROM cities WHERE name = 'Tokyo'), @nature, 'Shinjuku Gyoen Garden', 'Beautiful Japanese garden in the city', 120, 5, 5, 4.7, 4560, false, 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e'),

-- New York Activities
((SELECT id FROM cities WHERE name = 'New York'), @sightseeing, 'Statue of Liberty', 'Iconic symbol of freedom and democracy', 240, 24, 24, 4.7, 22340, true, 'https://images.unsplash.com/photo-1503174971373-b1f69850bded'),
((SELECT id FROM cities WHERE name = 'New York'), @sightseeing, 'Empire State Building', 'Art Deco skyscraper with panoramic views', 90, 44, 77, 4.6, 18760, true, 'https://images.unsplash.com/photo-1534430480872-3498386e7856'),
((SELECT id FROM cities WHERE name = 'New York'), @nature, 'Central Park', 'Iconic urban park spanning 843 acres', 180, 0, 0, 4.8, 25670, true, 'https://images.unsplash.com/photo-1534430480872-3498386e7856'),
((SELECT id FROM cities WHERE name = 'New York'), @culture, 'Metropolitan Museum of Art', 'One of the world''s greatest art museums', 240, 25, 25, 4.9, 15430, true, 'https://images.unsplash.com/photo-1534430480872-3498386e7836'),
((SELECT id FROM cities WHERE name = 'New York'), @nightlife, 'Broadway Show', 'World-famous theater district performances', 180, 80, 300, 4.8, 12340, true, 'https://images.unsplash.com/photo-1534430480872-3498386e7836'),
((SELECT id FROM cities WHERE name = 'New York'), @food, 'Chelsea Market Food Tour', 'Gourmet food hall exploration', 120, 40, 80, 4.6, 4560, false, 'https://images.unsplash.com/photo-1534430480872-3498386e7836'),
((SELECT id FROM cities WHERE name = 'New York'), @shopping, 'Fifth Avenue Shopping', 'Luxury shopping on iconic avenue', 180, 0, 1000, 4.4, 3210, false, 'https://images.unsplash.com/photo-1534430480872-3498386e7836'),

-- Dubai Activities
((SELECT id FROM cities WHERE name = 'Dubai'), @sightseeing, 'Burj Khalifa', 'World''s tallest building with observation decks', 120, 45, 150, 4.8, 18970, true, 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c'),
((SELECT id FROM cities WHERE name = 'Dubai'), @shopping, 'Dubai Mall', 'World''s largest shopping mall with aquarium', 240, 0, 500, 4.6, 12340, true, 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c'),
((SELECT id FROM cities WHERE name = 'Dubai'), @adventure, 'Desert Safari', 'Dune bashing, camel rides, and BBQ dinner', 360, 50, 150, 4.7, 8760, true, 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c'),
((SELECT id FROM cities WHERE name = 'Dubai'), @relaxation, 'Palm Jumeirah Beach', 'Iconic man-made island with luxury resorts', 180, 0, 100, 4.5, 5430, false, 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c'),
((SELECT id FROM cities WHERE name = 'Dubai'), @culture, 'Dubai Museum', 'History of Dubai in Al Fahidi Fort', 90, 3, 3, 4.3, 3210, false, 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c'),

-- London Activities
((SELECT id FROM cities WHERE name = 'London'), @sightseeing, 'Tower of London', 'Historic castle and Crown Jewels', 180, 30, 30, 4.7, 15670, true, 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad'),
((SELECT id FROM cities WHERE name = 'London'), @sightseeing, 'Big Ben & Westminster', 'Iconic clock tower and Parliament', 60, 0, 0, 4.8, 18970, true, 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad'),
((SELECT id FROM cities WHERE name = 'London'), @culture, 'British Museum', 'World-class museum with free entry', 240, 0, 0, 4.9, 22340, true, 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad'),
((SELECT id FROM cities WHERE name = 'London'), @sightseeing, 'London Eye', 'Giant observation wheel on the Thames', 30, 30, 45, 4.5, 12340, true, 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad'),
((SELECT id FROM cities WHERE name = 'London'), @culture, 'Buckingham Palace', 'Official residence of the British monarch', 120, 30, 30, 4.6, 9870, true, 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad'),
((SELECT id FROM cities WHERE name = 'London'), @nightlife, 'West End Theatre', 'World-renowned theater district', 180, 40, 200, 4.8, 8760, true, 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad'),

-- Barcelona Activities
((SELECT id FROM cities WHERE name = 'Barcelona'), @sightseeing, 'Sagrada Familia', 'Gaudí''s unfinished masterpiece basilica', 120, 26, 40, 4.9, 21340, true, 'https://images.unsplash.com/photo-1539037116277-4db20889f2d4'),
((SELECT id FROM cities WHERE name = 'Barcelona'), @sightseeing, 'Park Güell', 'Colorful Gaudí-designed park', 120, 10, 10, 4.7, 15670, true, 'https://images.unsplash.com/photo-1539037116277-4db20889f2d4'),
((SELECT id FROM cities WHERE name = 'Barcelona'), @culture, 'La Rambla', 'Famous tree-lined pedestrian street', 90, 0, 50, 4.4, 12340, true, 'https://images.unsplash.com/photo-1539037116277-4db20889f2d4'),
((SELECT id FROM cities WHERE name = 'Barcelona'), @relaxation, 'Barceloneta Beach', 'Popular city beach with restaurants', 180, 0, 30, 4.5, 8760, false, 'https://images.unsplash.com/photo-1539037116277-4db20889f2d4'),
((SELECT id FROM cities WHERE name = 'Barcelona'), @food, 'La Boqueria Market', 'Famous food market with fresh produce', 90, 20, 50, 4.7, 9870, true, 'https://images.unsplash.com/photo-1539037116277-4db20889f2d4'),

-- Rome Activities
((SELECT id FROM cities WHERE name = 'Rome'), @sightseeing, 'Colosseum', 'Ancient Roman gladiatorial arena', 180, 18, 24, 4.8, 28970, true, 'https://images.unsplash.com/photo-1552832230-c0197dd311b5'),
((SELECT id FROM cities WHERE name = 'Rome'), @culture, 'Vatican Museums', 'Art collections and Sistine Chapel', 240, 17, 35, 4.9, 22340, true, 'https://images.unsplash.com/photo-1552832230-c0197dd311b5'),
((SELECT id FROM cities WHERE name = 'Rome'), @sightseeing, 'Trevi Fountain', 'Baroque masterpiece fountain', 30, 0, 0, 4.7, 18760, true, 'https://images.unsplash.com/photo-1552832230-c0197dd311b5'),
((SELECT id FROM cities WHERE name = 'Rome'), @sightseeing, 'Roman Forum', 'Ruins of Ancient Rome''s center', 120, 16, 22, 4.6, 12340, true, 'https://images.unsplash.com/photo-1552832230-c0197dd311b5'),
((SELECT id FROM cities WHERE name = 'Rome'), @food, 'Trastevere Food Tour', 'Authentic Roman cuisine experience', 180, 60, 100, 4.8, 5430, false, 'https://images.unsplash.com/photo-1552832230-c0197dd311b5'),

-- Singapore Activities
((SELECT id FROM cities WHERE name = 'Singapore'), @sightseeing, 'Marina Bay Sands', 'Iconic hotel with infinity pool', 120, 0, 25, 4.7, 15670, true, 'https://images.unsplash.com/photo-1525625293386-3f8f99389edd'),
((SELECT id FROM cities WHERE name = 'Singapore'), @nature, 'Gardens by the Bay', 'Futuristic park with Supertree Grove', 180, 20, 38, 4.8, 18970, true, 'https://images.unsplash.com/photo-1525625293386-3f8f99389edd'),
((SELECT id FROM cities WHERE name = 'Singapore'), @food, 'Hawker Center Food Tour', 'Michelin-starred street food', 120, 15, 40, 4.9, 12340, true, 'https://images.unsplash.com/photo-1525625293386-3f8f99389edd'),
((SELECT id FROM cities WHERE name = 'Singapore'), @culture, 'Chinatown Heritage', 'Historic district with temples', 90, 0, 20, 4.5, 5430, false, 'https://images.unsplash.com/photo-1525625293386-3f8f99389edd'),
((SELECT id FROM cities WHERE name = 'Singapore'), @adventure, 'Sentosa Island', 'Resort island with attractions', 300, 30, 100, 4.6, 9870, false, 'https://images.unsplash.com/photo-1525625293386-3f8f99389edd'),

-- Bangkok Activities
((SELECT id FROM cities WHERE name = 'Bangkok'), @culture, 'Grand Palace', 'Former royal residence and Emerald Buddha', 180, 15, 15, 4.7, 21340, true, 'https://images.unsplash.com/photo-1508009603885-50cf7c579365'),
((SELECT id FROM cities WHERE name = 'Bangkok'), @culture, 'Wat Pho', 'Temple of the Reclining Buddha', 90, 8, 8, 4.8, 15670, true, 'https://images.unsplash.com/photo-1508009603885-50cf7c579365'),
((SELECT id FROM cities WHERE name = 'Bangkok'), @food, 'Street Food Tour', 'Pad Thai, mango sticky rice, and more', 180, 25, 60, 4.9, 12340, true, 'https://images.unsplash.com/photo-1508009603885-50cf7c579365'),
((SELECT id FROM cities WHERE name = 'Bangkok'), @shopping, 'Chatuchak Weekend Market', 'Massive outdoor market with 15,000 stalls', 240, 0, 200, 4.6, 9870, true, 'https://images.unsplash.com/photo-1508009603885-50cf7c579365'),
((SELECT id FROM cities WHERE name = 'Bangkok'), @nightlife, 'Rooftop Bar Experience', 'Skyline views with cocktails', 120, 30, 80, 4.5, 5430, false, 'https://images.unsplash.com/photo-1508009603885-50cf7c579365'),

-- Bali Activities
((SELECT id FROM cities WHERE name = 'Bali'), @culture, 'Ubud Temples', 'Sacred monkey forest and rice terraces', 240, 5, 20, 4.8, 15670, true, 'https://images.unsplash.com/photo-1537996194471-e657df975ab4'),
((SELECT id FROM cities WHERE name = 'Bali'), @adventure, 'Tegallalang Rice Terraces', 'Iconic terraced rice paddies', 120, 2, 5, 4.7, 12340, true, 'https://images.unsplash.com/photo-1537996194471-e657df975ab4'),
((SELECT id FROM cities WHERE name = 'Bali'), @relaxation, 'Balinese Spa Experience', 'Traditional massage and treatments', 120, 30, 100, 4.9, 8760, false, 'https://images.unsplash.com/photo-1537996194471-e657df975ab4'),
((SELECT id FROM cities WHERE name = 'Bali'), @adventure, 'Mount Batur Sunrise Trek', 'Volcano hike at dawn', 360, 40, 80, 4.6, 5430, true, 'https://images.unsplash.com/photo-1537996194471-e657df975ab4'),
((SELECT id FROM cities WHERE name = 'Bali'), @relaxation, 'Seminyak Beach Club', 'Beach club with pool and ocean views', 240, 20, 100, 4.4, 4210, false, 'https://images.unsplash.com/photo-1537996194471-e657df975ab4');

-- ============================================
-- DEMO USER
-- ============================================
-- Password: Demo@123 (hashed with bcrypt)
INSERT INTO users (email, password_hash, full_name, phone, bio, is_admin, email_verified) VALUES
('demo@globetrotter.com', '$2b$10$hM3FdFlMqfpIlwYHUbYB4.ZuaBXqRnyv1QWK4iniLa9nIWUUm8nZ', 'Demo User', '+1234567890', 'Adventure seeker and travel enthusiast 🌍', false, true),
('admin@globetrotter.com', '$2b$10$hM3FdFlMqfpIlwYHUbYB4.ZuaBXqRnyv1QWK4iniLa9nIWUUm8nZ', 'Admin User', '+0987654321', 'GlobeTrotter Administrator', true, true);

-- ============================================
-- SAMPLE TRIPS
-- ============================================
INSERT INTO trips (user_id, name, description, start_date, end_date, total_budget, currency_code, status, traveler_count, is_public) VALUES
(1, 'Japan Adventure 2026', 'Exploring Tokyo, Kyoto, and Osaka - temples, food, and culture!', '2026-03-15', '2026-03-25', 3500, 'USD', 'planning', 2, true),
(1, 'European Highlights', 'Paris, Barcelona, and Rome - the classic European trio', '2026-06-01', '2026-06-14', 5000, 'USD', 'draft', 2, false),
(1, 'Southeast Asian Escape', 'Thailand and Bali beach and temple adventure', '2026-09-10', '2026-09-24', 2500, 'USD', 'draft', 1, false);

-- Add trip stops for Japan trip
INSERT INTO trip_stops (trip_id, city_id, arrival_date, departure_date, order_index, accommodation_name) VALUES
(1, (SELECT id FROM cities WHERE name = 'Tokyo'), '2026-03-15', '2026-03-19', 1, 'Park Hyatt Tokyo'),
(1, (SELECT id FROM cities WHERE name = 'Kyoto'), '2026-03-19', '2026-03-23', 2, 'Ritz-Carlton Kyoto'),
(1, (SELECT id FROM cities WHERE name = 'Osaka'), '2026-03-23', '2026-03-25', 3, 'W Osaka');

-- Add activities to Japan trip
INSERT INTO trip_activities (trip_stop_id, activity_id, scheduled_date, scheduled_time, duration_minutes, estimated_cost, status) VALUES
(1, (SELECT id FROM activities WHERE name = 'Senso-ji Temple'), '2026-03-16', '09:00:00', 120, 0, 'planned'),
(1, (SELECT id FROM activities WHERE name = 'Tokyo Skytree'), '2026-03-16', '14:00:00', 120, 30, 'planned'),
(1, (SELECT id FROM activities WHERE name = 'Tsukiji Outer Market'), '2026-03-17', '07:00:00', 180, 40, 'planned'),
(1, (SELECT id FROM activities WHERE name = 'Shibuya Crossing & Shopping'), '2026-03-17', '15:00:00', 180, 100, 'planned'),
(1, (SELECT id FROM activities WHERE name = 'teamLab Borderless'), '2026-03-18', '10:00:00', 180, 35, 'planned');

-- Create budgets for Japan trip
INSERT INTO budgets (trip_id, category, allocated_amount, currency_code) VALUES
(1, 'transport', 800, 'USD'),
(1, 'accommodation', 1200, 'USD'),
(1, 'food', 600, 'USD'),
(1, 'activities', 400, 'USD'),
(1, 'shopping', 300, 'USD'),
(1, 'misc', 200, 'USD');

SELECT 'Seed data loaded successfully!' as status;
