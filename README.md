# Backend Ledger

A REST API built with Node.js, Express, and MongoDB for user authentication and ledger account management.

## Features

- User registration and login with bcrypt password hashing
- JWT authentication via a cookie or the `Authorization` header
- MongoDB account records linked to users
- Double-entry ledger entries for account credits and debits
- Idempotent money transfers with transaction status tracking
- System-user route for funding account balances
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

   You can copy the included `.env.example` as a starting point.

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
| `GET` | `/` | List accounts belonging to the authenticated user | Required |
| `GET` | `/balance/:accountId` | Get the ledger-derived balance for one of the user's accounts | Required |

Send the JWT either as a cookie or as a bearer token:

```http
Authorization: Bearer <token>
```

New accounts use `ACTIVE` status and `INR` currency by default.

Get an account balance:

```http
GET /api/accounts/balance/<account-id>
Authorization: Bearer <token>
```

The response contains the numeric balance, for example:

```json
{
  "balance": 10000
}
```

### Transactions

Base path: `/api/transactions`

| Method | Path | Description | Authentication |
| --- | --- | --- | --- |
| `POST` | `/` | Transfer an amount between two accounts | Required |
| `POST` | `/system/initial-funds` | Credit an account from a system account | System user required |

Create a transfer:

```http
POST /api/transactions
Authorization: Bearer <token>
Content-Type: application/json
```

```json
{
  "formAccount": "<source-account-id>",
  "toAccount": "<destination-account-id>",
  "amount": 100,
  "idempotencyKey": "unique-transfer-key-123"
}
```

All four fields are required. Both accounts must exist and be `ACTIVE`, and the source account must have a sufficient ledger-derived balance. A successful transfer creates matching `DEBIT` and `CREDIT` ledger entries and returns the completed transaction.

Use a unique `idempotencyKey` for each transfer. Reusing a key returns the existing transaction status:

- `COMPLETED`: the original transfer was completed
- `PENDING`: the transfer is still pending
- `FAILED`: the transfer failed
- `REVERSED`: the transfer was reversed

#### System initial funding

The initial-funds route is restricted to users marked as `systemUser`:

```http
POST /api/transactions/system/initial-funds
Authorization: Bearer <system-user-token>
Content-Type: application/json
```

```json
{
  "toAccount": "<destination-account-id>",
  "amount": 10000,
  "idempotencyKey": "initial-funds-key-123"
}
```

The route uses the system user's account as the source account and credits the destination account.

### Ledger and Account Data

- Account statuses: `ACTIVE`, `FROZEN`, or `CLOSED`
- Account currency defaults to `INR`
- Ledger entry types: `DEBIT` or `CREDIT`
- Transaction statuses: `PENDING`, `COMPLETED`, `FAILED`, or `REVERSED`
- An account balance is calculated as total credits minus total debits
- Ledger entries are designed to be immutable and cannot be updated or deleted through the model middleware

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
