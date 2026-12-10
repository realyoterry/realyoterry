export async function writeLikeVote(firestore, db, userId) {
  const voteRef = firestore.doc(db, 'like_votes', userId);
  const counterRef = firestore.doc(db, 'likes', 'counter');
  const batch = firestore.writeBatch(db);

  batch.set(voteRef, {
    uid: userId,
    createdAt: firestore.serverTimestamp(),
  });
  batch.update(counterRef, {
    likes: firestore.increment(1),
  });

  await batch.commit();
}
