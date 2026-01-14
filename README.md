# Wavelength Wonders Game

A Next.js game application built with Firebase and Genkit AI.

## Local Development Setup

### Prerequisites

- Node.js 20+ installed
- npm or yarn package manager
- Firebase CLI tools (installed automatically as dev dependency)
- Google AI API key (for Genkit AI features)

### Quick Start

1. **Clone the repository** (if needed) and install dependencies:
   ```bash
   npm install
   ```

2. **Set up environment variables**:
   
   Copy the example environment file:
   ```bash
   cp env.example .env.local
   ```
   
   Edit `.env.local` and add your Google AI API key:
   ```bash
   GOOGLE_AI_API_KEY=your-actual-api-key-here
   ```
   
   Get your API key from: https://aistudio.google.com/app/apikey

3. **Start Firebase Emulators and Next.js dev server**:
   
   Option A - Run everything together (recommended):
   ```bash
   npm run dev:full
   ```
   
   Option B - Run separately:
   ```bash
   # Terminal 1: Start Firebase emulators
   npm run emulators
   
   # Terminal 2: Start Next.js dev server
   npm run dev
   ```

4. **Access the application**:
   - App: http://localhost:3000
   - Firebase Emulator UI: http://localhost:4000

### Available Scripts

- `npm run dev` - Start Next.js dev server with emulators enabled
- `npm run dev:prod` - Start Next.js dev server connected to production Firebase
- `npm run dev:full` - Start both Firebase emulators and Next.js dev server together
- `npm run emulators` - Start Firebase emulators only (Auth, Firestore, UI)
- `npm run genkit:dev` - Start Genkit AI development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run typecheck` - Run TypeScript type checking

### Firebase Emulators

The project is configured to use Firebase emulators for local development:

- **Auth Emulator**: Port 9099
- **Firestore Emulator**: Port 8080
- **Emulator UI**: Port 4000

Emulators are automatically connected when:
- `NODE_ENV=development`
- `NEXT_PUBLIC_USE_EMULATORS=true` (default for `npm run dev`)

To disable emulators and use production Firebase, set:
```bash
NEXT_PUBLIC_USE_EMULATORS=false
```

Or use:
```bash
npm run dev:prod
```

### Project Structure

```
├── src/
│   ├── app/              # Next.js app directory
│   ├── components/       # React components
│   ├── firebase/         # Firebase configuration and hooks
│   ├── ai/               # Genkit AI flows and configuration
│   └── lib/              # Utilities and shared code
├── firebase.json         # Firebase emulator configuration
├── firestore.rules       # Firestore security rules
└── package.json          # Dependencies and scripts
```

### Troubleshooting

**Emulators won't connect:**
- Make sure Firebase emulators are running: `npm run emulators`
- Check that ports 8080, 9099, and 4000 are available
- Verify `NEXT_PUBLIC_USE_EMULATORS=true` in your `.env.local`

**Google AI API errors:**
- Ensure `GOOGLE_AI_API_KEY` is set in `.env.local`
- Verify the API key is valid at https://aistudio.google.com/app/apikey

**Port already in use:**
- Change ports in `firebase.json` and `.env.local` if needed
- Kill processes using those ports: `lsof -ti:3000 | xargs kill` (Mac/Linux)

### Production Deployment

For production deployment on Firebase App Hosting:
- The app automatically uses production Firebase when deployed
- Ensure environment variables are set in Firebase App Hosting settings
- Build with: `npm run build`
