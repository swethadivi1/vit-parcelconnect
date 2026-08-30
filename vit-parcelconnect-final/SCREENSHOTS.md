# Screenshot Checklist

Exact, ordered list of screens to capture for a lab report or demo. Run the backend (`npm run dev` in `backend/`) and frontend (`npm run dev` in `frontend/`) first. Use **two browser accounts** (or one normal window + one incognito window) so you can act as both a "deliverer" (trip poster) and a "requester" (parcel sender) — several screenshots need both.

Suggested accounts:
- **User A ("Deliverer")** — will post the trip.
- **User B ("Requester")** — will request a parcel on User A's trip.

Save files as `01-...png`, `02-...png` etc. so they sort in order.

---

### 1. Register page
**File:** `01-register.png`
**Click:** Go to `http://localhost:5173/register` (or click "Create an account" from the login page). Fill in Full Name, VIT Email, Password, Hostel Block, Room Number, Phone Number as **User A**. Screenshot the filled form before submitting.

### 2. Login page
**File:** `02-login.png`
**Click:** Submit registration (redirects to `/login`, or navigate there manually). Screenshot the empty/filled login form.

### 3. Dashboard (empty state)
**File:** `03-dashboard-empty.png`
**Click:** Log in as User A. You land on `/dashboard`. Screenshot it right after first login — stat boxes should show 0s and the "Quick actions" card.

### 4. Post a Trip form
**File:** `04-create-trip.png`
**Click:** From the Dashboard, click **"+ Post a Trip"** (or the **"Post a Trip"** nav-adjacent link). On `/create-trip`, fill in Pickup Location, Trip Date, Time Slot, Available Capacity. Screenshot the filled form before submitting.

### 5. My Trips (after posting)
**File:** `05-my-trips.png`
**Click:** Click **"Post Trip"** to submit (redirects to `/my-trips`). Screenshot the list showing the trip you just posted with its status badge (`Active`).

### 6. Available Trips — as User B
**File:** `06-available-trips.png`
**Click:** Log out of User A (top-right **"Logout"** button). Register/log in as **User B**. Click **"Available Trips"** in the nav bar (`/trips`). Screenshot the list showing User A's trip.

### 7. Trip Details + parcel request form
**File:** `07-trip-details.png`
**Click:** As User B, click on the trip card (or "View"/the trip row) to open `/trips/:id`. Fill in Parcel Details, Tracking ID, Locker/Shop Info. Screenshot the filled form before submitting.

### 8. My Requests (Pending)
**File:** `08-my-requests-pending.png`
**Click:** Click **"Submit Parcel Request"** (redirects to `/requests`). Screenshot the request card showing status badge `Pending`.

### 9. Incoming Requests — as User A
**File:** `09-incoming-requests.png`
**Click:** Log out, log back in as **User A**. Click **"Incoming"** in the nav bar (`/incoming`). Screenshot the card showing User B's request with the **Accept** / **Reject** buttons visible.

### 10. Request accepted
**File:** `10-request-accepted.png`
**Click:** Click **"Accept"** on the request card. Screenshot the card updating to status badge `Accepted` with the **"Mark as In Transit (picked up)"** button visible.

### 11. Marked In Transit
**File:** `11-in-transit.png`
**Click:** Click **"Mark as In Transit (picked up)"**. Screenshot the card now showing status `In Transit` with the **"Generate Delivery OTP"** button visible.

### 12. OTP generated
**File:** `12-otp-generated.png`
**Click:** Click **"Generate Delivery OTP"**. Screenshot the revealed 4-digit OTP box ("Share this OTP with the requester at handover").

### 13. OTP verification — as User B
**File:** `13-verify-otp.png`
**Click:** Log out, log back in as **User B**. Go to **"My Requests"** (`/requests`). The request now shows status `In Transit` with an OTP input field. Type the 4-digit code from step 12 into the box. Screenshot the filled input before clicking **"Verify OTP & Confirm Delivery"**.

### 14. Delivery confirmed
**File:** `14-delivery-confirmed.png`
**Click:** Click **"Verify OTP & Confirm Delivery"**. Screenshot the success banner ("OTP verified — delivery confirmed!") and the status badge now showing `Delivered`.

