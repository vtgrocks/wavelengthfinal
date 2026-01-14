# Hosting Guide for Wavelength Wonders

This guide covers multiple hosting options for your Next.js application.

## 🚀 Recommended Hosting Platforms

### 1. **Vercel** (Recommended - Made by Next.js creators)
**Best for**: Easiest deployment, automatic optimizations, free tier

**Steps:**
1. Push your code to GitHub/GitLab/Bitbucket
2. Go to [vercel.com](https://vercel.com) and sign up
3. Click "New Project" and import your repository
4. Vercel auto-detects Next.js - just click "Deploy"
5. Your app will be live in ~2 minutes!

**Environment Variables:**
- Add `GOOGLE_AI_API_KEY` in Vercel dashboard → Settings → Environment Variables

**Pros:**
- ✅ Free tier with generous limits
- ✅ Automatic HTTPS
- ✅ Zero configuration needed
- ✅ Automatic deployments on git push
- ✅ Global CDN

**Cons:**
- ⚠️ Serverless functions have execution time limits
- ⚠️ localStorage works but is browser-specific (expected behavior)

---

### 2. **Netlify**
**Best for**: Simple deployments, great free tier

**Steps:**
1. Push code to Git repository
2. Go to [netlify.com](https://netlify.com) and sign up
3. Click "New site from Git"
4. Connect repository
5. Build settings:
   - Build command: `npm run build`
   - Publish directory: `.next`
6. Deploy!

**Environment Variables:**
- Add in Site settings → Environment variables

**Pros:**
- ✅ Free tier
- ✅ Easy setup
- ✅ Automatic HTTPS
- ✅ Form handling available

---

### 3. **Railway**
**Best for**: Full-stack apps, database support

**Steps:**
1. Go to [railway.app](https://railway.app)
2. Click "New Project" → "Deploy from GitHub repo"
3. Select your repository
4. Railway auto-detects Next.js
5. Add environment variables if needed
6. Deploy!

**Pros:**
- ✅ $5/month credit (free tier)
- ✅ Easy database integration
- ✅ Simple deployment

---

### 4. **Render**
**Best for**: Simple deployments, good free tier

**Steps:**
1. Go to [render.com](https://render.com)
2. Create new "Web Service"
3. Connect GitHub repository
4. Settings:
   - Build Command: `npm install && npm run build`
   - Start Command: `npm start`
5. Deploy!

**Pros:**
- ✅ Free tier available
- ✅ Automatic HTTPS
- ✅ Easy setup

---

### 5. **Firebase Hosting** (Original platform)
**Best for**: If you want to use Firebase ecosystem

**Steps:**
```bash
# Install Firebase CLI
npm install -g firebase-tools

# Login
firebase login

# Initialize (if not already done)
firebase init hosting

# Build and deploy
npm run build
firebase deploy --only hosting
```

**Note**: Since we removed Firebase, you'd need to add it back or use this just for static hosting.

---

### 6. **Self-Hosting (VPS/Dedicated Server)**

**Using PM2 (Process Manager):**
```bash
# Install PM2
npm install -g pm2

# Build the app
npm run build

# Start with PM2
pm2 start npm --name "wavelength" -- start

# Save PM2 configuration
pm2 save
pm2 startup
```

**Using Docker:**
Create `Dockerfile`:
```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

Then:
```bash
docker build -t wavelength-wonders .
docker run -p 3000:3000 wavelength-wonders
```

---

## 📋 Pre-Deployment Checklist

Before deploying, make sure:

- [ ] Test the build locally: `npm run build && npm start`
- [ ] Add `.env.local` variables to hosting platform
- [ ] Update `next.config.ts` if needed for production
- [ ] Remove any local-only code
- [ ] Test all features work in production mode

---

## 🔧 Important Notes

### localStorage Limitations
Since your app uses localStorage:
- ⚠️ Data is **browser-specific** (each user has their own data)
- ⚠️ Data doesn't sync across devices
- ⚠️ Clearing browser data deletes game data

### For Multi-User Support
If you want shared game rooms across users, you'll need to:
1. Add a backend API (Node.js, Python, etc.)
2. Use a database (PostgreSQL, MongoDB, etc.)
3. Replace localStorage with API calls

### Environment Variables
Make sure to set these in your hosting platform:
- `GOOGLE_AI_API_KEY` (for AI features)

---

## 🎯 Quick Start (Vercel - Recommended)

1. **Push to GitHub:**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin <your-github-repo-url>
   git push -u origin main
   ```

2. **Deploy to Vercel:**
   - Visit vercel.com
   - Import GitHub repository
   - Click Deploy
   - Done! 🎉

3. **Add Environment Variables:**
   - Go to Project Settings → Environment Variables
   - Add `GOOGLE_AI_API_KEY`

Your app will be live at: `https://your-project.vercel.app`

---

## 💡 Recommendation

**For beginners**: Use **Vercel** - it's the easiest and works perfectly with Next.js.

**For more control**: Use **Railway** or **Render** - they offer more configuration options.

**For production with many users**: Consider adding a backend + database for shared game state.
