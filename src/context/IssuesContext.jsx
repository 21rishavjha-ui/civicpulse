import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  collection,
  addDoc,
  updateDoc,
  doc,
  query,
  orderBy,
  where,
  limit,
  getDocs,
  onSnapshot,
  arrayUnion,
  arrayRemove,
  increment,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from './AuthContext';

const IssuesContext = createContext(null);

function generateTrackingId() {
  const randomDigits = Math.floor(100 + Math.random() * 900);
  return `CIV-2026-${randomDigits}`;
}

export function IssuesProvider({ children }) {
  const { user, profile, isAdmin } = useAuth();
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const q = query(collection(db, 'issues'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const docs = snapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data(),
        }));
        setIssues(docs);
        setLoading(false);
        setError(null);
      },
      (err) => {
        console.error('Firestore issues listener error:', err);
        setError(err.message);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const createIssue = async ({
    title,
    description,
    category,
    address,
    imageData = '',
  }) => {
    if (!user) {
      throw new Error('Authentication required to report an issue.');
    }

    const trackingId = generateTrackingId();
    const reporterName =
      profile?.name || user.displayName || user.email || 'Citizen';

    const payload = {
      trackingId,
      title: title.trim(),
      description: description.trim(),
      category,
      status: 'Submitted',
      location: {
        address: address.trim(),
      },
      imageData: imageData || '',
      createdBy: user.uid,
      reporterName,
      upvotes: 0,
      upvotedBy: [],
      adminNote: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    const docRef = await addDoc(collection(db, 'issues'), payload);
    return {
      id: docRef.id,
      ...payload,
    };
  };

  const toggleUpvote = async (issue) => {
    if (!user) {
      return { requiresAuth: true };
    }

    const issueRef = doc(db, 'issues', issue.id);
    const alreadyUpvoted = Array.isArray(issue.upvotedBy)
      ? issue.upvotedBy.includes(user.uid)
      : false;

    await updateDoc(issueRef, {
      upvotedBy: alreadyUpvoted
        ? arrayRemove(user.uid)
        : arrayUnion(user.uid),
      upvotes: increment(alreadyUpvoted ? -1 : 1),
    });

    return { requiresAuth: false };
  };

  const fetchIssueByTrackingId = async (trackingId) => {
    const normalized = trackingId.trim().toUpperCase();
    const q = query(
      collection(db, 'issues'),
      where('trackingId', '==', normalized),
      limit(1)
    );
    const snapshot = await getDocs(q);
    if (snapshot.empty) {
      return null;
    }
    const docSnap = snapshot.docs[0];
    return {
      id: docSnap.id,
      ...docSnap.data(),
    };
  };

  const updateIssueAdmin = async (issueId, status, adminNote) => {
    if (!user || !isAdmin) {
      throw new Error('Only administrators can update issue status.');
    }

    const issueRef = doc(db, 'issues', issueId);
    await updateDoc(issueRef, {
      status,
      adminNote: adminNote.trim(),
      updatedAt: serverTimestamp(),
    });
  };

  const stats = useMemo(() => {
    const total = issues.length;
    const resolved = issues.filter((i) => i.status === 'Resolved').length;
    const inProgress = issues.filter((i) => i.status === 'In Progress').length;
    const pendingReview = issues.filter(
      (i) => i.status === 'Submitted' || i.status === 'Under Review'
    ).length;
    const resolutionRate = total > 0 ? Math.round((resolved / total) * 100) : 0;

    return {
      total,
      resolved,
      inProgress,
      pendingReview,
      resolutionRate,
    };
  }, [issues]);

  return (
    <IssuesContext.Provider
      value={{
        issues,
        loading,
        error,
        stats,
        createIssue,
        toggleUpvote,
        fetchIssueByTrackingId,
        updateIssueAdmin,
      }}
    >
      {children}
    </IssuesContext.Provider>
  );
}

export function useIssues() {
  const ctx = useContext(IssuesContext);
  if (!ctx) {
    throw new Error('useIssues must be used within an IssuesProvider');
  }
  return ctx;
}
