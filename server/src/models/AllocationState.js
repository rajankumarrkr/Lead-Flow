import mongoose from "mongoose";

const allocationSchema = new mongoose.Schema({
  serviceId: {
    type: String,
    required: true,
  },
  currentIndex: {
    type: Number,
    default: 0,
  },
});

export default mongoose.model("AllocationState", allocationSchema);