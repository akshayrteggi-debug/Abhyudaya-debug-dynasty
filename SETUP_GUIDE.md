# NammaFix — Setup & Launch Guide (Beginner Friendly)

Welcome to **NammaFix** (*Your City. Your Voice. Your Solution.*).
This guide walks you through running the app on your computer and connecting your live Firebase backend.

---

## Step 1: Install Node.js (One-Time Setup)

Your computer needs **Node.js** to run React projects.

1. Open PowerShell or the Antigravity IDE Terminal and run:
   ```powershell
   winget install OpenJS.NodeJS.LTS
   ```
   *(Or download the Windows LTS installer from https://nodejs.org/)*
2. Close and reopen your terminal, then confirm installation:
   ```powershell
   node -v
   npm -v
   ```

---

## Step 2: Install Project Packages & Run Locally

In the project folder (`c:\Users\navee\Desktop\fix`), run:

```powershell
npm install
npm run dev
```

Open the local URL printed in the terminal (usually `http://localhost:5173`).

> **Note on Demonstration Mode:**
> Before you add Firebase credentials, NammaFix automatically runs in **Demonstration Mode** using local browser storage so you can immediately test:
> - **Citizen Login:** `asha.citizen@nammafix.in` / `Citizen@123` (or register a new account!)
> - **Admin Login:** `admin@nammafix.in` / `Admin@123`
> - Reporting issues with photos, GPS detection, OpenStreetMap pins, and Admin status updates.

---

## Step 3: Connect Real Firebase (Authentication, Firestore & Storage)

To switch from Demonstration Mode to a live cloud database:

1. Go to [https://console.firebase.google.com/](https://console.firebase.google.com/) and click **Add project** (name it `nammafix`).
2. **Enable Authentication:**
   - Go to **Build → Authentication → Get started**.
   - Under **Sign-in method**, enable **Email/Password** and **Google** (so citizens can sign in directly with their original Gmail accounts).
3. **Create Firestore Database:**
   - Go to **Build → Firestore Database → Create database**.
   - Choose **Start in test mode** (or deploy `firestore.rules` from this project).
   - Select region `asia-south1` (Mumbai) for fast Bengaluru access.
4. **Enable Firebase Storage:**
   - Go to **Build → Storage → Get started**.
   - Apply the rules from `storage.rules` in this project.
5. **Get Your Web App Keys:**
   - Click the **Gear icon → Project settings → Your apps → Web (`</>`)**.
   - Register the app (`nammafix-web`) and copy the `firebaseConfig` values.
6. **Create `.env` File:**
   - Copy `.env.example` to `.env` in `c:\Users\navee\Desktop\fix\.env`.
   - Paste your Firebase keys and set `VITE_ADMIN_EMAILS=your-admin-email@example.com`.
7. **Create Your Admin Account:**
   - In Firebase Console → **Authentication → Users → Add user**, create your admin email & password (matching `VITE_ADMIN_EMAILS`).
   - Optionally in Firestore `users/{uid}`, ensure `role` is `"admin"`.
8. Restart `npm run dev` — the top banner will turn green (`LIVE FIREBASE CONNECTED`)!

---

## Step 4: Enable Interactive Google Maps with Exact Positioning

Without a key, NammaFix shows Google Maps in preview mode alongside OpenStreetMap pin adjustment and Google Maps link/coordinate parsing. To enable **direct click-to-pin, pin dragging, Google Places Autocomplete, and Google Geocoding** on Google Maps:

1. Go to [Google Cloud Console](https://console.cloud.google.com/) and create or select a project.
2. Enable these APIs under **APIs & Services → Library**:
   - **Maps JavaScript API** (interactive Google Map + click/drag pins + live GPS accuracy circle)
   - **Places API** (street, building & landmark autocomplete)
   - **Geocoding API** (exact rooftop/street address lookup from coordinates)
   - **Geolocation API** (optional network fallback for devices without GPS)
3. Under **APIs & Services → Credentials**, create an **API key** (restrict HTTP referrers to `http://localhost:5173/*` and your production domain).
4. Add it to `c:\Users\navee\Desktop\fix\.env`:
   ```env
   VITE_GOOGLE_MAPS_API_KEY=your_actual_google_maps_api_key
   ```
5. Restart `npm run dev`.
