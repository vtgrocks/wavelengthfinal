# Quick Start Guide

## 🚀 Running the Game Locally

### Step 1: Install Dependencies (if not already done)
```bash
npm install
```

### Step 2: Set Up Environment Variables
```bash
# Copy the example file
cp env.example .env.local

# Edit .env.local and add your Google AI API key
# Get it from: https://aistudio.google.com/app/apikey
```

### Step 3: Start the Application

**Option A - All-in-one (Recommended):**
```bash
npm run dev:full
```

This will start:
- Firebase Emulators (Auth, Firestore, UI)
- Next.js development server

**Option B - Separate terminals:**
```bash
# Terminal 1: Start emulators
npm run emulators

# Terminal 2: Start Next.js
npm run dev
```

### Step 4: Access the Application

- **Game**: http://localhost:3000
- **Firebase Emulator UI**: http://localhost:4000

## 🔧 Important Notes

1. **Emulators**: The app is configured to use Firebase emulators by default in development mode
2. **Google AI Key**: Required for Genkit AI features. Add it to `.env.local`
3. **Production Mode**: Use `npm run dev:prod` to connect to production Firebase instead of emulators

## 🐛 Troubleshooting

**Port already in use?**
```bash
# Find and kill process on port 3000 (example)
lsof -ti:3000 | xargs kill
```

**Emulators not connecting?**
- Make sure emulators are running: `npm run emulators`
- Check console for connection messages
- Verify `NEXT_PUBLIC_USE_EMULATORS=true` in `.env.local`

**Need to disable emulators?**
```bash
# In .env.local:
NEXT_PUBLIC_USE_EMULATORS=false
# Or use:
npm run dev:prod
```
