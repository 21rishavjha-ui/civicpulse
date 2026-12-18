/**
 * Temporary seed script for CivicPulse Cloud Firestore.
 * Inserts 8 realistic public grievance records into the `issues` collection.
 *
 * Usage:
 *   export GOOGLE_APPLICATION_CREDENTIALS=/path/to/serviceAccountKey.json
 *   node scripts/seedIssues.js
 */
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore, Timestamp } from 'firebase-admin/firestore';

const PROJECT_ID = process.env.VITE_FIREBASE_PROJECT_ID || 'civicpulse-portal-2026';

initializeApp({
  credential: applicationDefault(),
  projectId: PROJECT_ID,
});

const db = getFirestore();

const hoursAgo = (h) => Timestamp.fromDate(new Date(Date.now() - h * 3600 * 1000));

const SEED_ISSUES = [
  {
    trackingId: 'CIV-2026-101',
    title: 'Deep pothole near Oakridge Metro Station exit',
    description:
      'A wide, deep pothole has formed right outside Gate 2 of Oakridge Metro Station, causing two-wheelers to swerve into oncoming traffic during peak hours.',
    category: 'Roads/Potholes',
    status: 'In Progress',
    location: { address: 'Oakridge Metro Gate 2, Sector 14' },
    imageData: '',
    createdBy: 'seed-citizen-01',
    reporterName: 'Ananya Sharma',
    upvotes: 84,
    upvotedBy: ['seed-citizen-01'],
    adminNote:
      'Asphalt patching crew is on-site. Full resurfacing of the 4m stretch scheduled for completion within 48 hours.',
    createdAt: hoursAgo(72),
    updatedAt: hoursAgo(6),
  },
  {
    trackingId: 'CIV-2026-102',
    title: 'Overflowing community waste bin at Maple Avenue',
    description:
      'The municipal compactor bin near Maple Avenue Park has not been cleared for three days, leading to stray animals scattering waste across the sidewalk.',
    category: 'Garbage',
    status: 'Resolved',
    location: { address: 'Maple Avenue & 4th Cross, Ward 9' },
    imageData: '',
    createdBy: 'seed-citizen-02',
    reporterName: 'Vikram Nair',
    upvotes: 62,
    upvotedBy: ['seed-citizen-02'],
    adminNote:
      'Area cleared and disinfected. Route schedule updated to prevent missed morning pickups.',
    createdAt: hoursAgo(120),
    updatedAt: hoursAgo(24),
  },
  {
    trackingId: 'CIV-2026-103',
    title: 'Six consecutive streetlights out on Harbor Link Road',
    description:
      'A 300-meter stretch along Harbor Link Road is completely dark after 6 PM, creating safety hazards for pedestrians and evening commuters.',
    category: 'Streetlights',
    status: 'Under Review',
    location: { address: 'Harbor Link Road, Near Pier 3' },
    imageData: '',
    createdBy: 'seed-citizen-03',
    reporterName: 'Meera Iyer',
    upvotes: 49,
    upvotedBy: ['seed-citizen-03'],
    adminNote:
      'Suspected underground feeder relay fault. Bucket truck inspection scheduled for tonight.',
    createdAt: hoursAgo(30),
    updatedAt: hoursAgo(10),
  },
  {
    trackingId: 'CIV-2026-104',
    title: 'Clogged stormwater drain causing waterlogging',
    description:
      'Silt and plastic debris have blocked the corner storm drain, causing stagnant water to pool across the pedestrian crossing even after light rain.',
    category: 'Drainage',
    status: 'Submitted',
    location: { address: '22nd Main, Indiranagar West' },
    imageData: '',
    createdBy: 'seed-citizen-04',
    reporterName: 'Rohan Verma',
    upvotes: 37,
    upvotedBy: ['seed-citizen-04'],
    adminNote: '',
    createdAt: hoursAgo(8),
    updatedAt: hoursAgo(8),
  },
  {
    trackingId: 'CIV-2026-105',
    title: 'Low water pressure & muddy supply in Block C',
    description:
      'Residents in Block C have been receiving discolored tap water with very low pressure during morning supply hours since Tuesday.',
    category: 'Water Supply',
    status: 'In Progress',
    location: { address: 'Greenwood Enclave, Block C' },
    imageData: '',
    createdBy: 'seed-citizen-05',
    reporterName: 'Priya Menon',
    upvotes: 93,
    upvotedBy: ['seed-citizen-05'],
    adminNote:
      'Gasket replacement underway at Valve Chamber 4. Line flushing will continue until turbidity clears.',
    createdAt: hoursAgo(54),
    updatedAt: hoursAgo(4),
  },
  {
    trackingId: 'CIV-2026-106',
    title: 'Broken manhole cover near Central School bus stop',
    description:
      'The cast-iron cover on the roadside utility pit is cracked in half and poses an immediate hazard to school children.',
    category: 'Roads/Potholes',
    status: 'Resolved',
    location: { address: 'Central School Road, Ward 3' },
    imageData: '',
    createdBy: 'seed-citizen-06',
    reporterName: 'Karthik Rao',
    upvotes: 118,
    upvotedBy: ['seed-citizen-06'],
    adminNote:
      'Replaced damaged frame and cover with heavy-duty RCC unit. Inspected for flush road alignment.',
    createdAt: hoursAgo(168),
    updatedAt: hoursAgo(48),
  },
  {
    trackingId: 'CIV-2026-107',
    title: 'Flickering LED pole outside Community Health Clinic',
    description:
      'Streetlight pole #42 outside the clinic entrance flickers continuously all night, affecting visibility at the emergency ramp.',
    category: 'Streetlights',
    status: 'Resolved',
    location: { address: 'Civic Center Lane, Sector 6' },
    imageData: '',
    createdBy: 'seed-citizen-07',
    reporterName: 'Neha Kapoor',
    upvotes: 29,
    upvotedBy: ['seed-citizen-07'],
    adminNote:
      'Luminaire driver replaced. Illumination levels verified across clinic entrance.',
    createdAt: hoursAgo(96),
    updatedAt: hoursAgo(36),
  },
  {
    trackingId: 'CIV-2026-108',
    title: 'Burst roadside water pipe wasting treated water',
    description:
      'Clean water is gushing from a fractured distribution pipe near the corner bakery, flooding the curb.',
    category: 'Water Supply',
    status: 'Under Review',
    location: { address: 'Station Road, Opposite Old Post Office' },
    imageData: '',
    createdBy: 'seed-citizen-08',
    reporterName: 'Arjun Mehta',
    upvotes: 74,
    upvotedBy: ['seed-citizen-08'],
    adminNote:
      'Isolation valve team notified; excavation permit cleared for emergency repair.',
    createdAt: hoursAgo(16),
    updatedAt: hoursAgo(5),
  },
];

async function seed() {
  console.log(`Seeding ${SEED_ISSUES.length} issues into project "${PROJECT_ID}"...`);
  const batch = db.batch();

  for (const issue of SEED_ISSUES) {
    const docRef = db.collection('issues').doc(issue.trackingId);
    batch.set(docRef, issue);
  }

  await batch.commit();
  console.log('Successfully seeded 8 issues into Cloud Firestore.');
}

seed().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
