# .env File Analysis & Fix

## ✅ Current Configuration (Good):

```env
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=ABC#234567
GOOGLE_CLIENT_ID="99921015601-la7h0sjamds6c9pm2nbbccei4lrcrk8l.apps.googleusercontent.com"
GOOGLE_CLIENT_SECRET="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"
NEXT_PUBLIC_API_URL=http://localhost:3000/api
NEXT_PUBLIC_WS_URL=ws://localhost:3000
NEXT_PUBLIC_USE_MOCK_DATA=true
NEXT_PUBLIC_ENABLE_WEBSOCKET=true
```

## ❌ Issues Found:

### 1. **NEXT_PUBLIC_GOOGLE_REDIRECT_URI** - WRONG!
```env
NEXT_PUBLIC_GOOGLE_REDIRECT_URI="http://localhost:3000"
```
**Problem:** 
- This variable is **NOT used** by NextAuth
- NextAuth automatically builds redirect URI as: `{NEXTAUTH_URL}/api/auth/callback/google`
- The value is also wrong (missing `/api/auth/callback/google` path)

**Solution:** Remove this line completely!

### 2. **Quotes in GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET**
- Quotes might cause issues in some cases
- Should be removed (optional but recommended)

## 🔧 Fixed .env File:

```env
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=ABC#234567

GOOGLE_CLIENT_ID=99921015601-la7h0sjamds6c9pm2nbbccei4lrcrk8l.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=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

NEXT_PUBLIC_API_URL=http://localhost:3000/api
NEXT_PUBLIC_WS_URL=ws://localhost:3000

NEXT_PUBLIC_USE_MOCK_DATA=true
NEXT_PUBLIC_ENABLE_WEBSOCKET=true
```

## 🔴 CRITICAL: Google Cloud Console Configuration

Based on your `NEXTAUTH_URL=http://localhost:3000`, you MUST add this EXACT redirect URI in Google Cloud Console:

### Redirect URI:
```
http://localhost:3000/api/auth/callback/google
```

### JavaScript Origin:
```
http://localhost:3000
```

## 📝 Steps to Fix:

1. **Update .env file:**
   - Remove `NEXT_PUBLIC_GOOGLE_REDIRECT_URI` line
   - Remove quotes from `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`

2. **Go to Google Cloud Console:**
   - [Google Cloud Console](https://console.cloud.google.com/)
   - APIs & Services → Credentials
   - Click your OAuth 2.0 Client ID
   - Under **Authorized redirect URIs**, add:
     ```
     http://localhost:3000/api/auth/callback/google
     ```
   - Under **Authorized JavaScript origins**, add:
     ```
     http://localhost:3000
     ```
   - Click **Save**

3. **Restart dev server:**
   ```bash
   npm run dev
   ```

4. **Clear browser cache** and try again

## ⚠️ Important Notes:

- NextAuth automatically builds redirect URI from `NEXTAUTH_URL`
- You don't need to manually set redirect URI
- The redirect URI must match EXACTLY in Google Cloud Console
- Wait 5-10 minutes after saving changes in Google Cloud Console

