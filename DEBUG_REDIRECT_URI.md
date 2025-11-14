# Debug: redirect_uri_mismatch Error

## Current Error:
```
Error 400: redirect_uri_mismatch
```

This means Google Cloud Console doesn't have the EXACT redirect URI that NextAuth is sending.

## What NextAuth is Sending:

Based on your `.env` file:
- `NEXTAUTH_URL=http://localhost:3000`
- NextAuth automatically builds: `{NEXTAUTH_URL}/api/auth/callback/google`
- **So it's sending:** `http://localhost:3000/api/auth/callback/google`

## Step-by-Step Fix:

### Step 1: Go to Google Cloud Console

1. Open: https://console.cloud.google.com/
2. Select your project
3. Go to: **APIs & Services** → **Credentials**
4. Find your **OAuth 2.0 Client ID** (the one with Client ID: `99921015601-la7h0sjamds6c9pm2nbbccei4lrcrk8l`)
5. **Click on it** to edit

### Step 2: Add/Update Redirect URI

**Under "Authorized redirect URIs" section:**

1. **Check if this URI exists:**
   ```
   http://localhost:3000/api/auth/callback/google
   ```

2. **If it doesn't exist, click "+ ADD URI" and add:**
   ```
   http://localhost:3000/api/auth/callback/google
   ```

3. **Make sure it's EXACTLY:**
   - ✅ `http://` (not `https://`)
   - ✅ `localhost` (not `127.0.0.1`)
   - ✅ Port `3000`
   - ✅ Path: `/api/auth/callback/google` (exact path)
   - ✅ No trailing slash
   - ✅ All lowercase

### Step 3: Add JavaScript Origin

**Under "Authorized JavaScript origins" section:**

1. **Check if this exists:**
   ```
   http://localhost:3000
   ```

2. **If it doesn't exist, click "+ ADD URI" and add:**
   ```
   http://localhost:3000
   ```

3. **Make sure it's EXACTLY:**
   - ✅ `http://` (not `https://`)
   - ✅ `localhost` (not `127.0.0.1`)
   - ✅ Port `3000`
   - ✅ No trailing slash
   - ✅ No path (just domain)

### Step 4: Save Changes

1. Click **SAVE** button at the bottom
2. Wait for confirmation message
3. **Wait 5-10 minutes** for changes to propagate

### Step 5: Verify Your Setup

**Check these:**

✅ **Your `.env` file has:**
```env
NEXTAUTH_URL=http://localhost:3000
```

✅ **Google Cloud Console has redirect URI:**
```
http://localhost:3000/api/auth/callback/google
```

✅ **Google Cloud Console has JavaScript origin:**
```
http://localhost:3000
```

✅ **No `NEXT_PUBLIC_GOOGLE_REDIRECT_URI` in `.env` file**

### Step 6: Test Again

1. **Clear browser cache/cookies** for localhost:3000
2. **Restart dev server:**
   ```bash
   npm run dev
   ```
3. **Try signing in again**
4. **If still not working, try incognito/private mode**

## Common Mistakes:

### ❌ Wrong Redirect URI Examples:
```
http://localhost:3000/api/auth/callback/google/  ← Trailing slash
https://localhost:3000/api/auth/callback/google   ← Using https
http://127.0.0.1:3000/api/auth/callback/google     ← Using 127.0.0.1
http://localhost:3001/api/auth/callback/google     ← Wrong port
http://localhost:3000/auth/callback/google         ← Missing /api
```

### ✅ Correct Redirect URI:
```
http://localhost:3000/api/auth/callback/google
```

## Still Not Working?

### Check 1: Multiple OAuth Clients
- Make sure you're editing the OAuth client that matches your Client ID
- Check if you have multiple OAuth clients - use the correct one

### Check 2: OAuth Consent Screen
- Go to **OAuth consent screen**
- Make sure it's configured
- App name should match (but this doesn't affect redirect URI)

### Check 3: Wait Longer
- Google can take up to 10 minutes to update
- Try after 10 minutes

### Check 4: Browser Cache
- Clear all cookies for `localhost:3000`
- Try incognito mode
- Try different browser

### Check 5: Verify Client ID
- Make sure the Client ID in `.env` matches the one in Google Cloud Console
- Check if there are any typos

## Quick Verification:

Run this in your browser console (after clicking "Sign in with Google"):
```javascript
// Check what redirect URI is being used
// This should show: http://localhost:3000/api/auth/callback/google
```

## Need Help?

If still not working:
1. Double-check the EXACT redirect URI in Google Cloud Console
2. Make sure there are no extra spaces or characters
3. Verify the Client ID matches
4. Wait 10 minutes and try again

