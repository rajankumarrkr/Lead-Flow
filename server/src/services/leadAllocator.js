import Provider from "../models/Provider.js";
import AllocationState from "../models/AllocationState.js";

const mandatoryProviders = {
  Service1: ["Provider1"],
  Service2: ["Provider5"],
  Service3: ["Provider1", "Provider4"],
};

const providerPools = {
  Service1: ["Provider2", "Provider3", "Provider4"],
  Service2: ["Provider6", "Provider7", "Provider8"],
  Service3: [
    "Provider2",
    "Provider3",
    "Provider5",
    "Provider6",
    "Provider7",
    "Provider8",
  ],
};

export const allocateProviders = async (serviceId, session) => {
  try {
    const assigned = [];
    const mandatory = mandatoryProviders[serviceId] || [];

    // Assign eligible mandatory providers
    for (const name of mandatory) {
      const provider = await Provider.findOne({ name }).session(session);
      if (provider && provider.remainingQuota > 0) {
        assigned.push(provider);
      }
    }

    // Retrieve allocation state for round-robin rotation
    const state = await AllocationState.findOne({ serviceId }).session(session);
    if (!state) {
      throw new Error(`Allocation state missing for ${serviceId}`);
    }

    const pool = providerPools[serviceId];
    const remainingSlots = 3 - assigned.length;
    const index = state.currentIndex;

    // Execute round-robin selection from the pool
    for (let i = 0; i < pool.length; i++) {
      if (assigned.length === 3) break;

      const providerName = pool[(index + i) % pool.length];
      const provider = await Provider.findOne({ name: providerName }).session(session);

      if (!provider) continue;

      const exists = assigned.some(
        (p) => p._id.toString() === provider._id.toString()
      );

      if (provider.remainingQuota > 0 && !exists) {
        assigned.push(provider);
      }
    }

    // Update rotation index state
    state.currentIndex = (state.currentIndex + remainingSlots) % pool.length;
    await state.save({ session });

    return assigned;
  } catch (error) {
    throw new Error(error.message);
  }
};