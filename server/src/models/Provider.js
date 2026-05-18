import mongoose from "mongoose";

const providerSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  monthlyQuota: {
    type: Number,
    default: 10,
  },
  remainingQuota: {
    type: Number,
    default: 10,
  },
  receivedLeadCount: {
    type: Number,
    default: 0,
  },
});

export default mongoose.model("Provider", providerSchema);