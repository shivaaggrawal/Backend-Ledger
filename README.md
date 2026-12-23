# Backend Ledger

A Node.js and Express backend for user registration and login, using MongoDB for persistence and JWTs for authentication.

## Requirements

- Node.js and npm
- A MongoDB instance (local or hosted)

## Setup

1. Install dependencies:

   ```sh
   npm install
   ```

2. Create a `.env` file in the project root using `.env.example` as a template. Set `MONGO_URI` to your MongoDB connection string and replace `JWT_SECRET` with a strong, private value.

3. Start the development server:

   ```sh
   npm run dev
   ```

   The server listens on `http://localhost:3000`. To run without nodemon, use `npm start`.

## Authentication API

All endpoints are prefixed with `/api/auth`.

| Method | Path | Description |
| --- | --- | --- |
| `POST` | `/register` | Create an account |
| `POST` | `/login` | Authenticate an account |

Both endpoints accept JSON. For example:

```json
{
  "email": "user@example.com",
  "name": "Example User",
  "password": "your-password"
}
```

Registration requires `email`, `name`, and `password`; passwords must be at least six characters. Login accepts `email` and `password`. Successful requests return a JWT in the JSON response and set it in a `token` cookie.

## Configuration

| Variable | Description |
| --- | --- |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret used to sign authentication tokens |

Keep real credentials and secrets out of version control. The `.env` file is ignored by Git.
