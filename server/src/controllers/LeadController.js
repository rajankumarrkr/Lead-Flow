import mongoose from "mongoose";
import Lead from "../models/Lead.js";
import LeadAssignment from "../models/LeadAssignment.js";
import { allocateProviders } from "../services/leadAllocator.js";
import { io } from "../../server.js";

export const createLead = async (req, res) => {
  let session = null;
  try {
    session = await mongoose.startSession();
  } catch (err) {
    console.warn("Sessions not supported by MongoDB topology, proceeding without session.");
  }

  try {
    let responseData = null;

    const executeLogic = async (opts = {}) => {
      // Create lead within transaction or fallback
      const lead = await Lead.create([req.body], opts);

      // Allocate providers based on service rules
      const providers = await allocateProviders(req.body.serviceId, opts.session ? opts.session : null);

      // Save assignments and update provider quotas
      for (const provider of providers) {
        await LeadAssignment.create(
          [
            {
              leadId: lead[0]._id,
              providerId: provider._id,
            },
          ],
          opts
        );

        provider.remainingQuota -= 1;
        provider.receivedLeadCount += 1;
        await provider.save(opts);
      }

      responseData = {
        lead: lead[0],
        providers,
      };
    };

    if (session) {
      try {
        await session.withTransaction(async () => {
          await executeLogic({ session });
        });
      } catch (txErr) {
        console.warn("Transaction failed or not supported, falling back to non-transactional execution:", txErr.message);
        if (txErr.code === 11000 || txErr.message?.includes("11000")) {
          throw txErr;
        }
        await executeLogic();
      }
    } else {
      await executeLogic();
    }

    // Emit socket event after transaction completes successfully
    io.emit("leadAssigned", {
      message: "New lead assigned",
      lead: responseData.lead,
    });

    return res.status(201).json({
      success: true,
      ...responseData,
    });
  } catch (error) {
    console.error("Error creating lead:", error);
    const isDuplicate = error.code === 11000 || error.message?.includes("11000");
    return res.status(isDuplicate ? 409 : 500).json({
      success: false,
      message: isDuplicate 
        ? "A lead with this phone number has already been registered for this service category." 
        : error.message,
    });
  } finally {
    if (session) {
      await session.endSession();
    }
  }
};