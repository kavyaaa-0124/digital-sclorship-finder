import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase.ts';
import type {
  AppNotification,
  ChatMessage,
  FamilyClaimCheckResult,
  LanguageCode,
  StudentProfile,
} from '../types/scholarship.ts';

function clip(value: string | undefined, max: number): string {
  return (value ?? '').trim().slice(0, max);
}

export function buildEmptyProfile(uid: string, fullName: string, email: string): StudentProfile {
  return {
    uid,
    fullName: clip(fullName || 'Student', 120),
    email: clip(email, 160),
    mobileNumber: '',
    dateOfBirth: '',
    gender: '',
    state: '',
    district: '',
    nativeLanguage: 'en',
    preferredLanguage: 'en',
    educationLevel: '',
    courseName: '',
    collegeName: '',
    currentYearOfStudy: '',
    tenthPercentage: '',
    twelfthPercentage: '',
    currentCgpa: '',
    familyAnnualIncome: '',
    communityCategory: '',
    disabilityStatus: '',
    parentGuardianName: '',
    parentOccupation: '',
    profileCompletion: 14,
  };
}

export async function loadStudentProfile(uid: string): Promise<StudentProfile | null> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    return snap.data() as StudentProfile;
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }
}

export async function saveStudentProfile(uid: string, profile: StudentProfile): Promise<void> {
  if (!auth.currentUser || auth.currentUser.uid !== uid) return;
  const path = `users/${uid}`;
  try {
    await setDoc(
      doc(db, 'users', uid),
      {
        uid,
        fullName: clip(profile.fullName, 120),
        email: clip(profile.email, 160),
        mobileNumber: clip(profile.mobileNumber, 20),
        dateOfBirth: clip(profile.dateOfBirth, 20),
        gender: profile.gender || '',
        state: clip(profile.state, 80),
        district: clip(profile.district, 80),
        nativeLanguage: profile.nativeLanguage || 'en',
        preferredLanguage: profile.preferredLanguage || 'en',
        educationLevel: profile.educationLevel || '',
        courseName: clip(profile.courseName, 120),
        collegeName: clip(profile.collegeName, 160),
        currentYearOfStudy: clip(profile.currentYearOfStudy, 30),
        tenthPercentage: clip(profile.tenthPercentage, 12),
        twelfthPercentage: clip(profile.twelfthPercentage, 12),
        currentCgpa: clip(profile.currentCgpa, 12),
        familyAnnualIncome: clip(profile.familyAnnualIncome, 20),
        communityCategory: profile.communityCategory || '',
        disabilityStatus: profile.disabilityStatus || '',
        parentGuardianName: clip(profile.parentGuardianName, 120),
        parentOccupation: clip(profile.parentOccupation, 120),
        profileCompletion: Math.max(0, Math.min(100, Number(profile.profileCompletion) || 0)),
        updatedAt: serverTimestamp(),
      },
      { merge: false }
    );
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function loadSavedScholarshipIds(uid: string): Promise<string[]> {
  const path = `users/${uid}/savedScholarships`;
  try {
    const q = query(
      collection(db, 'users', uid, 'savedScholarships'),
      where('ownerId', '==', uid),
      limit(100)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.id);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function toggleSavedScholarship(
  uid: string,
  scholarshipId: string,
  save: boolean
): Promise<void> {
  const path = `users/${uid}/savedScholarships/${scholarshipId}`;
  try {
    const ref = doc(db, 'users', uid, 'savedScholarships', scholarshipId);
    if (save) {
      await setDoc(ref, {
        scholarshipId: clip(scholarshipId, 80),
        ownerId: uid,
        savedAt: serverTimestamp(),
      });
    } else {
      await deleteDoc(ref);
    }
  } catch (err) {
    handleFirestoreError(err, save ? OperationType.WRITE : OperationType.DELETE, path);
  }
}

export interface StoredChecklistState {
  completedDocIds: string[];
  uploadedFileNames: Record<string, string>;
}

export async function loadAllChecklists(uid: string): Promise<Record<string, StoredChecklistState>> {
  const path = `users/${uid}/checklists`;
  try {
    const q = query(
      collection(db, 'users', uid, 'checklists'),
      where('ownerId', '==', uid),
      limit(50)
    );
    const snap = await getDocs(q);
    const out: Record<string, StoredChecklistState> = {};
    snap.docs.forEach((d) => {
      const data = d.data();
      out[d.id] = {
        completedDocIds: Array.isArray(data.completedDocIds) ? data.completedDocIds : [],
        uploadedFileNames:
          data.uploadedFileNames && typeof data.uploadedFileNames === 'object'
            ? (data.uploadedFileNames as Record<string, string>)
            : {},
      };
    });
    return out;
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function saveChecklistState(
  uid: string,
  scholarshipId: string,
  state: StoredChecklistState
): Promise<void> {
  const path = `users/${uid}/checklists/${scholarshipId}`;
  try {
    await setDoc(doc(db, 'users', uid, 'checklists', scholarshipId), {
      scholarshipId: clip(scholarshipId, 80),
      ownerId: uid,
      completedDocIds: state.completedDocIds.slice(0, 30),
      uploadedFileNames: state.uploadedFileNames,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function loadFamilyChecks(uid: string): Promise<FamilyClaimCheckResult[]> {
  const path = `users/${uid}/familyChecks`;
  try {
    const q = query(
      collection(db, 'users', uid, 'familyChecks'),
      where('ownerId', '==', uid),
      limit(20)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data();
        const ts = data.checkedAt?.toDate ? data.checkedAt.toDate().toISOString() : new Date().toISOString();
        return {
          id: d.id,
          targetScholarshipName: String(data.targetScholarshipName || ''),
          officialVerificationStatus: 'Unable to Verify Automatically' as const,
          statusMessage: String(data.statusMessage || ''),
          duplicateRisk: (data.duplicateRisk || 'None Reported') as FamilyClaimCheckResult['duplicateRisk'],
          policySummary: String(data.policySummary || ''),
          explanation: [],
          authorityName: '',
          officialWebsiteUrl: '',
          checkedAt: ts,
        };
      })
      .sort((a, b) => b.checkedAt.localeCompare(a.checkedAt));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function saveFamilyCheck(
  uid: string,
  targetScholarshipId: string,
  result: FamilyClaimCheckResult
): Promise<string> {
  const path = `users/${uid}/familyChecks`;
  try {
    const docRef = await addDoc(collection(db, 'users', uid, 'familyChecks'), {
      ownerId: uid,
      targetScholarshipId: clip(targetScholarshipId, 80),
      targetScholarshipName: clip(result.targetScholarshipName, 200),
      officialVerificationStatus: clip(result.officialVerificationStatus, 80),
      statusMessage: clip(result.statusMessage, 300),
      duplicateRisk: result.duplicateRisk,
      policySummary: clip(result.policySummary, 600),
      checkedAt: serverTimestamp(),
    });
    return docRef.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function loadNotifications(uid: string): Promise<AppNotification[]> {
  const path = `users/${uid}/notifications`;
  try {
    const q = query(
      collection(db, 'users', uid, 'notifications'),
      where('ownerId', '==', uid),
      limit(30)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data();
        const ts = data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : new Date().toISOString();
        return {
          id: d.id,
          title: String(data.title || ''),
          message: String(data.message || ''),
          type: (data.type || 'update') as AppNotification['type'],
          read: Boolean(data.read),
          createdAt: ts,
        };
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function createNotification(
  uid: string,
  payload: Omit<AppNotification, 'id' | 'createdAt'>
): Promise<void> {
  const path = `users/${uid}/notifications`;
  try {
    await addDoc(collection(db, 'users', uid, 'notifications'), {
      ownerId: uid,
      title: clip(payload.title, 160),
      message: clip(payload.message, 500),
      type: payload.type,
      read: Boolean(payload.read),
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function markNotificationRead(uid: string, notificationId: string): Promise<void> {
  const path = `users/${uid}/notifications/${notificationId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'notifications', notificationId), { read: true });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function markAllNotificationsRead(uid: string, ids: string[]): Promise<void> {
  if (ids.length === 0) return;
  const path = `users/${uid}/notifications`;
  try {
    const batch = writeBatch(db);
    ids.slice(0, 50).forEach((id) => {
      batch.update(doc(db, 'users', uid, 'notifications', id), { read: true });
    });
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function loadChatMessages(uid: string): Promise<ChatMessage[]> {
  const path = `users/${uid}/chatMessages`;
  try {
    const q = query(
      collection(db, 'users', uid, 'chatMessages'),
      where('ownerId', '==', uid),
      limit(60)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data();
        const ts = data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : new Date().toISOString();
        return {
          id: d.id,
          role: (data.role === 'assistant' ? 'assistant' : 'user') as ChatMessage['role'],
          content: String(data.content || ''),
          language: (data.language || 'en') as LanguageCode,
          timestamp: ts,
        };
      })
      .sort((a, b) => a.timestamp.localeCompare(b.timestamp));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function saveChatMessage(
  uid: string,
  role: 'user' | 'assistant',
  content: string,
  language: LanguageCode
): Promise<void> {
  const path = `users/${uid}/chatMessages`;
  try {
    await addDoc(collection(db, 'users', uid, 'chatMessages'), {
      ownerId: uid,
      role,
      content: clip(content, 4000),
      language,
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function clearChatMessages(uid: string): Promise<void> {
  const path = `users/${uid}/chatMessages`;
  try {
    const q = query(
      collection(db, 'users', uid, 'chatMessages'),
      where('ownerId', '==', uid),
      limit(100)
    );
    const snap = await getDocs(q);
    if (snap.empty) return;
    const batch = writeBatch(db);
    snap.docs.forEach((d) => batch.delete(d.ref));
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}
