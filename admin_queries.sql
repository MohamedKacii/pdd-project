-- ==========================================
-- ADMIN PANEL QUERIES (PostgreSQL)
-- These queries correspond to the features available
-- on the left-side navigation in the Admin Panel
-- ==========================================

-- 1. Dashboard & Analytics
-- ------------------------------------------
-- Get total and active buses
SELECT COUNT(*) as total_buses FROM buses;
SELECT COUNT(*) as active_buses FROM buses WHERE status = 1; /* 1 = EN_SERVICE */

-- Get today's trips and completion stats
SELECT COUNT(*) as total_today_trips FROM trips WHERE DATE(trip_date) = CURRENT_DATE;
SELECT COUNT(*) as completed_today_trips FROM trips WHERE DATE(trip_date) = CURRENT_DATE AND actual_arrival IS NOT NULL;

-- Get count of active subscriptions
SELECT COUNT(*) as active_subscriptions FROM student_subscriptions WHERE is_active = true;

-- Get active incidents count
SELECT COUNT(*) as active_incidents FROM incidents WHERE status != 2; /* 2 = RESOLU */

-- Get recent incidents for dashboard feed
SELECT id, category, description, status 
FROM incidents 
ORDER BY id DESC 
LIMIT 5;


-- 2. Buses
-- ------------------------------------------
-- Get all buses
SELECT * FROM buses ORDER BY id;


-- 3. Assignments (Bus Assignments)
-- ------------------------------------------
-- Get all bus assignments with related bus, route, and driver details
SELECT ba.*, 
       b.registration_number, 
       r.name as route_name, 
       dp.license_number,
       u.first_name as driver_first_name,
       u.last_name as driver_last_name
FROM bus_assignments ba
LEFT JOIN buses b ON ba.bus_id = b.id
LEFT JOIN routes r ON ba.route_id = r.id
LEFT JOIN driver_profiles dp ON ba.driver_id = dp.id
LEFT JOIN users u ON dp.user_id = u.id
ORDER BY ba.id;


-- 4. Drivers
-- ------------------------------------------
-- Get all driver profiles with their user account information
SELECT dp.id, dp.license_number, dp.experience_years, dp.is_available,
       u.first_name, u.last_name, u.email, u.phone_number
FROM driver_profiles dp
JOIN users u ON dp.user_id = u.id
ORDER BY u.last_name, u.first_name;


-- 5. Incidents
-- ------------------------------------------
-- Get all incidents with related trip or bus info
SELECT i.*, 
       b.registration_number,
       t.trip_date
FROM incidents i
LEFT JOIN buses b ON i.bus_id = b.id
LEFT JOIN trips t ON i.trip_id = t.id
ORDER BY i.reported_at DESC;


-- 6. Notifications
-- ------------------------------------------
-- Get recent unread notifications
SELECT * FROM notifications 
WHERE is_read = false 
ORDER BY created_at DESC;


-- 7. Routes & Route Stops
-- ------------------------------------------
-- Get all routes
SELECT * FROM routes ORDER BY name;

-- Get all stops for a specific route (e.g., Route ID 1) in order
SELECT rs.stop_order, rs.distance_from_start, rs.estimated_time_from_start,
       s.name as stop_name, s.latitude, s.longitude
FROM route_stops rs
JOIN stops s ON rs.stop_id = s.id
WHERE rs.route_id = 1
ORDER BY rs.stop_order;


-- 8. Schedules
-- ------------------------------------------
-- Get all schedules with related route and bus
SELECT s.id, s.departure_time, s.estimated_arrival_time, s.days_of_week,
       r.name as route_name, 
       b.registration_number as bus_registration
FROM schedules s
JOIN routes r ON s.route_id = r.id
LEFT JOIN buses b ON s.bus_id = b.id
ORDER BY s.departure_time;


-- 9. Stops
-- ------------------------------------------
-- Get all stops
SELECT * FROM stops ORDER BY name;


-- 10. Subscriptions
-- ------------------------------------------
-- Get all student subscriptions with student details
SELECT ss.id, ss.start_date, ss.end_date, ss.is_active, ss.qr_code_data,
       sp.student_card_id, sp.faculty,
       u.first_name, u.last_name, u.email,
       r.name as route_name
FROM student_subscriptions ss
JOIN student_profiles sp ON ss.student_id = sp.id
JOIN users u ON sp.user_id = u.id
JOIN routes r ON ss.route_id = r.id
ORDER BY ss.start_date DESC;


-- 11. Trips
-- ------------------------------------------
-- Get all trips with schedule and route details
SELECT t.id, t.trip_date, t.actual_departure, t.actual_arrival, t.occupancy_count, t.status,
       s.departure_time as scheduled_departure,
       r.name as route_name
FROM trips t
JOIN schedules s ON t.schedule_id = s.id
JOIN routes r ON s.route_id = r.id
ORDER BY t.trip_date DESC, t.actual_departure DESC;


-- 12. Users
-- ------------------------------------------
-- Get all users filtered by role (e.g., role = 0 for Admin, 1 for Student, 2 for Driver)
SELECT id, email, first_name, last_name, phone_number, role, created_at
FROM users
ORDER BY created_at DESC;
