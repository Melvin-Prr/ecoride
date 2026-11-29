-- ============================================
-- ECORIDE PLATFORM - SEED DATA
-- Test Data for Development and Testing
-- ============================================

-- Note: Passwords are hashed with bcrypt
-- All test passwords: "Password123!"

-- ============================================
-- USERS
-- ============================================

-- Admin user
INSERT INTO "users" ("id", "email", "pseudo", "password", "role", "credits", "suspended")
VALUES 
('admin-001', 'admin@ecoride.com', 'Admin', '$2b$10$tRHiekFvoPk.JZi9qDKfx.N.q3YGlMt1nu7twQPU.HNRUiIlin2TC', 'ADMIN', 1000, false);

-- Employee user
INSERT INTO "users" ("id", "email", "pseudo", "password", "role", "credits", "suspended")
VALUES 
('employee-001', 'employee@ecoride.com', 'Employee', '$2b$10$tRHiekFvoPk.JZi9qDKfx.N.q3YGlMt1nu7twQPU.HNRUiIlin2TC', 'EMPLOYEE', 100, false);

-- Driver users
INSERT INTO "users" ("id", "email", "pseudo", "password", "role", "credits", "suspended")
VALUES 
('driver-001', 'driver@ecoride.com', 'JeanDriver', '$2b$10$tRHiekFvoPk.JZi9qDKfx.N.q3YGlMt1nu7twQPU.HNRUiIlin2TC', 'DRIVER', 50, false),
('driver-002', 'marie.eco@ecoride.com', 'MarieEco', '$2b$10$tRHiekFvoPk.JZi9qDKfx.N.q3YGlMt1nu7twQPU.HNRUiIlin2TC', 'PASSENGER_DRIVER', 75, false),
('driver-003', 'paul.green@ecoride.com', 'PaulGreen', '$2b$10$tRHiekFvoPk.JZi9qDKfx.N.q3YGlMt1nu7twQPU.HNRUiIlin2TC', 'DRIVER', 60, false);

-- Passenger users
INSERT INTO "users" ("id", "email", "pseudo", "password", "role", "credits", "suspended")
VALUES 
('passenger-001', 'passenger@ecoride.com', 'Passenger1', '$2b$10$tRHiekFvoPk.JZi9qDKfx.N.q3YGlMt1nu7twQPU.HNRUiIlin2TC', 'PASSENGER', 50, false),
('passenger-002', 'lucie.voyage@ecoride.com', 'LucieVoyage', '$2b$10$tRHiekFvoPk.JZi9qDKfx.N.q3YGlMt1nu7twQPU.HNRUiIlin2TC', 'PASSENGER', 60, false),
('passenger-003', 'tom.travel@ecoride.com', 'TomTravel', '$2b$10$tRHiekFvoPk.JZi9qDKfx.N.q3YGlMt1nu7twQPU.HNRUiIlin2TC', 'PASSENGER', 80, false);

-- ============================================
-- VEHICLES
-- ============================================

INSERT INTO "vehicles" ("id", "licensePlate", "firstRegistrationDate", "brand", "model", "color", "energyType", "seats", "userId")
VALUES 
('vehicle-001', 'AB-123-CD', '2022-03-15', 'Tesla', 'Model 3', 'Blanc', 'ELECTRIC', 4, 'driver-001'),
('vehicle-002', 'EF-456-GH', '2020-06-01', 'Toyota', 'Prius', 'Gris', 'HYBRID', 4, 'driver-002'),
('vehicle-003', 'IJ-789-KL', '2021-09-20', 'Renault', 'Zoe', 'Bleu', 'ELECTRIC', 4, 'driver-003'),
('vehicle-004', 'MN-012-OP', '2019-01-10', 'Peugeot', '308', 'Noir', 'DIESEL', 5, 'driver-001');

-- ============================================
-- PREFERENCES
-- ============================================

INSERT INTO "preferences" ("id", "smokingAllowed", "petsAllowed", "musicAllowed", "talkingAllowed", "customPreferences", "userId")
VALUES 
('pref-001', false, true, true, true, ARRAY['Pause toutes les 2 heures'], 'driver-001'),
('pref-002', false, false, true, true, ARRAY[]::TEXT[], 'driver-002'),
('pref-003', false, true, false, false, ARRAY['Pas de nourriture dans la voiture', 'Bagage cabine uniquement'], 'driver-003');

-- ============================================
-- CARPOOLS
-- ============================================

-- Dates are relative to the day the script runs, so the demo trips are always upcoming
-- Future carpools (available for booking)
INSERT INTO "carpools" ("id", "departure", "destination", "departureDate", "departureTime", "arrivalTime", "availableSeats", "pricePerSeat", "platformPrice", "status", "driverId", "vehicleId")
VALUES 
-- Paris to Lyon trips
('carpool-001', 'Paris', 'Lyon', CURRENT_DATE + 3 + TIME '08:00', '08:00', '12:00', 3, 25, 27, 'PENDING', 'driver-001', 'vehicle-001'),
('carpool-002', 'Paris', 'Lyon', CURRENT_DATE + 5 + TIME '09:00', '09:00', '13:00', 2, 30, 32, 'PENDING', 'driver-002', 'vehicle-002'),
('carpool-003', 'Paris', 'Lyon', CURRENT_DATE + 8 + TIME '07:30', '07:30', '11:30', 4, 22, 24, 'PENDING', 'driver-003', 'vehicle-003'),

