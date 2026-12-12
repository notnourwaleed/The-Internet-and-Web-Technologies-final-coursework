# RoboStock

RoboStock is an equipment lending system for a university robotics club. Members can browse the club's parts (Arduino boards, motors, sensors and so on), see how many are available, and request to borrow them online. An admin approves new accounts, approves or rejects loan requests, records when an item is handed over, and confirms when it comes back, so the stock count always matches what is actually on the shelf.

The project is a Node.js and Express REST API with a MySQL database, plus a plain HTML, CSS and JavaScript front end served from the same server. All data is exchanged as JSON.

## Screenshots

| Login and sign up | Items |
|---|---|
| ![Login page](docs/screenshots/login.png) | ![Items page](docs/screenshots/items.png) |
| **My loans** | **Admin, loans desk** |
| ![My loans page](docs/screenshots/my-loans.png) | ![Admin loans](docs/screenshots/admin-loans.png) |
| **Admin, users** | **Admin, items** |
| ![Admin users](docs/screenshots/admin-users.png) | ![Admin items](docs/screenshots/admin-items.png) |

## Features

- User registration and sign-in using a username, email address, college ID and a password. The account will have to be verified by an admin in order to sign in.
- Password hashing with bcrypt and no storage or communication in plaintext.
- JWT authentication using an HttpOnly, SameSite cookie, backed by a server-side session tied to the user's IP address that expires after 2 hours of inactivity and is deleted on sign-out or ban.
- Two types of users with two roles, member and admin, checked against the database with every request made (least privilege).
- Password guessing prevention via rate limiting on sign-in and register.
- Validation of all requests and prepared statements for all SQL queries.
- Security logs of sign-ins, failed sign-in attempts and sign-outs in `auth_logs` table.
- Entire loan process: request, approval or rejection, handover (with a 7-day deadline), return request, return confirmation. Database transactions for stock changes.
- Client side pages for sign-in, item browsing and searching, personal loan tracking, and an admin dashboard for users, items and loans.

## Packages used

| Package           | Purpose                               |
|-------------------|---------------------------------------|
| express           | Web server and routing                |
| mysql2            | Connection pool and prepared statements |
| bcrypt            | Password hashing                     |
| jsonwebtoken      | Sign/verify login tokens             |
| cookie-parser     | Read login cookie                    |
| dotenv            | Get variables from .env file          |
| express-rate-limit| Login/signup rate limiting           |

## Project structure

```
server.js              starts the server and creates the database tables
index.js               Express app with middleware and routing configuration
database/              MySQL pool and CREATE TABLEs
routes/                URL configuration for auth, admin, items, and loans
controllers/           controller logic for each URL
validators/            input validation rules
middlewares/           require_login, require_admin, and rate limiter
utils/                 security logging
public/                frontend HTML, CSS and JavaScript
```

## How to run it

1. Install [Node.js](https://nodejs.org/) and MySQL.
2. Clone the repository and install the packages:
   ```
   git clone https://github.com/notnourwaleed/The-Internet-and-Web-Technologies-final-coursework.git
   cd The-Internet-and-Web-Technologies-final-coursework
   npm install
   ```
3. Create an empty database in MySQL:
   ```sql
   CREATE DATABASE robostock;
   ```
4. Create a file called `.env` in the project folder with your own values:
   ```
   PORT=5000
   DB_HOST=localhost
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=your_mysql_password
   DB_NAME=robostock
   JWT_SECRET=a_long_random_secret
   ```
5. Start the server. The tables are created automatically the first time.
   ```
   node server.js
   ```
6. Open http://localhost:5000 in your browser.

## Creating accounts

**A member account**

1. Open http://localhost:5000 and choose **Sign up**.
2. Enter a username (letters and numbers only, no spaces), an email, a college ID (for example NN2400001) and a password.
3. The account is created as a pending member. It can log in once an admin approves it.

**An admin account**

The first admin has to be set in MySQL, because only an admin can approve other accounts.

1. Sign up on the website as above.
2. In MySQL, run this command with the email you used:
   ```sql
   UPDATE users SET role = 'admin', account_status = 'approved' WHERE email = 'your@email.com';
   ```
3. Log in. The **Admin** tab now appears in the menu.

**Approving members**

As an admin, open **Admin → Users**, choose **Waiting for approval** and press **Approve** next to the account. The member can now log in.

## Test accounts

These accounts were used while testing and in the demonstration. They exist on the developer's own database, so on a fresh install create your own using the steps above.

| Role | Username | Email | College ID | Password |
|---|---|---|---|---|
| Admin | nour2 | nour2@test.com | NN2400087 | password123 |
| Member | Nourtest1 | fakeaccount@account.com | NN2100086 | Hi@21Hi@23Hi@3 |

## API overview

| Method | Route | Who |
|---|---|---|
| POST | /auth/signup | anyone |
| POST | /auth/login | anyone |
| GET | /auth/me | logged in |
| POST | /auth/logout | logged in |
| GET | /admin/users | admin |
| PATCH | /admin/users/:id/status | admin |
| GET | /items | logged in |
| POST, PATCH, DELETE | /items, /items/:id | admin |
| POST | /loans | member |
| GET | /loans/mine | logged in |
| GET | /loans | admin |
| PATCH | /loans/:id/approve, /reject, /pickup, /confirm-return | admin |
| PATCH | /loans/:id/return | member |
