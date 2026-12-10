import assert from 'node:assert/strict';
import test from 'node:test';
import { writeLikeVote } from '../src/scripts/like-client.js';

test('a like writes the vote and increments the counter in one batch', async () => {
  const operations = [];
  const db = { name: 'test-db' };
  const batch = {
    set: (reference, value) => operations.push({ type: 'set', reference, value }),
    update: (reference, value) => operations.push({ type: 'update', reference, value }),
    commit: async () => operations.push({ type: 'commit' }),
  };
  const firestore = {
    doc: (_db, ...path) => path.join('/'),
    writeBatch: (database) => {
      assert.equal(database, db);
      return batch;
    },
    serverTimestamp: () => 'server-timestamp',
    increment: (amount) => ({ increment: amount }),
  };

  await writeLikeVote(firestore, db, 'anonymous-user');

  assert.deepEqual(operations, [
    {
      type: 'set',
      reference: 'like_votes/anonymous-user',
      value: { uid: 'anonymous-user', createdAt: 'server-timestamp' },
    },
    {
      type: 'update',
      reference: 'likes/counter',
      value: { likes: { increment: 1 } },
    },
    { type: 'commit' },
  ]);
});

test('like write reports a rejected Firestore batch', async () => {
  const firestore = {
    doc: (_db, ...path) => path.join('/'),
    writeBatch: () => ({
      set: () => {},
      update: () => {},
      commit: async () => {
        throw new Error('Missing or insufficient permissions');
      },
    }),
    serverTimestamp: () => 'server-timestamp',
    increment: (amount) => ({ increment: amount }),
  };

  await assert.rejects(writeLikeVote(firestore, {}, 'anonymous-user'), /Missing or insufficient permissions/);
});
