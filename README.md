# SalonEase - Salon Management System
React (Vite) + Flask + MySQL, built 
(Flask sessions + cookies, `/admin/...` and `/user/...` routes, OTP registration by email, bcrypt, Redux Toolkit, Bootstrap).

Two roles: **Admin** (salon owner) and **Customer** (`user`).
Accounts are created through the **Register** page with your email (OTP verification). Payments use **Razorpay**.

---
## 1. Requirements
* Python 3.10+  * Node.js 18+  * **MySQL 8** (the code uses `uuid_to_bin`)  * MySQL Workbench (optional)
* A Gmail account with an **App Password** (for OTP / reset emails)
* A **Razorpay** account (Test Mode keys are enough for the project)

---
## 2. Database
Run the SQL script in MySQL Workbench (or `mysql -u root -p < backend/salon.sql`). It creates database `salondb`,
the 5 tables (`admindata`, `userdata`, `services`, `staff`, `appointments`) and the MySQL user `flaskuser` / `admin`.

If your database was created before payments were added, run this once:
```sql
use salondb;
alter table appointments
  add column payment_method enum('online','cash') after notes,
  add column razorpay_orderid varchar(100) after payment_method,
  add column razorpay_paymentid varchar(100) after razorpay_orderid,
  add column paid_at datetime after razorpay_paymentid;
```

### Optional: remove the demo rows
The script may have inserted demo data (admin@salon.com, customer@salon.com, sample services and staff). To start clean:
```sql
use salondb;
delete from appointments;
delete from services;
delete from staff;
delete from userdata  where useremail='customer@salon.com';
delete from admindata where admin_useremail='admin@salon.com';
```
(Deleting the demo admin also deletes the services/staff it added, because of `on delete cascade`.)

---
## 3. Backend settings (`backend/.env`)
Create it with `copy .env.example .env` (Windows) / `cp .env.example .env` (Mac/Linux) and fill in **your own** values:
```
DB_USER=flaskuser
DB_PASSWORD=admin
DB_HOST=localhost
DB_NAME=salondb

SECRET_KEY=any-long-random-text          # signs the login session cookie
TOKEN_SECRET=another-long-random-text    # signs password-reset links
FRONTEND_URL=http://localhost:5173

# Your own Gmail (OTP + forgot-password emails)
SMTP_EMAIL=yourname@gmail.com
SMTP_APP_PASSWORD=abcdefghijklmnop

# Your own Razorpay keys (online payment)
RAZORPAY_KEY_ID=rzp_test_xxxxxxxx
RAZORPAY_KEY_SECRET=xxxxxxxxxxxxxxxx
```
Rules: no quotes, no spaces around `=`. Restart Flask after every change. Never share `.env` or upload it to GitHub (`.gitignore` already excludes it).

### 3a. Your own email (Gmail App Password)
1. Google Account -> **Security** -> turn on **2-Step Verification**.
2. Open **myaccount.google.com/apppasswords** -> create an app password named `salon` -> copy the 16 letters (remove the spaces).
3. Put your Gmail in `SMTP_EMAIL` and the 16 letters in `SMTP_APP_PASSWORD`. Your normal Gmail password will NOT work.

Result: registration OTPs and password-reset links arrive in the user's inbox (check Spam too).
If SMTP is empty or wrong, the OTP is still printed in the Flask terminal.

### 3b. Your own Razorpay keys
1. Log in at dashboard.razorpay.com and switch to **Test Mode** (toggle at the top).
2. **Account & Settings -> API Keys -> Generate Test Key** -> copy **Key Id** and **Key Secret** into `.env`.
3. Only for real money later: complete KYC, switch to **Live Mode**, generate Live keys and replace both values.
   Live keys must never be put in the frontend or shared - they stay in `backend/.env`.

Test payments (Test Mode only): card `4111 1111 1111 1111`, any future expiry, any CVV, any OTP - or UPI `success@razorpay`.

---
## 4. Run the project (2 terminals)
**Terminal 1 - Backend (port 5000)**
```bat
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python app.py
```
Open http://localhost:5000 -> `{"message":"Salon API is running"}`.

**Terminal 2 - Frontend (port 5173)**
```bash
cd frontend
npm install
npm run dev
```
Open **http://localhost:5173** (use `localhost`, not `127.0.0.1`, or the session cookie is not sent).

Next time only: `venv\Scripts\activate` + `python app.py`, and `npm run dev`.

---
## 5. First use (with your own accounts)
1. **Create the admin:** Register -> choose **Admin** -> fill the form -> OTP arrives in your email -> enter it -> Login as Admin.
2. **Admin sets up the salon:** Services -> Add Service (name, price, duration, image) and Staff -> add stylists.
3. **Create a customer:** Logout -> Register -> choose **Customer** (a different email) -> verify OTP -> Login as Customer.
4. **Customer books:** Services -> Book Now -> date + time -> Confirm -> Payment page.
5. **Customer pays:** **Pay Online** (Razorpay) or **Pay at Salon**.
6. **Admin manages:** Appointments -> assign staff, confirm, complete; for cash payments click **Mark paid (cash)**. Dashboard revenue updates.
7. **Check logout/session:** Logout, then open `http://localhost:5173/dashboard` -> you are sent to `/login`.

