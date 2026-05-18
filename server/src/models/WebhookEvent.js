import mongoose from "mongoose";

const webhookSchema = new mongoose.Schema({
  eventId: {
    type: String,
    required: true,
  },
  processed: {
    type: Boolean,
    default: false,
  },
});

export default mongoose.model("WebhookEvent", webhookSchema);