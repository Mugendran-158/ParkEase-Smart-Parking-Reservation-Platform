-- ========================================================
-- ParkEase – Smart Parking Reservation Platform
-- Seed Data for Development and Testing
-- Database: parkease_db
-- ========================================================

USE parkease_db;

-- Passwords below are hashed for 'Password@123' using BCrypt (10 rounds):
-- $2a$10$e8b.W0KqJ3iO9lR0VwX61.V3uVnLhS7k14uV8J9lQ0wP61sJ7n0mS
-- Note: Spring Boot DataInitializer also automatically initializes default admin & demo users if missing.

INSERT INTO users (id, full_name, email, phone, password, role, active, created_at)
VALUES 
(1, 'System Administrator', 'admin@parkease.com', '+1-800-555-0100', '$2a$10$GRLdNijSQMUvl/au9ofL.eDwmoohzzS7.2aOehhKlIxGT9/NYaPzG', 'ROLE_ADMIN', TRUE, NOW()),
(2, 'John Doe', 'john.doe@example.com', '+1-800-555-0101', '$2a$10$GRLdNijSQMUvl/au9ofL.eDwmoohzzS7.2aOehhKlIxGT9/NYaPzG', 'ROLE_CUSTOMER', TRUE, NOW()),
(3, 'Sarah Connor', 'sarah.c@example.com', '+1-800-555-0102', '$2a$10$GRLdNijSQMUvl/au9ofL.eDwmoohzzS7.2aOehhKlIxGT9/NYaPzG', 'ROLE_CUSTOMER', TRUE, NOW())
ON DUPLICATE KEY UPDATE full_name=VALUES(full_name);

INSERT INTO vehicles (id, user_id, vehicle_number, vehicle_type, created_at)
VALUES
(1, 2, 'KA-01-AB-1234', 'CAR', NOW()),
(2, 2, 'KA-01-EV-5678', 'ELECTRIC', NOW()),
(3, 3, 'MH-02-CD-9999', 'SUV', NOW())
ON DUPLICATE KEY UPDATE vehicle_number=VALUES(vehicle_number);

INSERT INTO parking_locations (id, name, address, city, description, contact_number, facilities, active, created_at)
VALUES
(1, 'Metro Center Parking Plaza', '100 Downtown Boulevard, Central Business District', 'Bengaluru', 'Prime multi-level secure parking facility adjacent to Central Metro Station. Features 24/7 surveillance, EV fast chargers, and covered bays.', '+91 98765 43210', 'CCTV, 24/7 Security, Covered Roof, EV Fast Charging, Elevators', TRUE, NOW()),
(2, 'Tech Hub Silicon Tower Parking', '45 Electronic City Phase 1, Near Infosys Gate 2', 'Bengaluru', 'Modern smart parking with automated license plate recognition, wide bays, and reserved spots for premium vehicles.', '+91 98765 43211', 'CCTV, EV Charging, Valet Assistance, Automated Boom Barriers', TRUE, NOW()),
(3, 'Skyline Mall & Airport Transit Parking', '88 Airport Link Road, North Sector', 'Bengaluru', 'Spacious long-term and short-term parking with shuttle bus transit to airport terminals and direct mall connectivity.', '+91 98765 43212', 'CCTV, 24/7 Security, Car Wash, Luggage Assistance, Covered Parking', TRUE, NOW()),
(4, 'Marine Drive Harbour Bay Parking', '12 Coastal Express Road, South Promenade', 'Mumbai', 'Premium waterfront parking location offering direct access to the promenade, corporate centers, and financial district.', '+91 98765 43213', 'CCTV, Security Guard, Valet, Covered Parking', TRUE, NOW())
ON DUPLICATE KEY UPDATE name=VALUES(name);

INSERT INTO parking_slots (id, location_id, slot_number, vehicle_type, price_per_hour, active, created_at)
VALUES
-- Location 1: Metro Center (Slots 1-8)
(1, 1, 'A-01', 'CAR', 40.00, TRUE, NOW()),
(2, 1, 'A-02', 'CAR', 40.00, TRUE, NOW()),
(3, 1, 'A-03', 'CAR', 40.00, TRUE, NOW()),
(4, 1, 'B-01', 'SUV', 50.00, TRUE, NOW()),
(5, 1, 'B-02', 'SUV', 50.00, TRUE, NOW()),
(6, 1, 'E-01', 'ELECTRIC', 60.00, TRUE, NOW()),
(7, 1, 'M-01', 'MOTORCYCLE', 20.00, TRUE, NOW()),
(8, 1, 'M-02', 'MOTORCYCLE', 20.00, TRUE, NOW()),

-- Location 2: Tech Hub (Slots 9-14)
(9, 2, 'TH-C1', 'CAR', 50.00, TRUE, NOW()),
(10, 2, 'TH-C2', 'CAR', 50.00, TRUE, NOW()),
(11, 2, 'TH-S1', 'SUV', 65.00, TRUE, NOW()),
(12, 2, 'TH-E1', 'ELECTRIC', 70.00, TRUE, NOW()),
(13, 2, 'TH-M1', 'MOTORCYCLE', 25.00, TRUE, NOW()),
(14, 2, 'TH-M2', 'MOTORCYCLE', 25.00, TRUE, NOW()),

-- Location 3: Skyline Mall (Slots 15-20)
(15, 3, 'SK-01', 'CAR', 35.00, TRUE, NOW()),
(16, 3, 'SK-02', 'CAR', 35.00, TRUE, NOW()),
(17, 3, 'SK-03', 'SUV', 45.00, TRUE, NOW()),
(18, 3, 'SK-04', 'ELECTRIC', 55.00, TRUE, NOW()),
(19, 3, 'SK-M1', 'MOTORCYCLE', 15.00, TRUE, NOW()),
(20, 3, 'SK-M2', 'MOTORCYCLE', 15.00, TRUE, NOW()),

-- Location 4: Marine Drive (Slots 21-25)
(21, 4, 'MD-01', 'CAR', 60.00, TRUE, NOW()),
(22, 4, 'MD-02', 'CAR', 60.00, TRUE, NOW()),
(23, 4, 'MD-03', 'SUV', 80.00, TRUE, NOW()),
(24, 4, 'MD-E1', 'ELECTRIC', 90.00, TRUE, NOW()),
(25, 4, 'MD-M1', 'MOTORCYCLE', 30.00, TRUE, NOW())
ON DUPLICATE KEY UPDATE slot_number=VALUES(slot_number);
