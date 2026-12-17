# SalonEase - Salon Management System
React (Vite) + Flask + MySQL, built in the same style as your **ecom037** project
(Flask sessions + cookies, `/admin/...` and `/user/...` routes, OTP registration, bcrypt, Redux Toolkit, Bootstrap).

Two roles: **Admin** (salon owner) and **Customer** (`user`).

## Demo logins (created by `salon.sql`)
| Role     | Email               | Password       |
|----------|---------------------|----------------|
| Admin    | admin@salon.com     | Admin@123      |
| Customer | customer@salon.com  | Customer@123   |

---
## STEP-BY-STEP (localhost)

### Step 1 - Database (MySQL 8 required: the code uses `uuid_to_bin`, same as ecom037)
```bash
mysql -u root -p < backend/salon.sql
```
(or open `backend/salon.sql` in MySQL Workbench and run it). This creates database `salondb`, the tables,
the MySQL user `flaskuser` / `admin`, and demo data (admin, customer, 7 services, 3 staff).

### Step 2 - Backend (Flask, port 5000)
Windows:
```bat
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
python app.py
```
Mac/Linux: `source venv/bin/activate` and `cp .env.example .env`.

Open http://localhost:5000 -> you should see `{"message":"Salon API is running"}`.

### Step 3 - Frontend (React, port 5173)
New terminal:
```bash
cd frontend
npm install
npm run dev
```
Open **http://localhost:5173** (use `localhost`, not `127.0.0.1`, or the session cookie will not be sent).

### Step 4 - Test it (5 minutes)
1. Login as **Admin** (choose the Admin radio button) -> Admin Dashboard.
2. Admin: Services -> add/edit/delete (with image), Staff -> add, Appointments -> manage.
3. Click **Logout**, then login as **Customer** -> Customer Dashboard.
4. Customer: Services -> Book Now -> pick date + time -> My Appointments (cancel works).
5. Back as Admin: confirm the appointment, assign staff, mark completed + paid -> revenue updates on the dashboard.
6. Logout, then press browser Back / open `/dashboard` directly -> you are sent to `/login` (session is really gone).

### Payments (Razorpay online + Pay at Salon)
After booking, the customer lands on a **Payment** page (also reachable from My Appointments -> *Pay Now*):
* **Pay Online** - Razorpay checkout (card / UPI / netbanking). The server creates the order using the price stored in the
  database, then verifies Razorpay's signature before marking the appointment paid.
* **Pay at Salon** - the appointment stays *unpaid*; the admin clicks **Mark paid (cash)** in Appointments.

Setup (test mode, no real money): Razorpay Dashboard -> switch to **Test Mode** -> Account & Settings -> API Keys -> Generate.
Put both values in `backend/.env`:
```
RAZORPAY_KEY_ID=rzp_test_xxxxxxxx
RAZORPAY_KEY_SECRET=xxxxxxxxxxxxxxxx
```
Restart Flask. Test payments: card `4111 1111 1111 1111`, any future expiry, any CVV, any OTP - or UPI id `success@razorpay`.
Without keys the "Pay Online" button is disabled and "Pay at Salon" still works.
Rules: a paid appointment cannot be cancelled online; an online payment cannot be reverted by the admin.

### OTP emails
Registration sends an OTP and the password reset sends a link. **By default they are printed in the Flask terminal**
(so you can demo without email setup). To send real emails put a Gmail *App Password* in `backend/.env`
(`SMTP_EMAIL`, `SMTP_APP_PASSWORD`).

---
## How login / session / logout works (same idea as ecom037)
* `POST /admin/login` or `/user/login` -> Flask stores `adminid` / `userid` in a server-side session (cookie `session`).
* Axios uses `withCredentials: true` (`frontend/src/api.js`) so the cookie travels with every request.
* Protected React pages (`ProtectedRoute` for admin, `UserProtectedRoute` for customer) ask the server `GET /auth/me`
  before showing the page - a stale/fake `localStorage` cannot open a dashboard.
* Any API call that returns 401 (session expired after 8h or logged out) clears local data and redirects to `/login`.
* Logout calls `/admin/logout` or `/user/logout` (session.clear() on the server) and then clears the browser data.

## Folder structure
```
backend/
  app.py            all routes (auth, services, staff, appointments, dashboards)
  cmail.py otp.py stoken.py   same helpers as ecom037
  salon.sql         schema + demo data
  static/uploads/   service images
frontend/src/
  api.js            axios instance + 401 handling
  components/       RequireRole (session check), ServiceCard, ServiceForm, useToast ...
  pages/            Login, Register, VerifyOtp, ForgotPassword, NewPassword  (your ecom037 pages, unchanged)
                    Dashboard, AdminServices, AddService, EditService, AdminStaff, AdminAppointments, AdminCustomers
  pages/User/       UserDashboard, UserServices, BookAppointment, MyAppointments, Payment
  store/            Redux: Services slice (replaces Products slice)
```

## ecom037 -> Salon mapping
| ecom037                     | Salon                                  |
|-----------------------------|----------------------------------------|
| admindata / userdata        | same tables (admin / customer)         |
| items (products)            | services                               |
| cart + orders + Razorpay    | appointments + Razorpay (`/user/payment/create`, `/user/payment/verify`) or cash |
| -                           | staff (stylists, assigned by admin)    |

## Booking rules (backend)
Future date/time only - salon hours 09:00-20:00 (service must finish before closing) - a customer cannot book the same
time twice - max simultaneous bookings = number of available staff - a staff member cannot be double-booked.

## Bugs fixed compared to ecom037
* Cookie settings `SameSite=None` + `Secure=True` do not work on `http://localhost` in every browser -> now `Lax`, not secure (fine for localhost).
* Admin logout never called the server (only the customer one did) -> both do now.
* `data.get('x').strip()` crashed on missing fields; empty phone `''` broke the UNIQUE column for the 2nd customer.
* One shared MySQL connection for all threads (breaks when React fires 2 requests at once) -> one connection per request.
* Registration response lacked `useremail` when an unverified account re-registered -> OTP page showed "Invalid access".
* Missing `return` when no image was uploaded; `'webg'` typo in allowed extensions.
* Password-reset token never expired and ignored the role -> now valid 15 min and tied to admin/customer.
* DB name mismatch (`ecom037` in SQL vs `flaskdb` in app.py) -> both `salondb` now.

## Troubleshooting
* **CORS error / not staying logged in** - open the site as `http://localhost:5173` and keep Flask on port 5000.
* **Access denied for user 'flaskuser'** - Step 1 was not run (or edit `DB_USER`/`DB_PASSWORD` in `backend/.env`).
* **Unknown function uuid_to_bin** - you have MySQL 5.7 / MariaDB; install MySQL 8.
* **Port 5173 in use** - close the other Vite window (the port is fixed on purpose, CORS allows only this origin).
