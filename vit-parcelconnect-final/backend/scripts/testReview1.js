const pool = require('../src/config/db');

const BASE_URL = 'http://localhost:5000/api';

async function req(path, { method = 'GET', body, token } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(`API Error [${res.status}]: ${data.error || JSON.stringify(data)}`);
  }
  return data;
}

async function runTests() {
  console.log('==================================================');
  console.log('  STARTING VIT PARCELCONNECT REVIEW-1 VERIFICATION');
  console.log('==================================================\n');

  // Test 1: Registration
  console.log('--- Test 1 — Registration ---');
  const userA = {
    full_name: 'Test Traveller',
    vit_email: 'traveller.test2026@vitstudent.ac.in',
    password: 'password123',
    hostel_block: 'MH3',
    room_number: '305',
    phone_number: '9876000001',
  };
  const regResA = await req('/auth/register', { method: 'POST', body: userA });
  console.log('✅ User A Registered:', regResA.user.vit_email);

  const dbUserA = await pool.query('SELECT * FROM users WHERE vit_email = $1', [userA.vit_email]);
  if (dbUserA.rows.length === 0) throw new Error('User A not found in PostgreSQL!');
  console.log('✅ User A verified in PostgreSQL database.\n');

  // Test 2: Login
  console.log('--- Test 2 — Login ---');
  const loginResA = await req('/auth/login', {
    method: 'POST',
    body: { vit_email: userA.vit_email, password: userA.password },
  });
  const tokenA = loginResA.token;
  if (!tokenA) throw new Error('No JWT token returned on login!');
  console.log('✅ Login successful, JWT token obtained.\n');

  // Test 3: Traveller Posts a Trip
  console.log('--- Test 3 — Traveller Posts Trip ---');
  const tripData = {
    pickup_location: 'Main Gate Parcel Office',
    trip_date: '2026-09-02',
    time_slot: '4:00 PM - 5:00 PM',
    available_capacity: 4,
  };
  const tripRes = await req('/trips', { method: 'POST', body: tripData, token: tokenA });
  const tripId = tripRes.trip_id;
  console.log('✅ Trip created with ID:', tripId);

  const dbTrip = await pool.query('SELECT * FROM trips WHERE trip_id = $1', [tripId]);
  if (dbTrip.rows.length === 0) throw new Error('Trip not found in PostgreSQL!');
  console.log('✅ Trip verified in PostgreSQL database.\n');

  // Test 4: Browse Trips
  console.log('--- Test 4 — Browse Trips ---');
  const userB = {
    full_name: 'Test Sender',
    vit_email: 'sender.test2026@vitstudent.ac.in',
    password: 'password123',
    hostel_block: 'LH1',
    room_number: '102',
    phone_number: '9876000002',
  };
  const regResB = await req('/auth/register', { method: 'POST', body: userB });
  const tokenB = regResB.token;

  const availableTrips = await req('/trips', { token: tokenB });
  const foundTrip = availableTrips.find((t) => t.trip_id === tripId);
  if (!foundTrip) throw new Error('Newly created trip not returned in browseTrips!');
  console.log('✅ Browse Trips successfully returned newly posted trip.\n');

  // Test 5: Parcel Sender Submits Parcel Request
  console.log('--- Test 5 — Parcel Sender Submits Request ---');
  const requestData1 = {
    trip_id: tripId,
    parcel_details: 'Flipkart Electronics Box',
    tracking_id: 'FKT112233',
    locker_shop_info: 'Counter 3',
  };
  const reqRes1 = await req('/requests', { method: 'POST', body: requestData1, token: tokenB });
  const requestId1 = reqRes1.request_id;
  console.log('✅ Parcel request 1 created with ID:', requestId1);

  const dbReq1 = await pool.query('SELECT * FROM parcel_requests WHERE request_id = $1', [requestId1]);
  if (dbReq1.rows.length === 0) throw new Error('Request 1 not found in PostgreSQL!');
  console.log('✅ Request 1 verified in PostgreSQL database.\n');

  // Test 6: Traveller Views Incoming Request
  console.log('--- Test 6 — Traveller Views Incoming Request ---');
  const incomingReqs = await req('/requests/incoming', { token: tokenA });
  const foundIncoming1 = incomingReqs.find((r) => r.request_id === requestId1);
  if (!foundIncoming1) throw new Error('Request 1 not found in traveller incoming requests!');
  console.log('✅ Incoming request visible to traveller.\n');

  // Test 7: Accept Request
  console.log('--- Test 7 — Traveller Accepts Request ---');
  const acceptRes = await req(`/requests/${requestId1}/accept`, { method: 'PATCH', token: tokenA });
  if (acceptRes.delivery_status !== 'Accepted') throw new Error('Request status not updated to Accepted!');
  console.log('✅ API returned status Accepted.');

  const dbAccept = await pool.query('SELECT * FROM parcel_requests WHERE request_id = $1', [requestId1]);
  if (dbAccept.rows[0].delivery_status !== 'Accepted') throw new Error('Database status not Accepted!');
  const dbTripUpdated = await pool.query('SELECT * FROM trips WHERE trip_id = $1', [tripId]);
  if (dbTripUpdated.rows[0].available_capacity !== 3) throw new Error('Trip capacity did not decrement!');
  console.log('✅ Database status updated to Accepted & trip capacity decremented.\n');

  // Test 8: Reject Request
  console.log('--- Test 8 — Traveller Rejects Request ---');
  const requestData2 = {
    trip_id: tripId,
    parcel_details: 'Heavy Oversized Crate',
    tracking_id: 'TRK999999',
  };
  const reqRes2 = await req('/requests', { method: 'POST', body: requestData2, token: tokenB });
  const requestId2 = reqRes2.request_id;

  const rejectRes = await req(`/requests/${requestId2}/reject`, { method: 'PATCH', token: tokenA });
  if (rejectRes.delivery_status !== 'Rejected') throw new Error('Request status not updated to Rejected!');

  const dbReject = await pool.query('SELECT * FROM parcel_requests WHERE request_id = $1', [requestId2]);
  if (dbReject.rows[0].delivery_status !== 'Rejected') throw new Error('Database status not Rejected!');
  console.log('✅ Request 2 rejected & database status verified as Rejected.\n');

  // Test 9: Unauthorized Access Protection
  console.log('--- Test 9 — Unauthorized Access ---');
  try {
    await req(`/requests/${requestId1}/accept`, { method: 'PATCH', token: tokenB });
    throw new Error('Unauthorized user was able to accept a request on someone else trip!');
  } catch (err) {
    if (err.message.includes('Only the trip owner')) {
      console.log('✅ Unauthorized request modification correctly blocked (403 Forbidden).');
    } else {
      throw err;
    }
  }

  console.log('\n==================================================');
  console.log('  ALL 9 REVIEW-1 TESTS PASSED SUCCESSFULLY! 🎉');
  console.log('==================================================');
  pool.end();
}

runTests().catch((err) => {
  console.error('\n❌ TEST FAILED:', err);
  pool.end();
  process.exit(1);
});
