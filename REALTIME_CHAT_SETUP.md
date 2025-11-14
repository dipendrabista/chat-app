# Real-Time Chat Setup Guide

## Overview

Real-time chat लागि दुई users ले login गरेर एक आपसमा chat गर्न सक्नुपर्छ। यो guide मा setup गर्ने तरिका छ।

## Current Setup

1. ✅ NextAuth with Google OAuth - Login ready
2. ✅ Chat API routes - Basic chat functionality
3. ⚠️ WebSocket - Need to implement for real-time

## Options for Real-Time Chat

### Option 1: Socket.IO (Recommended for Full Control)

**Pros:**
- Full control over server
- Customizable
- Free for self-hosted

**Cons:**
- Separate server needed
- More setup required

### Option 2: Pusher (Easiest)

**Pros:**
- Easy setup
- No server needed
- Free tier available

**Cons:**
- Paid for production
- Limited customization

### Option 3: Polling (Temporary Solution)

**Pros:**
- No additional setup
- Works immediately
- Good for development

**Cons:**
- Not truly real-time
- Higher server load

## Quick Start: Polling Implementation

For development, we can use polling to simulate real-time chat:

1. Messages refresh every 2-3 seconds
2. New messages appear automatically
3. Works without WebSocket server

## Implementation Steps

### Step 1: Update useSocket Hook

The `useSocket` hook can be configured to use polling in development mode.

### Step 2: Update Chat Components

Add polling to automatically fetch new messages.

### Step 3: Add Message Broadcasting

When a user sends a message, it should appear for both users.

## Next Steps

1. Choose a real-time solution (Socket.IO, Pusher, or Polling)
2. Implement the chosen solution
3. Test with two logged-in users
4. Deploy and test in production

## Testing

To test real-time chat:

1. Open two browser windows (or incognito + regular)
2. Login with different Google accounts
3. Create a chat between the two users
4. Send messages from both sides
5. Verify messages appear in real-time

## Files to Update

- `hooks/useSocket.ts` - WebSocket/polling implementation
- `app/page.tsx` - Main chat page
- `components/chat/ChatWindow.tsx` - Message display
- `components/chat/MessageInput.tsx` - Message sending

