import Progress from '../models/Progress.js';

// Last-write-wins comparison (clientUpdatedAt) is the service layer's
// job; this repository persists whatever the service accepted.
export async function upsertTerm(userId, subjectId, term, data, clientUpdatedAt) {
  const $set = { data, term, subjectId, updatedAt: new Date() };
  if (clientUpdatedAt !== undefined && clientUpdatedAt !== null) {
    $set.clientUpdatedAt = clientUpdatedAt;
  }
  return Progress.findOneAndUpdate(
    { userId, subjectId, term },
    { $set },
    {
      upsert: true,
      new: true,
      lean: true,
      runValidators: true,
      setDefaultsOnInsert: true,
    },
  );
}

export async function getForUser(userId) {
  return Progress.find({ userId }).lean();
}

export async function getTerm(userId, subjectId, term) {
  return Progress.findOne({ userId, subjectId, term }).lean();
}

// Alias of getForUser for the admin aggregation path (separate call
// site/name so admin services don't depend on the sync-facing API).
export async function listByUser(userId) {
  return Progress.find({ userId }).lean();
}

export async function deleteForUser(userId) {
  return Progress.deleteMany({ userId });
}

export default {
  upsertTerm,
  getForUser,
  getTerm,
  listByUser,
  deleteForUser,
};
