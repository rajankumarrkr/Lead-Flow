import Provider from "../models/Provider.js";
import WebhookEvent from "../models/WebhookEvent.js";

export const resetQuota = async (req, res) => {
  try {
    const { eventId } = req.body;

    // Check idempotency to prevent duplicate webhook processing
    const exists = await WebhookEvent.findOne({ eventId });
    if (exists) {
      return res.json({
        message: "Already processed",
      });
    }

    // Record webhook event
    await WebhookEvent.create({
      eventId,
      processed: true,
    });

    // Reset quotas for all providers
    await Provider.updateMany({}, { remainingQuota: 10 });

    return res.json({
      success: true,
      message: "Quota Reset",
    });
  } catch (error) {
    console.error("Webhook processing error:", error);
    return res.status(500).json({
      message: error.message,
    });
  }
};