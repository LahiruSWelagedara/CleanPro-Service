# CleanPro

CleanPro is a full-stack MERN (MongoDB, Express, React, Node.js) web application designed for a premium cleaning service. It includes a user-facing booking interface and an admin dashboard for managing services, bookings, users, and reviews.

## Project Structure

The project is divided into two main directories:
- `backend/`: The Express.js server providing the RESTful API and interacting with MongoDB.
- `frontend/`: The React (Vite) single-page application.

---

## Setup Instructions

### Prerequisites
- [Node.js](https://nodejs.org/) (v16+)
- [MongoDB](https://www.mongodb.com/) (Local or Atlas)

### 1. Clone the repository

```bash
git clone <repository_url>
cd CleanPro
```

### 2. Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file based on the environment variables requirements:
   ```env
   PORT=5000
   MONGODB_URI=your_mongodb_connection_string
   JWT_SECRET=your_jwt_secret
   ADMIN_EMAIL=admin@cleanpro.com
   ADMIN_PASSWORD=Admin@123
   NODE_ENV=development
   ```
4. Run the seed script to populate initial data (optional):
   ```bash
   npm run seed
   ```
5. Start the backend development server:
   ```bash
   npm run dev
   ```
   *The server will typically run on `http://localhost:5000`.*

### 3. Frontend Setup

1. Open a new terminal tab and navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the frontend directory (you can use `env.example` as a reference):
   ```env
   VITE_API_URL=http://localhost:5000/api
   VITE_WHATSAPP_NUMBER=+94771234567
   VITE_GOOGLE_MAPS_EMBED=your_google_maps_embed_url
   ```
4. Start the frontend development server:
   ```bash
   npm run dev
   ```
   *The application will typically run on `http://localhost:5173`.*

---

## API Documentation

The backend exposes a RESTful API at `http://localhost:5000/api`. Most protected routes require a JWT token passed in the `Authorization` header as `Bearer <token>`.

### Authentication (`/api/auth`)
- `POST /register`: Register a new customer account.
- `POST /login`: Authenticate user and receive a JWT.
- `GET /me`: Get current authenticated user profile (Protected).
- `PUT /profile`: Update current user profile (Protected).

### Services (`/api/services`)
- `GET /`: Get all available cleaning services.
- `GET /:id`: Get a specific service by ID.
- `POST /`: Create a new service (Protected, Admin Only).
- `PUT /:id`: Update a service (Protected, Admin Only).
- `DELETE /:id`: Delete a service (Protected, Admin Only).

### Bookings (`/api/bookings`)
- `POST /`: Create a new booking (Protected).
- `GET /my`: Get bookings for the currently authenticated user (Protected).
- `GET /`: Get all bookings across the platform (Protected, Admin Only).
- `GET /stats`: Get booking statistics for dashboard (Protected, Admin Only).
- `DELETE /:id`: Delete or cancel a booking (Protected, Admin Only).

### Reviews (`/api/reviews`)
- `GET /`: Get all reviews (can include query parameters for filtering).
- `POST /`: Submit a new review (Protected).

### Users (`/api/users`)
- `GET /`: Get all registered users (Protected, Admin Only).

### Health Check
- `GET /api/health`: Verify if the API is running correctly.

---

## Technologies Used

**Frontend**: React (Vite), React Router DOM, Axios, React Hot Toast.
**Backend**: Node.js, Express, MongoDB (Mongoose), JWT for Authentication, bcryptjs, Multer.
