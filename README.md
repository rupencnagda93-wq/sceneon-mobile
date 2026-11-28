# SceneOn Mobile App (Expo + React Native + Supabase)

This folder contains the deployable **React Native (Expo + TypeScript)** mobile app for SceneOn—complete with native `upi://pay` deep links, `wa.me` WhatsApp nudges, mandatory receipt photo picker (`expo-image-picker`), Secret Gift polls, and Supabase integration.

## Build an Installable Android APK Without a PC (Expo EAS Cloud)

### Step 1: Upload to GitHub
1. Create a new GitHub repository (e.g., `sceneon-mobile`) and upload the contents of this folder.

### Step 2: Connect to Expo EAS (Free Tier)
1. Open [expo.dev](https://expo.dev) in your phone browser and create a free account.
2. Create a new project → **Connect GitHub Repository** → select `sceneon-mobile`.
3. Under **Project Settings → Environment Variables**, add:
   - `EXPO_PUBLIC_SUPABASE_URL`
   - `EXPO_PUBLIC_SUPABASE_ANON_KEY`
   - `EXPO_PUBLIC_WEB_URL` (your deployed Vercel URL from Phase 1)

### Step 3: Trigger Cloud Android APK Build
1. In Expo's web dashboard, go to **Builds → Build from GitHub**.
2. Choose **Platform: Android** and **Profile: `preview`** (defined in `eas.json` to output an `.apk`).
3. Wait ~5–10 minutes for Expo's cloud servers to compile the APK.
4. Tap the generated **Install / Download APK** link directly on your Android phone to test real GPay/PhonePe/Paytm UPI links and WhatsApp nudges with your friends!

### Step 4: Play Store Production Build (When Ready)
- Run a build with **Profile: `production`** to generate the signed `.aab` bundle for Google Play Console.
