# Google OAuth Error Fix: redirect_uri_mismatch

## Error: Error 400: redirect_uri_mismatch

यो error आउँदा Google Cloud Console मा configure गरिएको redirect URI र NextAuth ले use गर्ने redirect URI match हुनुपर्छ।

## Solution:

### Step 1: Check Your .env.local File

Make sure your `.env.local` file has:
```env
NEXTAUTH_URL=http://localhost:3000
```

### Step 2: Fix Google Cloud Console Configuration

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Select your project
3. Go to **APIs & Services** → **Credentials**
4. Click on your **OAuth 2.0 Client ID**
5. Under **Authorized redirect URIs**, add/update:
   ```
   http://localhost:3000/api/auth/callback/google
   ```
6. Under **Authorized JavaScript origins**, add/update:
   ```
   http://localhost:3000
   ```
7. Click **Save**

### Step 3: Important Notes

- **NEXTAUTH_URL** र **redirect URI** match हुनुपर्छ
- If you're using port 3000: `http://localhost:3000/api/auth/callback/google`
- If you're using port 3001: `http://localhost:3001/api/auth/callback/google`
- Make sure there's no trailing slash (`/`) in the redirect URI

### Step 4: Restart Dev Server

After updating Google Cloud Console:
```bash
npm run dev
```

## Common Issues:

### Issue 1: Wrong Port
- Check which port your app is running on
- Update Google Cloud Console redirect URI to match

### Issue 2: Missing http:// or https://
- Make sure redirect URI starts with `http://` (for localhost)
- For production, use `https://`

### Issue 3: Wrong Path
- Redirect URI must be exactly: `{NEXTAUTH_URL}/api/auth/callback/google`
- Case-sensitive: use lowercase `/api/auth/callback/google`

## Quick Fix Checklist:

✅ `.env.local` मा `NEXTAUTH_URL=http://localhost:3000` छ  
✅ Google Cloud Console मा redirect URI: `http://localhost:3000/api/auth/callback/google`  
✅ Google Cloud Console मा JavaScript origin: `http://localhost:3000`  
✅ Dev server restart गरेको छ  
✅ Browser cache clear गरेको छ  

## After Fix:

1. Clear browser cache/cookies for localhost:3000
2. Try signing in again
3. If still not working, wait 5-10 minutes for Google to update the configuration

