# LeadFlow

A lead distribution platform that routes customer service requests to providers using round-robin allocation, quota enforcement, and real-time updates.

Built this to solve a specific problem: how do you fairly distribute incoming leads across multiple service providers without overrunning quotas or duplicating assignments, even under heavy concurrent load?

## Features

- **Round-robin allocation** — leads rotate across eligible providers sequentially
- **Quota management** — each provider has a monthly cap that's strictly enforced
- **Duplicate prevention** — same phone + service combination is blocked at the DB level
- **Webhook idempotency** — duplicate webhook calls are caught using unique event IDs
- **Concurrency safety** — MongoDB transactions prevent race conditions during simultaneous requests
- **Real-time dashboard** — Socket.IO pushes updates to all connected clients instantly

## Tech Stack

| Layer | Tech |
|-------|------|
| Frontend | Next.js, Tailwind CSS |
| Backend | Express.js, Node.js |
| Database | MongoDB (Mongoose) |
| Real-time | Socket.IO |

## Project Structure

```
LeadFlow/
├── client/                   # Next.js frontend
│   └── src/
│       ├── app/
│       │   ├── dashboard/    # Live provider monitoring
│       │   ├── request-service/  # Lead submission form
│       │   └── test-tools/   # System verification suite
│       └── components/
│           └── Navbar.jsx
├── server/                   # Express backend
│   └── src/
│       ├── controllers/      # Route handlers
│       ├── models/           # Mongoose schemas
│       ├── routes/           # API endpoints
│       ├── services/         # Lead allocation logic
│       ├── config/           # DB connection
│       └── seed/             # Database seeder
└── docker-compose.yml
```

## Setup

### Prerequisites

- Node.js 18+
- MongoDB running locally (or use Docker)

### Backend

```bash
cd server
npm install
cp .env.example .env   # add your MONGO_URI
npm run seed            # populate providers
npm run dev
```

### Frontend

```bash
cd client
npm install
npm run dev
```

Backend runs on `http://localhost:5000`, frontend on `http://localhost:3000`.

## Docker Setup

Run everything with one command:

```bash
docker-compose up --build
```

This starts MongoDB, the Express server, and the Next.js frontend. Data persists in a Docker volume.

## Environment Variables

### Server (`server/.env`)

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `5000` | Backend port |
| `MONGO_URI` | `mongodb://localhost:27017/leadflow` | MongoDB connection string |

### Client

The frontend currently connects to `http://localhost:5000` directly. For production, update the API URLs in the page components.

## How Allocation Works

When a lead comes in:

1. The system finds all providers registered for that service category
2. One provider is **mandatory** (Provider5 gets every lead for that service)
3. A second provider is selected from the remaining pool using **round-robin rotation**
4. Both providers' quotas are decremented atomically inside a MongoDB transaction
5. If a provider's quota hits zero, they're skipped until reset

The round-robin index is stored in a separate `AllocationState` collection so it persists across server restarts.

## Concurrency Handling

All quota deductions happen inside MongoDB transactions. If two requests hit simultaneously and try to grab the last quota slot, one will succeed and the other will get a proper error — no double-counting.

## Webhook Idempotency

The `/api/webhook/reset` endpoint accepts an `eventId`. First call processes normally. Any subsequent call with the same `eventId` returns a "already processed" response without touching the database. Event IDs are stored in the `WebhookEvent` collection.

## Test Tools

The `/test-tools` page lets you:

- **Reset quotas** — restore all providers to default allocation
- **Test idempotency** — fire 3 duplicate webhook requests
- **Stress test** — send 10 concurrent lead requests
- **Test duplicates** — submit the same lead twice
- **Test round-robin** — verify leads go to different providers

## Future Improvements

- Add authentication and role-based access control
- Provider management UI (add/edit/remove providers)
- Lead history and audit logging
- Email/SMS notifications on lead assignment
- Rate limiting on public API endpoints
