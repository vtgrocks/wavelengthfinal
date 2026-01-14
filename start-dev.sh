#!/bin/bash
# Start script for local development with Firebase emulators

# Set Java PATH (required for Firebase emulators)
export PATH="/opt/homebrew/opt/openjdk@17/bin:$PATH"
export JAVA_HOME="/opt/homebrew/opt/openjdk@17"

# Verify Java is available
if ! command -v java &> /dev/null; then
    echo "❌ Java not found. Please ensure Java 17 is installed."
    echo "   Install with: brew install openjdk@17"
    exit 1
fi

echo "✅ Java found: $(java -version 2>&1 | head -1)"
echo ""
echo "🚀 Starting Firebase emulators and Next.js dev server..."
echo "   App: http://localhost:3000"
echo "   Emulator UI: http://localhost:4000"
echo ""

# Start both services concurrently
npm run dev:full