-- Paris to Marseille trips
('carpool-004', 'Paris', 'Marseille', CURRENT_DATE + 4 + TIME '06:00', '06:00', '14:00', 3, 45, 47, 'PENDING', 'driver-001', 'vehicle-004'),
('carpool-005', 'Paris', 'Marseille', CURRENT_DATE + 7 + TIME '07:00', '07:00', '15:00', 2, 50, 52, 'PENDING', 'driver-002', 'vehicle-002'),

-- Lyon to Marseille trips
('carpool-006', 'Lyon', 'Marseille', CURRENT_DATE + 6 + TIME '10:00', '10:00', '13:00', 3, 20, 22, 'PENDING', 'driver-003', 'vehicle-003'),

-- Bordeaux to Paris trips
('carpool-007', 'Bordeaux', 'Paris', CURRENT_DATE + 10 + TIME '08:00', '08:00', '14:00', 4, 35, 37, 'PENDING', 'driver-001', 'vehicle-001'),

-- Past completed carpools (for history)
('carpool-008', 'Paris', 'Lyon', CURRENT_DATE - 10 + TIME '08:00', '08:00', '12:00', 1, 25, 27, 'COMPLETED', 'driver-001', 'vehicle-001'),
('carpool-009', 'Lyon', 'Paris', CURRENT_DATE - 4 + TIME '15:00', '15:00', '19:00', 3, 28, 30, 'COMPLETED', 'driver-002', 'vehicle-002');

-- ============================================
-- BOOKINGS
-- ============================================

-- Active bookings
INSERT INTO "bookings" ("id", "carpoolId", "passengerId", "seats", "status", "confirmed")
VALUES 
('booking-001', 'carpool-001', 'passenger-001', 1, 'CONFIRMED', false),
('booking-002', 'carpool-002', 'passenger-002', 2, 'CONFIRMED', false),
('booking-003', 'carpool-004', 'passenger-003', 1, 'CONFIRMED', false);

-- Past bookings (completed trips)
-- booking-004: waiting for the passenger to confirm the trip went well
-- booking-005: confirmed by the passenger, driver paid
-- booking-006: reported by the passenger, waiting for an employee
INSERT INTO "bookings" ("id", "carpoolId", "passengerId", "seats", "status", "confirmed", "validation", "driverPaid", "reportComment")
VALUES 
('booking-004', 'carpool-008', 'passenger-001', 1, 'CONFIRMED', false, 'PENDING', false, NULL),
('booking-005', 'carpool-008', 'passenger-002', 2, 'CONFIRMED', true, 'VALIDATED', true, NULL),
('booking-006', 'carpool-009', 'passenger-003', 1, 'CONFIRMED', false, 'REPORTED', false, 'Le chauffeur est arrivé avec 45 minutes de retard et a changé le point de dépose sans prévenir.');

-- ============================================
-- REVIEWS
-- ============================================

-- Approved reviews
INSERT INTO "reviews" ("id", "rating", "comment", "status", "authorId", "recipientId", "carpoolId", "bookingId")
VALUES 
('review-001', 5, 'Excellent conducteur, très ponctuel et véhicule propre !', 'APPROVED', 'passenger-001', 'driver-001', NULL, NULL),
('review-002', 4, 'Bon trajet, musique un peu forte mais agréable.', 'APPROVED', 'passenger-002', 'driver-001', 'carpool-008', 'booking-005'),
('review-003', 5, 'Super expérience, très écologique avec la voiture électrique !', 'APPROVED', 'passenger-003', 'driver-002', NULL, NULL),
('review-004', 4, 'Bonne conduite, respect des horaires.', 'APPROVED', 'passenger-001', 'driver-002', NULL, NULL);

-- Pending reviews (waiting for employee validation)
INSERT INTO "reviews" ("id", "rating", "comment", "status", "authorId", "recipientId")
VALUES 
('review-005', 3, 'Trajet correct mais retard de 15 minutes au départ.', 'PENDING', 'passenger-002', 'driver-003'),
('review-006', 2, 'Conduite un peu sportive, pas très à l''aise.', 'PENDING', 'passenger-003', 'driver-003');

-- ============================================
-- Summary
-- ============================================
-- Users created: 8 (1 admin, 1 employee, 3 drivers, 3 passengers)
-- Vehicles created: 4 (2 electric, 1 hybrid, 1 diesel)
-- Carpools created: 9 (7 future, 2 past)
-- Bookings created: 6
-- Reviews created: 6 (4 approved, 2 pending)
-- Test password for all accounts: Password123!
