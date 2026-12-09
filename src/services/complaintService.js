import {
  collection,
  addDoc,
  getDocs,
  query,
  where,
  orderBy,
  doc,
  updateDoc,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage, isFirebaseConfigured } from '../config/firebase';
import { DEMO_COMPLAINTS } from '../data/bengaluruData';

const DEMO_COMPLAINTS_KEY = 'nammafix_demo_complaints_v1';

function generateComplaintCode() {
  const year = new Date().getFullYear();
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  return `NF-${year}-${randomDigits}`;
}

function normalizeTimestamp(val) {
  if (!val) return new Date().toISOString();
  if (val instanceof Timestamp) return val.toDate().toISOString();
  if (typeof val?.toDate === 'function') return val.toDate().toISOString();
  return String(val);
}

function readDemoComplaints() {
  try {
    const raw = localStorage.getItem(DEMO_COMPLAINTS_KEY);
    if (!raw) {
      localStorage.setItem(DEMO_COMPLAINTS_KEY, JSON.stringify(DEMO_COMPLAINTS));
      return DEMO_COMPLAINTS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : DEMO_COMPLAINTS;
  } catch {
    return DEMO_COMPLAINTS;
  }
}

function writeDemoComplaints(list) {
  localStorage.setItem(DEMO_COMPLAINTS_KEY, JSON.stringify(list));
}

function fileToCompressedDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.onload = (event) => {
      const img = new Image();
      img.onerror = () => resolve(event.target.result);
      img.onload = () => {
        const maxWidth = 960;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.78));
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  });
}

export async function getAllComplaints() {
  if (!isFirebaseConfigured) {
    const items = readDemoComplaints();
    return [...items].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  const q = query(collection(db, 'complaints'), orderBy('createdAt', 'desc'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((docSnap) => {
    const data = docSnap.data();
    return {
      id: docSnap.id,
      ...data,
      createdAt: normalizeTimestamp(data.createdAt),
      updatedAt: normalizeTimestamp(data.updatedAt),
      isDemo: false,
    };
  });
}

export async function getComplaintsByUser(userId) {
  if (!userId) return [];

  if (!isFirebaseConfigured) {
    const items = readDemoComplaints();
    return items
      .filter((c) => c.userId === userId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  const q = query(
    collection(db, 'complaints'),
    where('userId', '==', userId),
    orderBy('createdAt', 'desc')
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((docSnap) => {
    const data = docSnap.data();
    return {
      id: docSnap.id,
      ...data,
      createdAt: normalizeTimestamp(data.createdAt),
      updatedAt: normalizeTimestamp(data.updatedAt),
      isDemo: false,
    };
  });
}

export async function getComplaintByCode(complaintCode) {
  const normalized = complaintCode.trim().toUpperCase();
  if (!normalized) return null;

  if (!isFirebaseConfigured) {
    const items = readDemoComplaints();
    return (
      items.find(
        (c) =>
          c.complaintId?.toUpperCase() === normalized ||
          c.id?.toUpperCase() === normalized
      ) || null
    );
  }

  const q = query(
    collection(db, 'complaints'),
    where('complaintId', '==', normalized)
  );
  const snapshot = await getDocs(q);
  if (snapshot.empty) return null;
  const docSnap = snapshot.docs[0];
  const data = docSnap.data();
  return {
    id: docSnap.id,
    ...data,
    createdAt: normalizeTimestamp(data.createdAt),
    updatedAt: normalizeTimestamp(data.updatedAt),
    isDemo: false,
  };
}

export async function createComplaint({
  user,
  category,
  title,
  description,
  address,
  ward,
  lat,
  lng,
  photoFile,
}) {
  const complaintId = generateComplaintCode();
  const nowIso = new Date().toISOString();

  if (!isFirebaseConfigured) {
    const photoUrl = await fileToCompressedDataUrl(photoFile);
    const newComplaint = {
      id: `local-${Date.now()}`,
      complaintId,
      category,
      title: title.trim(),
      description: description.trim(),
      address: address.trim(),
      ward: ward || 'Bengaluru',
      lat: Number(lat),
      lng: Number(lng),
      photoUrl,
      status: 'REPORTED',
      userId: user.uid,
      userName: user.fullName,
      userEmail: user.email,
      createdAt: nowIso,
      updatedAt: nowIso,
      adminRemarks: '',
      isDemo: false,
      timeline: [
        {
          status: 'REPORTED',
          note: 'Complaint submitted by citizen with photograph and location.',
          timestamp: nowIso,
        },
      ],
    };

    const existing = readDemoComplaints();
    writeDemoComplaints([newComplaint, ...existing]);
    return newComplaint;
  }

  // Upload photograph to Firebase Storage
  const safeName = photoFile.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const storageRef = ref(storage, `complaints/${complaintId}/${Date.now()}_${safeName}`);
  await uploadBytes(storageRef, photoFile);
  const photoUrl = await getDownloadURL(storageRef);

  const payload = {
    complaintId,
    category,
    title: title.trim(),
    description: description.trim(),
    address: address.trim(),
    ward: ward || 'Bengaluru',
    lat: Number(lat),
    lng: Number(lng),
    photoUrl,
    status: 'REPORTED',
    userId: user.uid,
    userName: user.fullName,
    userEmail: user.email,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    adminRemarks: '',
    timeline: [
      {
        status: 'REPORTED',
        note: 'Complaint submitted by citizen with photograph and location.',
        timestamp: nowIso,
      },
    ],
  };

  const docRef = await addDoc(collection(db, 'complaints'), payload);
  return {
    id: docRef.id,
    ...payload,
    createdAt: nowIso,
    updatedAt: nowIso,
    isDemo: false,
  };
}

export async function updateComplaintStatus(docId, { status, adminRemarks, currentTimeline = [] }) {
  const nowIso = new Date().toISOString();
  const noteText =
    adminRemarks?.trim() || `Status updated to ${status.replace('_', ' ')} by administrator.`;
  const nextTimeline = [
    ...currentTimeline,
    {
      status,
      note: noteText,
      timestamp: nowIso,
    },
  ];

  if (!isFirebaseConfigured) {
    const items = readDemoComplaints();
    const updatedList = items.map((item) =>
      item.id === docId
        ? {
            ...item,
            status,
            adminRemarks: adminRemarks?.trim() ?? item.adminRemarks,
            updatedAt: nowIso,
            timeline: nextTimeline,
          }
        : item
    );
    writeDemoComplaints(updatedList);
    return updatedList.find((item) => item.id === docId);
  }

  const docRef = doc(db, 'complaints', docId);
  await updateDoc(docRef, {
    status,
    adminRemarks: adminRemarks?.trim() || '',
    updatedAt: serverTimestamp(),
    timeline: nextTimeline,
  });

  return {
    id: docId,
    status,
    adminRemarks: adminRemarks?.trim() || '',
    updatedAt: nowIso,
    timeline: nextTimeline,
  };
}

export function computeComplaintStats(complaints = []) {
  return complaints.reduce(
    (acc, item) => {
      acc.total += 1;
      if (item.status === 'REPORTED') acc.pending += 1;
      else if (item.status === 'IN_PROGRESS') acc.inProgress += 1;
      else if (item.status === 'RESOLVED') acc.resolved += 1;
      else if (item.status === 'REJECTED') acc.rejected += 1;
      return acc;
    },
    { total: 0, pending: 0, inProgress: 0, resolved: 0, rejected: 0 }
  );
}