Note: like ecom037, anyone can register as Admin. If only the salon owner should be an admin, restrict the admin option before going live.

---
## 6. Payments (Razorpay online + Pay at Salon)
After booking, the customer lands on the **Payment** page (also: My Appointments -> **Pay Now**).
* **Pay Online** - Razorpay checkout (card / UPI / netbanking).
  1. `POST /user/payment/create` - the server creates the Razorpay order using the price stored in the database (never the browser's value).
  2. Customer pays in the Razorpay popup.
  3. `POST /user/payment/verify` - the server checks Razorpay's signature, then marks the appointment **paid (online)** and stores the payment id.
* **Pay at Salon** - appointment stays *unpaid*; admin clicks **Mark paid (cash)**.

Rules: a paid appointment cannot be cancelled online (customer contacts the salon for a refund); an online payment cannot be reverted by the admin.
Without Razorpay keys the **Pay Online** button is disabled and **Pay at Salon** still works.

---
## 7. How login / session / logout works (same idea as ecom037)
* `POST /admin/login` or `/user/login` -> Flask stores `adminid` / `userid` in a server-side session (cookie `session`, valid 8 hours).
* Axios uses `withCredentials: true` (`frontend/src/api.js`) so the cookie travels with every request.
* Protected React pages (`ProtectedRoute` for admin, `UserProtectedRoute` for customer) ask the server `GET /auth/me`
  before showing the page - a stale/fake `localStorage` cannot open a dashboard.
* Any API call that returns 401 (session expired or logged out) clears local data and redirects to `/login`.
* Logout calls `/admin/logout` or `/user/logout` (`session.clear()` on the server) and then clears the browser data.

## 8. Folder structure
```
backend/
  app.py            all routes (auth, services, staff, appointments, payment, dashboards)
  cmail.py otp.py stoken.py   helpers (email, OTP, signed tokens)
  salon.sql         database script
  .env              YOUR secrets (email, Razorpay, DB)  - not shared
  static/uploads/   service images
frontend/src/
  api.js            axios instance + 401 handling
  components/       RequireRole (session check), ServiceCard, ServiceForm, useToast ...
  pages/            Login, Register, VerifyOtp, ForgotPassword, NewPassword
                    Dashboard, AdminServices, AddService, EditService, AdminStaff, AdminAppointments, AdminCustomers
  pages/User/       UserDashboard, UserServices, BookAppointment, MyAppointments, Payment
  store/            Redux: Services slice (replaces the Products slice)
```

## 10. Booking rules (backend)
Future date/time only - salon hours 09:00-20:00 (service must finish before closing) - a customer cannot book the same
time twice - max simultaneous bookings = number of available staff - a staff member cannot be double-booked.

## 11. Bugs fixed compared to ecom037
* Cookie settings `SameSite=None` + `Secure=True` do not work on `http://localhost` in every browser -> now `Lax`, not secure (fine for localhost).
* Admin logout never called the server (only the customer one did) -> both do now.
* `data.get('x').strip()` crashed on missing fields; empty phone `''` broke the UNIQUE column for the 2nd customer.
* One shared MySQL connection for all threads (breaks when React fires 2 requests at once) -> one connection per request.
* Registration response lacked `useremail` when an unverified account re-registered -> OTP page showed "Invalid access".
* Missing `return` when no image was uploaded; `'webg'` typo in allowed extensions.
* Password-reset token never expired and ignored the role -> now valid 15 min and tied to admin/customer.
* Gmail password and Razorpay keys were hard-coded in the source -> now only in `.env`.
* DB name mismatch (`ecom037` in SQL vs `flaskdb` in app.py) -> both `salondb` now.

## 12. Troubleshooting
| Problem | Fix |
|---|---|
| CORS error / not staying logged in | Open `http://localhost:5173` (not 127.0.0.1) and keep Flask on port 5000 |
| `Access denied for user 'flaskuser'` | Database script not run, or wrong `DB_USER` / `DB_PASSWORD` in `.env` |
| `Unknown function uuid_to_bin` | You have MySQL 5.7 / MariaDB - install MySQL 8 |
| `Unknown column 'payment_method'` | Run the `alter table` from section 2 |
| OTP email not arriving | Check Spam; use the **App Password**, not the Gmail password; no spaces; restart Flask. The OTP is also printed in the Flask terminal |
| `Username and Password not accepted` (terminal) | Wrong Gmail app password, or 2-Step Verification is off |
| Pay Online button disabled | `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` missing in `.env`, or Flask not restarted |
| `Authentication failed` from Razorpay | Key Id and Secret are from different modes/keys - regenerate both in Test Mode |
| Port 5173 in use | Close the other Vite window (the port is fixed on purpose; CORS allows only this origin) |
