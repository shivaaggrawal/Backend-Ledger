# Backend Ledger

A REST API built with Node.js, Express, and MongoDB for user authentication and ledger account management.

## Features

- User registration and login with bcrypt password hashing
- JWT authentication via a cookie or the `Authorization` header
- MongoDB account records linked to users
- Gmail OAuth2 welcome emails after registration and transaction notifications
- Mongoose timestamps and schema validation

## Requirements

- Node.js
- pnpm or npm
- MongoDB (local or hosted)

## Getting Started

1. Install dependencies:

   ```sh
   pnpm install
   ```

2. Create a `.env` file in the project root:

   ```dotenv
   MONGO_URI=mongodb://127.0.0.1:27017/backend-ledger
   JWT_SECRET=replace-with-a-long-random-secret

   EMAIL_USER=your-gmail-address
   CLIENT_ID=your-google-oauth2-client-id
   CLIENT_SECRET=your-google-oauth2-client-secret
   REFRESH_TOKEN=your-google-oauth2-refresh-token
   ```

3. Start the development server:

   ```sh
   pnpm dev
   ```

   The API listens on `http://localhost:3000`.

   For a normal start without Nodemon:

   ```sh
   pnpm start
   ```

## API

### Authentication

Base path: `/api/auth`

| Method | Path | Description |
| --- | --- | --- |
| `POST` | `/register` | Register a user |
| `POST` | `/login` | Authenticate a user |

Register a user:

```json
POST /api/auth/register
{
  "email": "user@example.com",
  "name": "Example User",
  "password": "your-password"
}
```

Password requirements:

- Required
- At least 6 characters

The registration and login responses include a JWT and set a `token` cookie. The token expires after 1 hour.

Log in:

```json
POST /api/auth/login
{
  "email": "user@example.com",
  "password": "your-password"
}
```

### Accounts

Base path: `/api/accounts`

| Method | Path | Description | Authentication |
| --- | --- | --- | --- |
| `POST` | `/` | Create an account for the authenticated user | Required |

Send the JWT either as a cookie or as a bearer token:

```http
Authorization: Bearer <token>
```

New accounts use `ACTIVE` status and `INR` currency by default.

## Environment Variables

| Variable | Required | Description |
| --- | --- | --- |
| `MONGO_URI` | Yes | MongoDB connection string |
| `JWT_SECRET` | Yes | Secret used to sign and verify JWTs |
| `EMAIL_USER` | For email | Gmail account used as the sender |
| `CLIENT_ID` | For email | Google OAuth2 client ID |
| `CLIENT_SECRET` | For email | Google OAuth2 client secret |
| `REFRESH_TOKEN` | For email | Google OAuth2 refresh token |

Keep real credentials out of Git. `.env` and `.env.*` are ignored, except `.env.example`.

## Project Structure

```text
src/
  app.js                  Express app and route registration
  config/db.js            MongoDB connection
  controllers/            Request handlers
  middleware/             Authentication middleware
  models/                 Mongoose models
  routes/                 Express routes
  services/email.service.js
server.js                 Database startup and HTTP listener
```
