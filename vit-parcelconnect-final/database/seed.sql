-- VIT ParcelConnect — Seed Data for Review-1 Demonstration

-- Clear existing data
TRUNCATE disputes, transactions, parcel_requests, trips, admins, users RESTART IDENTITY CASCADE;

-- 1. Seed Users (Password for both: password123)
INSERT INTO users (full_name, vit_email, password_hash, hostel_block, room_number, phone_number)
VALUES 
  ('Rahul Kumar', 'rahul.kumar2024@vitstudent.ac.in', '$2b$10$pEX7wDp9rgrg2GqaYNOeZuc7BPeKShPkPKS9fR9EvR0Hs2uw5X7ii', 'MH1', '204', '9876543210'),
  ('Ananya Sharma', 'ananya.sharma2024@vitstudent.ac.in', '$2b$10$pEX7wDp9rgrg2GqaYNOeZuc7BPeKShPkPKS9fR9EvR0Hs2uw5X7ii', 'LH2', '108', '9123456789');

-- 2. Seed Admins (Password: admin123)
INSERT INTO admins (name, email, password_hash)
VALUES 
  ('System Admin', 'admin@vit.ac.in', '$2b$10$oByeaN5hZzHimkEZ.5T5Wu/X4DUxWMzC240fYf1HIW7tVAAL9QDKS');

-- 3. Seed Trips (Rahul Kumar posts a trip)
INSERT INTO trips (user_id, pickup_location, trip_date, time_slot, available_capacity, status)
VALUES 
  (1, 'Main Gate Parcel Office', CURRENT_DATE + INTERVAL '1 day', '5:00 PM - 6:00 PM', 3, 'Active');

-- 4. Seed Parcel Request (Ananya Sharma requests delivery on Rahul''s trip)
INSERT INTO parcel_requests (trip_id, requester_id, parcel_details, tracking_id, locker_shop_info, delivery_status)
VALUES 
  (1, 2, 'Amazon Box (Books & Electronics)', 'TRK987654', 'Locker B-12', 'Pending');
