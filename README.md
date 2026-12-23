# CivicPulse — Public Grievance & Civic Issue Report System

A full-stack community web application that makes reporting, tracking, and resolving local civic issues simple and transparent. Residents can report problems like potholes, broken streetlights, garbage overflow, drainage blockages, or water supply issues, upvote high-priority problems, and track resolution progress in real time through a dedicated municipal admin dashboard.

Features

Citizen Portal
- Quick Issue Reporting (/report): Submit grievances with a category selector, title, description, street/area address, and optional photo upload (compressed client-side). Every submission receives a unique tracking ID (e.g., CIV-2026-101).
- Public Issue Feed (/feed): Browse real-time community reports, filter by category and status, and upvote issues ("I face this too") to help prioritize urgent problems.
- Live Status Tracking (/track/:trackingId): Look up any report by its tracking ID—even without logging in—to view its vertical lifecycle timeline (Submitted → Under Review → In Progress → Resolved) and official municipal remarks.
- Summary KPI Cards (/): Live overview of Total Reported, Pending/Submitted, In Progress, and Resolved issues.

Admin / Municipal Dashboard (/admin)
- Role-Based Access Control: Restricted to users whose Firestore profile has role: "admin".
- Triage Queue & Filters: Search and filter incoming grievances by category, status, or upvote count.
- Status Updates & Official Remarks: Change issue statuses and attach official notes (adminNote) that update live on the public feed and tracking page.
- Multi-Admin Support: Any number of team members can be promoted to admin directly from the Firebase Console without redeploying.

Tech Stack
- Frontend: React, Vite, Tailwind CSS, Lucide Icons
- Backend & Database: Cloud Firestore (Firebase)
- Authentication: Firebase Authentication (Email/Password & Google Sign-In)
- Hosting: Firebase Hosting

Database Schema (Cloud Firestore)

users/{uid}
- name (string): Display name of the user
- email (string): User's email address
- role (string): "citizen" (default) or "admin"
- createdAt (Timestamp): Account creation time

issues/{issueId}
- trackingId (string): Unique readable ID (e.g., CIV-2026-101)
- title (string): Short headline of the issue
- description (string): Full description provided by the citizen
- category (string): Roads/Potholes, Garbage, Streetlights, Drainage, or Water Supply
- status (string): Submitted, Under Review, In Progress, or Resolved
- location (object): { address: string }
- imageData (string): Optional compressed base64 thumbnail (< 300 KB)
- createdBy (string): UID of the reporter
- reporterName (string): Name of the reporter
- upvotes (number): Total upvote count
- upvotedBy (array): List of UIDs that have upvoted (prevents duplicate votes)
- adminNote (string): Official remark added by an admin
- createdAt (Timestamp): Submission timestamp
- updatedAt (Timestamp): Last update timestamp

Getting Started

Prerequisites
- Node.js (v20+)
- A Firebase project with Authentication (Email/Password & Google) and Cloud Firestore enabled

Installation
1. Install dependencies: npm install
2. Configure environment variables: Copy .env.example to .env.local and fill in your Firebase web app config values (cp .env.example .env.local).
3. Run the development server: npm run dev

Seeding Demo Data (Optional)
1. Download a Service Account private key from Firebase Console → Project Settings → Service Accounts.
2. Set the environment variable: export GOOGLE_APPLICATION_CREDENTIALS="/path/to/serviceAccountKey.json"
3. Run the seed script: node scripts/seedIssues.js
4. Delete the downloaded key file afterward so it is never committed to GitHub.

Promoting an Admin
1. Have the user sign up normally on the app (they will start with role: "citizen").
2. Open Firebase Console → Firestore Database → users.
3. Open their user document and change role from "citizen" to "admin".

Security Rules Summary
- users/{uid}: Users can read their own profile and create it only with role == "citizen". Self-escalation to "admin" is blocked.
- issues/{issueId}: Publicly readable for browsing and tracking ID lookup. Authenticated users can create issues (starting at "Submitted" with 0 upvotes) and toggle only upvotes / upvotedBy. Only the creator can delete an issue while its status is "Submitted". Only admins (role == "admin") can update status, adminNote, and updatedAt.

Deployment
Build and deploy to Firebase Hosting:
npm run build
npx firebase-tools deploy

License
This project is open source and available for community and educational use.
