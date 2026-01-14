# Database Options for Production

Currently, the app uses **in-memory storage** (rooms are stored in server memory). This works for development but **rooms will be lost when the server restarts**.

## 🚨 Current Limitation

- Rooms are stored in server memory (Map)
- Rooms are lost when server restarts
- Not suitable for production

## ✅ Solutions for Production

### Option 1: PostgreSQL (Recommended)
**Best for**: Production apps, reliable, scalable

**Setup:**
1. Use a service like:
   - [Supabase](https://supabase.com) - Free tier, PostgreSQL
   - [Railway](https://railway.app) - PostgreSQL addon
   - [Neon](https://neon.tech) - Serverless PostgreSQL
   - [Vercel Postgres](https://vercel.com/storage/postgres)

2. Update `src/app/api/rooms/route.ts` to use database instead of Map

**Example with Supabase:**
```typescript
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_KEY!
);

// Replace Map with Supabase queries
const { data: room } = await supabase
  .from('rooms')
  .select('*')
  .eq('id', roomId)
  .single();
```

---

### Option 2: MongoDB
**Best for**: Flexible schema, easy to use

**Setup:**
1. Use [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) (free tier)
2. Install: `npm install mongodb`
3. Update API routes to use MongoDB

**Example:**
```typescript
import { MongoClient } from 'mongodb';

const client = new MongoClient(process.env.MONGODB_URI!);
const db = client.db('wavelength');
const rooms = db.collection('rooms');

const room = await rooms.findOne({ id: roomId });
```

---

### Option 3: Redis (For Caching + Persistence)
**Best for**: Fast, good for real-time features

**Setup:**
1. Use [Upstash Redis](https://upstash.com) (free tier)
2. Install: `npm install @upstash/redis`
3. Update API routes

---

### Option 4: SQLite (Simple, File-based)
**Best for**: Small apps, single server

**Setup:**
1. Install: `npm install better-sqlite3`
2. Create database file
3. Update API routes

**Note**: Not recommended for serverless (Vercel, Netlify) as file system is read-only

---

### Option 5: Keep In-Memory + Add Persistence Layer
**Best for**: Quick fix, add file persistence

**Setup:**
1. Save rooms to JSON file on disk
2. Load on server start
3. Update on changes

```typescript
import fs from 'fs';
import path from 'path';

const ROOMS_FILE = path.join(process.cwd(), 'data', 'rooms.json');

// Load rooms
const rooms = JSON.parse(fs.readFileSync(ROOMS_FILE, 'utf-8'));

// Save rooms
fs.writeFileSync(ROOMS_FILE, JSON.stringify(rooms, null, 2));
```

---

## 🎯 Recommended: Supabase (Easiest)

1. **Sign up**: [supabase.com](https://supabase.com)
2. **Create project**: Get your URL and API key
3. **Create table**:
   ```sql
   CREATE TABLE rooms (
     id TEXT PRIMARY KEY,
     room_code TEXT UNIQUE NOT NULL,
     host_id TEXT NOT NULL,
     number_of_rounds INTEGER DEFAULT 5,
     time_per_round INTEGER DEFAULT 60,
     user_ids TEXT[] DEFAULT '{}',
     users JSONB DEFAULT '{}',
     teams JSONB DEFAULT '{"teamA": [], "teamB": []}',
     scores JSONB DEFAULT '{"teamA": 0, "teamB": 0}',
     game_state TEXT DEFAULT 'lobby',
     created_at BIGINT NOT NULL
   );
   ```
4. **Update API**: Replace Map with Supabase queries
5. **Add env vars**: `SUPABASE_URL` and `SUPABASE_KEY`

---

## 📝 Quick Migration Steps

1. Choose a database (Supabase recommended)
2. Install database client library
3. Update `src/app/api/rooms/route.ts`:
   - Replace `const rooms = new Map()` with database connection
   - Replace `rooms.get()`, `rooms.set()`, etc. with database queries
4. Add environment variables to hosting platform
5. Deploy!

---

## 💡 For Now (Development)

The in-memory storage works fine for:
- ✅ Testing locally
- ✅ Development
- ✅ Single-user testing

But you'll need a database for:
- ❌ Production deployment
- ❌ Multiple users
- ❌ Persistent rooms
