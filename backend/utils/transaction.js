const mongoose = require('mongoose');

/**
 * Executes database operations inside a MongoDB ACID transaction when connected
 * to a replica set (Atlas, local replica set, or MongoMemoryReplSet).
 * Falls back to compensating conditional updates only if running on a standalone server.
 */
const runInTransaction = async (work) => {
  const session = await mongoose.startSession();
  try {
    let result;
    await session.withTransaction(async () => {
      result = await work(session);
    });
    return result;
  } catch (error) {
    const isStandaloneError =
      error?.code === 20 ||
      error?.codeName === 'IllegalOperation' ||
      error?.message?.includes('Transaction numbers are only allowed on a replica set');

    if (isStandaloneError) {
      return work(null);
    }
    throw error;
  } finally {
    await session.endSession();
  }
};

module.exports = {
  runInTransaction,
};