### 15. Transaction History — as User B
**File:** `15-transaction-history-requester.png`
**Click:** Click **"History"** in the nav bar (`/history`). Screenshot the table row for this delivery (fee, payment status, delivery status, confirmed-at timestamp).

### 16. Transaction History — as User A
**File:** `16-transaction-history-deliverer.png`
**Click:** Log back in as User A, click **"History"**. Screenshot the same transaction from the deliverer's side.

### 17. Dashboard (populated)
**File:** `17-dashboard-populated.png`
**Click:** Click **"Dashboard"** in the nav bar as User A. Screenshot the stat boxes now showing non-zero counts and the "Your recent parcel requests" card.

### 18. Profile page
**File:** `18-profile.png`
**Click:** Click **"Profile"** in the nav bar (`/profile`). Optionally edit Hostel Block/Room/Phone and click **"Save Changes"**. Screenshot the success banner ("Profile updated successfully.").

### 19. Raise a dispute — as User B
**File:** `19-api-raise-dispute.png`
**Click:** There's no "Raise Dispute" button in the UI yet, so use a REST client (Postman/curl). As User B, send `POST /api/disputes` with `Authorization: Bearer <User B token>` and a body like `{ "request_id": <id>, "complaint_description": "Parcel arrived damaged" }`. Screenshot the created dispute in the response.

### 20. Admin Dashboard — Users tab
**File:** `20-admin-users.png`
**Click:** Log in as any user, click **"Admin"** in the nav bar (`/admin`). It opens on the **Users** tab by default. Screenshot the stat boxes at the top plus the users table. Try typing in the **search box** (name/email/hostel) and screenshot the filtered result too, if you want a second shot.

### 21. Admin Dashboard — Transactions tab
**File:** `21-admin-transactions.png`
**Click:** Click the **"Transactions"** tab. Screenshot the table listing every transaction across all users, with fee, payment status, and delivery status badges.

### 22. Admin Dashboard — Disputes tab (Open)
**File:** `22-admin-disputes-open.png`
**Click:** Click the **"Disputes"** tab (note the red count badge if there's an open dispute — e.g. from step 19). Screenshot the dispute card showing status `Open` with **"Mark In Review"** and **"Mark Resolved"** buttons.

### 23. Admin Dashboard — dispute marked In Review
**File:** `23-admin-dispute-in-review.png`
**Click:** Click **"Mark In Review"** on the dispute. Screenshot the card updating to status badge `In Review`.

### 24. Admin Dashboard — dispute resolved
**File:** `24-admin-dispute-resolved.png`
**Click:** Click **"Mark Resolved"**. Screenshot the card updating to status badge `Resolved` (action buttons disappear once resolved).

### 25. Rejected request (optional alternate flow)
**File:** `25-request-rejected.png`
**Click:** As User B, submit a second parcel request on a different (or the same, if capacity allows) trip. As User A, go to **"Incoming"** and click **"Reject"** instead of Accept. Screenshot the card showing status badge `Rejected`.

### 26. Empty states (optional, for completeness)
**File:** `26-empty-states.png`
**Click:** On a freshly registered third account, visit `/my-trips`, `/requests`, and `/incoming` before doing anything. Screenshot one of the "You haven't..." / "No incoming requests yet" empty-state cards.

---

## Database screenshots (psql or a GUI like pgAdmin/DBeaver)

### 27. Schema loaded
**File:** `27-db-schema.png`
**Click:** Run `\dt` in `psql -d parcelconnect` (or open the schema tree in your GUI). Screenshot the six tables: `users`, `trips`, `parcel_requests`, `transactions`, `admins`, `disputes`.

### 28. Populated tables
**File:** `28-db-data.png`
**Click:** Run `SELECT * FROM parcel_requests;` and `SELECT * FROM transactions;` after completing the flow above. Screenshot the rows showing the delivered request and its matching transaction (OTP pin, payment_status, confirmed_at populated).

### 29. Disputes table
**File:** `29-db-disputes.png`
**Click:** Run `SELECT * FROM disputes;`. Screenshot the row from step 19, showing `resolution_status = 'Resolved'` after the Admin Dashboard actions.

---

**Total: 24 in-app/API screenshots + 3 database screenshots = 27.** Trim optional ones (25, 26) if your report only needs the core happy path (1–24, 27–29).
