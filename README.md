# Event Platform Backend

RESTful API built with Node.js, Express, and MongoDB.

## Setup

```bash
npm install
cp .env.example .env   # fill in your values
npm run dev
```

## Environment Variables

| Variable | Description |
|---|---|
| `MONGO_URI` | MongoDB connection string |
| `PORT` | Server port (default: 5000) |
| `CLIENT_ORIGIN` | Allowed CORS origin (default: http://localhost:5500) |

## Scripts

| Command | Description |
|---|---|
| `npm start` | Production server |
| `npm run dev` | Development server with nodemon |
| `node seed.js` | Seed the database with sample data |

## API

Interactive docs available at `http://localhost:5000/api-docs`

### Events
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/events` | List events. Query: `category`, `search`, `startDate`, `endDate` |
| POST | `/api/events` | Create event |
| GET | `/api/events/:id` | Get event + registrations count |
| PUT | `/api/events/:id` | Update event |
| DELETE | `/api/events/:id` | Delete event and its registrations |

### Registrations
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/events/:id/register` | Register attendee `{ name, email }` |
| GET | `/api/events/:id/attendees` | List attendees |
| DELETE | `/api/events/:id/registrations/:registrationId` | Cancel registration |

### Other
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/dashboard` | Platform-wide stats |
| GET | `/api/health` | Health check |

## Response Envelope

```json
{ "success": true, "data": {} }
{ "success": false, "message": "..." }
```
