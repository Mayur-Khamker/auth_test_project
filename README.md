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

pics...

<img width="1899" height="970" alt="Screenshot 2026-03-19 152719" src="https://github.com/user-attachments/assets/34969157-bc81-4b04-bed1-025b80dd8bd0" />
<img width="1904" height="965" alt="Screenshot 2026-03-19 152745" src="https://github.com/user-attachments/assets/d87b75e8-cc13-43ba-8d06-01af9eb7fe09" />
<img width="1906" height="972" alt="Screenshot 2026-03-19 152755" src="https://github.com/user-attachments/assets/ed9f5dad-1ac5-429a-9b78-69b9fac66eb0" />
<img width="1906" height="970" alt="Screenshot 2026-03-19 152832" src="https://github.com/user-attachments/assets/e7571570-3789-4bc6-907d-1415e118f467" />
<img width="1904" height="970" alt="Screenshot 2026-03-19 152844" src="https://github.com/user-attachments/assets/28e24881-1d39-4f5d-afc3-d6c4d0fa4a60" />
<img width="1566" height="590" alt="Screenshot 2026-03-17 160955" src="https://github.com/user-attachments/assets/545fbc06-2950-4033-935e-c5f15e99f987" />
