# Movie Ticket Booking Application

A full-stack movie ticket booking web application with:

- React + React Router frontend
- Node.js + Express backend
- SQLite persistence using Node's built-in `node:sqlite`
- JWT authentication
- bcrypt password hashing
- Admin and user role-based access

## Features

### User panel

- Register, login, and logout
- Browse movies with search and filters
- View movie details and showtimes
- Select seats from an interactive layout
- Simulate payment success, failure, or random outcome
- Save bookings and payment history
- View booking history

### Admin panel

- Dashboard with bookings, revenue, active movies, and scheduled shows
- Movie CRUD with poster URL or poster upload
- Theatre creation with automatic seat layout generation
- Show scheduling, editing, and removal
- Booking management with filters and cancellation

## Project structure

```text
.
├── backend
│   ├── public/uploads
│   └── src
│       ├── config
│       ├── controllers
│       ├── db
│       ├── middleware
│       ├── routes
│       ├── services
│       └── utils
├── frontend
│   └── src
│       ├── components
│       ├── context
│       ├── layouts
│       ├── pages
│       ├── services
│       ├── styles
│       └── utils
└── package.json
```

## Getting started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy the backend environment file if you want to customize defaults:

   ```bash
   cp backend/.env.example backend/.env
   ```

3. Seed the database:

   ```bash
   npm run seed --workspace backend
   ```

4. Start the backend:

   ```bash
   npm run dev:backend
   ```

5. Start the frontend in another terminal:

   ```bash
   npm run dev:frontend
   ```

## Demo accounts

- Admin: `admin@movies.local` / `Admin@123`
- User: `user@movies.local` / `User@123`

## Available scripts

- `npm run dev:backend` starts the API server on `http://127.0.0.1:4000`
- `npm run dev:frontend` starts Vite on `http://127.0.0.1:5173`
- `npm run seed` reseeds the SQLite database
- `npm run build` builds the frontend for production

## Core API routes

### Authentication

- `POST /api/auth/register`
- `POST /api/auth/login`

### Movies

- `GET /api/movies`
- `GET /api/movies/:movieId`
- `POST /api/movies` admin only
- `PUT /api/movies/:movieId` admin only
- `DELETE /api/movies/:movieId` admin only

### Theatres and shows

- `GET /api/theatres` admin only
- `POST /api/theatres` admin only
- `GET /api/shows/:showId/seats`
- `GET /api/shows/admin` admin only
- `POST /api/shows` admin only
- `PUT /api/shows/:showId` admin only
- `DELETE /api/shows/:showId` admin only

### Bookings and admin dashboard

- `POST /api/bookings`
- `GET /api/bookings/me`
- `GET /api/bookings/admin` admin only
- `PATCH /api/bookings/admin/:bookingId/cancel` admin only
- `GET /api/admin/dashboard` admin only

## Notes

- Seat double-booking is prevented with a SQLite transaction using `BEGIN IMMEDIATE`.
- Payment is mocked and stored as `SUCCESS` or `FAILED`.
- Failed payments stay visible in booking history without locking seats.
- Uploaded posters are stored in `backend/public/uploads`.
