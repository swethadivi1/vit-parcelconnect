-- VIT ParcelConnect — Database Schema
-- Matches Lab-3 ERD entities and relationships exactly:
-- Users (1:M) Trips (1:M) Parcel_Requests (1:1) Transactions
-- Parcel_Requests (1:M) Disputes (M:1) Admins

DROP TABLE IF EXISTS disputes CASCADE;
DROP TABLE IF EXISTS transactions CASCADE;
DROP TABLE IF EXISTS parcel_requests CASCADE;
DROP TABLE IF EXISTS trips CASCADE;
DROP TABLE IF EXISTS admins CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- 2.1 Users
CREATE TABLE users (
    user_id       SERIAL PRIMARY KEY,
    full_name     VARCHAR(100)  NOT NULL,
    vit_email     VARCHAR(150)  NOT NULL UNIQUE,
    password_hash TEXT          NOT NULL,
    hostel_block  VARCHAR(50)   NOT NULL,
    room_number   VARCHAR(20)   NOT NULL,
    phone_number  VARCHAR(15)   NOT NULL,
    created_at    TIMESTAMP     NOT NULL DEFAULT NOW()
);

-- 2.2 Trips
CREATE TABLE trips (
    trip_id             SERIAL PRIMARY KEY,
    user_id             INTEGER NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    pickup_location      VARCHAR(150) NOT NULL,
    trip_date            DATE NOT NULL,
    time_slot            VARCHAR(50)  NOT NULL,
    available_capacity   INTEGER NOT NULL CHECK (available_capacity >= 0),
    status                VARCHAR(20) NOT NULL DEFAULT 'Active'
                           CHECK (status IN ('Active','Full','Completed','Cancelled'))
);

-- 2.3 Parcel_Requests
CREATE TABLE parcel_requests (
    request_id       SERIAL PRIMARY KEY,
    trip_id           INTEGER NOT NULL REFERENCES trips(trip_id) ON DELETE CASCADE,
    requester_id      INTEGER NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    parcel_details    TEXT NOT NULL,
    tracking_id       VARCHAR(100),
    locker_shop_info  VARCHAR(150),
    delivery_status   VARCHAR(20) NOT NULL DEFAULT 'Pending'
                       CHECK (delivery_status IN ('Pending','Accepted','Rejected','In Transit','Delivered','Cancelled')),
    request_date      TIMESTAMP NOT NULL DEFAULT NOW()
);

-- 2.4 Transactions (1:1 with Parcel_Requests)
CREATE TABLE transactions (
    transaction_id  SERIAL PRIMARY KEY,
    request_id      INTEGER NOT NULL UNIQUE REFERENCES parcel_requests(request_id) ON DELETE CASCADE,
    delivery_fee    NUMERIC(6,2) NOT NULL DEFAULT 40.00,
    otp_pin         VARCHAR(4),
    payment_status  VARCHAR(20) NOT NULL DEFAULT 'Pending'
                     CHECK (payment_status IN ('Pending','Success','Failed')),
    confirmed_at    TIMESTAMP
);

-- 2.5 Admins
CREATE TABLE admins (
    admin_id       SERIAL PRIMARY KEY,
    name           VARCHAR(100) NOT NULL,
    email          VARCHAR(150) NOT NULL UNIQUE,
    password_hash  TEXT NOT NULL
);

-- 2.6 Disputes
CREATE TABLE disputes (
    dispute_id            SERIAL PRIMARY KEY,
    request_id            INTEGER NOT NULL REFERENCES parcel_requests(request_id) ON DELETE CASCADE,
    admin_id              INTEGER REFERENCES admins(admin_id) ON DELETE SET NULL,
    complaint_description TEXT NOT NULL,
    resolution_status     VARCHAR(20) NOT NULL DEFAULT 'Open'
                           CHECK (resolution_status IN ('Open','In Review','Resolved')),
    created_at             TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_trips_user ON trips(user_id);
CREATE INDEX idx_requests_trip ON parcel_requests(trip_id);
CREATE INDEX idx_requests_requester ON parcel_requests(requester_id);
CREATE INDEX idx_disputes_request ON disputes(request_id);
