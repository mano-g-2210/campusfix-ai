# CampusFix AI — Rathinam Technical Campus

Campus complaint & issue-resolution system with separate Student and Admin portals,
AI category/priority analysis, QR tracking slips, campus map, analytics and Tamil voice.

Created & Edited by MANO · MANO G · Batch 2026–2030 · RTC2026BAM047

## How to Run (VS Code)

1. Extract the zip.
2. Open the **campusfix** folder in VS Code (the folder containing `index.html`).
3. Open `index.html`.
4. Click **Go Live** (Live Server extension). No terminal, no `npm install` needed.
5. If an old design shows, press `Ctrl + Shift + R`.

## Login Details

- **Student Portal:** Name `MANO G`, Roll Number `RTC2026BAM047` (any name + roll number works)
- **Admin Portal:** Username `admin`, Password `admin123`
  - Change this password before any real deployment.

## Features

- Animated splash with Rathinam College logo, 3D rotating ticket, ticker tape
- Student Portal: dashboard stats, report issue with live AI category/priority
  analysis, photo upload preview, QR-style tracking slip, track by ID with
  timeline / SLA / comments / star rating, search & filter complaints,
  campus map with block heat pins, notifications, Tamil girl voice (ta-IN),
  Tamil/English heading toggle
- Admin Portal: ledger view, assign staff, change status/priority, resolution
  notes, bulk resolve, delete, CSV export, print report, reset data
- Analytics: status chart, weekly chart, top reporters, staff leaderboard
- Presentation mode, performance mode, responsive, reduced-motion support
- Data saves in the browser (`localStorage`) and starts with 20 campus
  complaints, 8 staff and notifications so no list opens empty.
  Use Admin → Reset Data to restore the starting set.

## Honest Note

This is a front-end project: data lives in one browser only. A real multi-user
deployment needs a backend (e.g. Supabase/Firebase) with proper authentication,
and the admin password must be changed and stored securely server-side.
