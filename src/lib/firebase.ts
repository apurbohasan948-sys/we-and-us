import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getFirestore,
  collection,
  doc,
  getDocs,
  setDoc,
  onSnapshot,
  updateDoc,
  deleteDoc,
} from 'firebase/firestore';
import { Memory, EnvironmentSettings, LocationConfig } from '../types';
import { INITIAL_MEMORIES } from '../data/defaultMemories';
import firebaseConfigJson from '../../firebase-applet-config.json';

const app = !getApps().length ? initializeApp(firebaseConfigJson) : getApp();

export const db = (firebaseConfigJson as any).firestoreDatabaseId
  ? getFirestore(app, (firebaseConfigJson as any).firestoreDatabaseId)
  : getFirestore(app);

// Collection References
const MEMORIES_COL = 'memories';
const CONFIG_COL = 'settings';
const MUSIC_DOC_ID = 'global_music';
const ENV_DOC_ID = 'global_env';

export interface GlobalMusicState {
  activeTrackUrl: string;
  activeTrackTitle: string;
  isPlaying: boolean;
  volume: number;
  playlist: { id: string; title: string; url: string }[];
}

export const DEFAULT_MUSIC_STATE: GlobalMusicState = {
  activeTrackUrl: 'https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3?filename=piano-moment-11447.mp3',
  activeTrackTitle: 'Peaceful Piano Memories',
  isPlaying: true,
  volume: 0.6,
  playlist: [
    {
      id: '1',
      title: 'Peaceful Piano Memories',
      url: 'https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3?filename=piano-moment-11447.mp3',
    },
    {
      id: '2',
      title: 'Gentle Acoustic Breeze',
      url: 'https://cdn.pixabay.com/download/audio/2022/03/15/audio_c8c8a14b58.mp3?filename=sweet-ambient-10258.mp3',
    },
    {
      id: '3',
      title: 'Soft Morning Sunlight',
      url: 'https://cdn.pixabay.com/download/audio/2022/01/18/audio_d0a13f69d2.mp3?filename=relaxing-light-piano-10022.mp3',
    },
  ],
};

// Seed initial memory data if Firestore is empty
export async function seedInitialFirestoreData() {
  try {
    const memoriesSnap = await getDocs(collection(db, MEMORIES_COL));
    if (memoriesSnap.empty) {
      console.log('Seeding initial memories into Firestore...');
      for (const mem of INITIAL_MEMORIES) {
        await setDoc(doc(db, MEMORIES_COL, mem.id), mem);
      }
    }

    const musicDocRef = doc(db, CONFIG_COL, MUSIC_DOC_ID);
    const musicSnap = await getDocs(collection(db, CONFIG_COL));
    let hasMusic = false;
    musicSnap.forEach((d) => {
      if (d.id === MUSIC_DOC_ID) hasMusic = true;
    });

    if (!hasMusic) {
      await setDoc(musicDocRef, DEFAULT_MUSIC_STATE);
    }
  } catch (err) {
    console.warn('Firebase seeding notice:', err);
  }
}

// Real-time Firestore Listeners
export function subscribeToMemories(callback: (memories: Memory[]) => void) {
  const colRef = collection(db, MEMORIES_COL);
  return onSnapshot(
    colRef,
    (snapshot) => {
      const list: Memory[] = [];
      snapshot.forEach((d) => {
        list.push(d.data() as Memory);
      });
      // Sort by date or createdAt descending
      list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
      callback(list);
    },
    (err) => {
      console.warn('Firestore memories listener error:', err);
      // Fallback to local default if offline
      callback(INITIAL_MEMORIES);
    }
  );
}

export function subscribeToMusicState(callback: (musicState: GlobalMusicState) => void) {
  const docRef = doc(db, CONFIG_COL, MUSIC_DOC_ID);
  return onSnapshot(
    docRef,
    (snapshot) => {
      if (snapshot.exists()) {
        callback(snapshot.data() as GlobalMusicState);
      } else {
        callback(DEFAULT_MUSIC_STATE);
      }
    },
    (err) => {
      console.warn('Firestore music listener error:', err);
      callback(DEFAULT_MUSIC_STATE);
    }
  );
}

// Cloud Mutation Operations
export async function saveMemoryToFirestore(memory: Memory) {
  const docRef = doc(db, MEMORIES_COL, memory.id);
  await setDoc(docRef, memory, { merge: true });
}

export async function deleteMemoryFromFirestore(memoryId: string) {
  const docRef = doc(db, MEMORIES_COL, memoryId);
  await deleteDoc(docRef);
}

export async function updateGlobalMusicState(musicState: Partial<GlobalMusicState>) {
  const docRef = doc(db, CONFIG_COL, MUSIC_DOC_ID);
  await setDoc(docRef, musicState, { merge: true });
}
