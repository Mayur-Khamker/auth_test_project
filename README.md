# Full Stack Authentication System

A complete authentication starter built with:

- React + Vite
- React Router
- Axios
- Node.js + Express
- MongoDB + Mongoose
- JWT authentication
- bcrypt password hashing

## Project Structure

```text
auth-systum/
  client/
    src/
      components/
      pages/
      services/
  server/
    config/
    controllers/
    middleware/
    models/
    routes/
    utils/
```

## Backend API

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/user/profile`
- `GET /api/admin/dashboard`

## Quick Start

1. Install dependencies in both apps:

   ```bash
   cd server && npm install
   cd ../client && npm install
   ```

2. Create environment files:

   - Copy `server/.env.example` to `server/.env`
   - Copy `client/.env.example` to `client/.env`

3. Start the backend:

   ```bash
   cd server
   npm run dev
   ```

4. Start the frontend:

   ```bash
   cd client
   npm run dev
   ```

## Notes

- New users register with the default `user` role.
- To test admin-only access, update a user document in MongoDB and set `role: "admin"`.
- The frontend stores the JWT in `localStorage` for simplicity in this starter project.

