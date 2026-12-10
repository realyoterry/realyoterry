import type { Firestore } from 'firebase/firestore';

type FirestoreWriteApi = Pick<
  typeof import('firebase/firestore'),
  'doc' | 'increment' | 'serverTimestamp' | 'writeBatch'
>;

export function writeLikeVote(firestore: FirestoreWriteApi, db: Firestore, userId: string): Promise<void>;
