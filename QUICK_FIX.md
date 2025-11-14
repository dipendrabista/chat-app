# 🔴 CRITICAL FIX: redirect_uri_mismatch

## The Problem:

Google Cloud Console मा configure गरिएको redirect URI र NextAuth ले use गर्ने redirect URI match हुनुपर्छ।

## Your Current Setup:

- `.env` file मा: `NEXTAUTH_URL=http://localhost:3000`
- NextAuth automatically builds redirect URI as: `http://localhost:3000/api/auth/callback/google`
- **Google Cloud Console मा यो EXACT URI add गर्नुपर्छ!**

---

## ✅ SOLUTION (Step-by-Step):

### Step 1: Go to Google Cloud Console

1. Open: **https://console.cloud.google.com/**
2. Login with your Google account
3. Select your project (or create one)

### Step 2: Go to OAuth Credentials

1. Click on **"APIs & Services"** (left sidebar)
2. Click on **"Credentials"**
3. Find your **OAuth 2.0 Client ID** (the one with Client ID starting with `99921015601`)
4. **Click on it** to edit

### Step 3: Add Redirect URI

**Under "Authorized redirect URIs" section:**

1. Click **"+ ADD URI"** button
2. Type this EXACT URI (copy-paste):
   ```
   http://localhost:3000/api/auth/callback/google
   ```
3. Make sure:
   - ✅ Starts with `http://` (not `https://`)
   - ✅ Uses `localhost` (not `127.0.0.1`)
   - ✅ Port is `3000`
   - ✅ Path is exactly `/api/auth/callback/google`
   - ✅ No trailing slash
   - ✅ All lowercase

### Step 4: Add JavaScript Origin

**Under "Authorized JavaScript origins" section:**

1. Click **"+ ADD URI"** button
2. Type this EXACT URI:
   ```
   http://localhost:3000
   ```
3. Make sure:
   - ✅ Starts with `http://` (not `https://`)
   - ✅ Uses `localhost` (not `127.0.0.1`)
   - ✅ Port is `3000`
   - ✅ No trailing slash
   - ✅ No path (just domain)

### Step 5: Save Changes

1. Scroll down
2. Click **"SAVE"** button
3. Wait for confirmation message

### Step 6: Wait & Test

1. **Wait 5-10 minutes** for Google to update the configuration
2. **Clear browser cache/cookies** for localhost:3000
3. **Restart dev server:**
   ```bash
   npm run dev
   ```
4. **Try signing in again**

---

## 📸 Visual Guide:

### What to Add in Google Cloud Console:

**Authorized redirect URIs:**
```
http://localhost:3000/api/auth/callback/google
```

**Authorized JavaScript origins:**
```
http://localhost:3000
```

---

## ✅ Checklist:

Before testing again, make sure:

- [ ] Google Cloud Console मा redirect URI: `http://localhost:3000/api/auth/callback/google`
- [ ] Google Cloud Console मा JavaScript origin: `http://localhost:3000`
- [ ] Changes saved in Google Cloud Console
- [ ] Waited 5-10 minutes after saving
- [ ] `.env` file मा `NEXTAUTH_URL=http://localhost:3000` छ
- [ ] `.env` file बाट `NEXT_PUBLIC_GOOGLE_REDIRECT_URI` remove गरेको छ
- [ ] Dev server restart गरेको छ
- [ ] Browser cache clear गरेको छ

---

## 🚨 Still Not Working?

### Check 1: Multiple OAuth Clients
- Make sure you're editing the correct OAuth client
- Check if Client ID matches: `99921015601-la7h0sjamds6c9pm2nbbccei4lrcrk8l`

### Check 2: Exact Match
- The redirect URI must be EXACTLY: `http://localhost:3000/api/auth/callback/google`
- No extra spaces, no trailing slash, exact case

### Check 3: Wait Longer
- Google can take up to 10 minutes to update
- Try after 10 minutes

### Check 4: Try Incognito Mode
- Open browser in incognito/private mode
- Try signing in again

---

## 📝 Summary:

**The redirect URI that NextAuth is sending:**
```
http://localhost:3000/api/auth/callback/google
```

**This EXACT URI must be in Google Cloud Console!**

