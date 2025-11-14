# Google OAuth Redirect URI Mismatch - Complete Fix Guide

## Error: Error 400: redirect_uri_mismatch

यो error आउँदा Google Cloud Console मा configure गरिएको redirect URI र NextAuth ले use गर्ने redirect URI **exactly match** हुनुपर्छ।

---

## 🔧 Step-by-Step Fix

### Step 1: Check Your Current Setup

**1.1 Check your `.env.local` file:**
```env
NEXTAUTH_URL=http://localhost:3000
```

**1.2 Verify your app is running on port 3000:**
```bash
npm run dev
```
Make sure it says: `Ready on http://localhost:3000`

---

### Step 2: Go to Google Cloud Console

1. Open [Google Cloud Console](https://console.cloud.google.com/)
2. Select your project (or create one if needed)
3. Go to **APIs & Services** → **Credentials**
4. Find your **OAuth 2.0 Client ID** (or create new one)
5. Click on it to edit

---

### Step 3: Configure Redirect URI (EXACTLY)

**3.1 Under "Authorized redirect URIs", ADD/UPDATE:**

```
http://localhost:3000/api/auth/callback/google
```

**⚠️ IMPORTANT:**
- Must be **exactly** this URI (case-sensitive)
- No trailing slash (`/`)
- Must start with `http://` (not `https://`)
- Must include `/api/auth/callback/google` path

**3.2 Under "Authorized JavaScript origins", ADD:**

```
http://localhost:3000
```

**⚠️ IMPORTANT:**
- No trailing slash
- Must be `http://` (not `https://`)

---

### Step 4: Save Changes

1. Click **Save** button
2. Wait 5-10 minutes for changes to propagate
3. Clear browser cache/cookies

---

### Step 5: Verify Configuration

**Check these in Google Cloud Console:**

✅ **Authorized redirect URIs** contains:
   - `http://localhost:3000/api/auth/callback/google`

✅ **Authorized JavaScript origins** contains:
   - `http://localhost:3000`

✅ **Your `.env.local` file contains:**
   - `NEXTAUTH_URL=http://localhost:3000`

---

## 🚨 Common Mistakes

### ❌ Wrong Redirect URI Examples:
```
http://localhost:3000/api/auth/callback/google/  (trailing slash)
https://localhost:3000/api/auth/callback/google   (https instead of http)
http://localhost:3000/api/auth/callback/Google   (wrong case)
http://127.0.0.1:3000/api/auth/callback/google  (127.0.0.1 instead of localhost)
```

### ✅ Correct Redirect URI:
```
http://localhost:3000/api/auth/callback/google
```

---

## 🔍 How NextAuth Builds the Redirect URI

NextAuth automatically builds the redirect URI as:
```
{NEXTAUTH_URL}/api/auth/callback/{provider}
```

So if `NEXTAUTH_URL=http://localhost:3000` and provider is `google`, it becomes:
```
http://localhost:3000/api/auth/callback/google
```

**This EXACT URI must be in Google Cloud Console!**

---

## 🛠️ Alternative: If Using Different Port

If your app runs on a different port (e.g., 3001):

**1. Update `.env.local`:**
```env
NEXTAUTH_URL=http://localhost:3001
```

**2. Update Google Cloud Console:**
- Redirect URI: `http://localhost:3001/api/auth/callback/google`
- JavaScript origin: `http://localhost:3001`

---

## 📝 Complete .env.local Template

```env
# NextAuth Configuration
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-generated-secret-here

# Google OAuth Configuration
GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-google-client-secret

# API Configuration
NEXT_PUBLIC_API_URL=http://localhost:3000/api
NEXT_PUBLIC_WS_URL=ws://localhost:3000

# Development Mode
NEXT_PUBLIC_USE_MOCK_DATA=true
NEXT_PUBLIC_ENABLE_WEBSOCKET=true
```

---

## ✅ Final Checklist

Before testing again:

- [ ] `.env.local` file exists with `NEXTAUTH_URL=http://localhost:3000`
- [ ] Google Cloud Console में redirect URI: `http://localhost:3000/api/auth/callback/google`
- [ ] Google Cloud Console में JavaScript origin: `http://localhost:3000`
- [ ] Changes saved in Google Cloud Console
- [ ] Waited 5-10 minutes after saving
- [ ] Cleared browser cache/cookies
- [ ] Restarted dev server (`npm run dev`)
- [ ] App running on `http://localhost:3000`

---

## 🐛 Still Not Working?

1. **Double-check the exact URI** - Copy-paste from this guide
2. **Wait longer** - Google can take up to 10 minutes
3. **Try incognito mode** - To bypass cache
4. **Check browser console** - For any additional errors
5. **Verify OAuth consent screen** - Must be configured
6. **Make sure app name matches** - "saas starter" in consent screen

---

## 📞 Need More Help?

If still not working:
1. Share a screenshot of your Google Cloud Console redirect URI settings (hide sensitive info)
2. Check if you have multiple OAuth clients - make sure you're using the correct one
3. Verify the Client ID in `.env.local` matches the one in Google Cloud Console

