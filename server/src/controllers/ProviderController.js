import Provider from "../models/Provider.js";
import LeadAssignment from "../models/LeadAssignment.js";

export const getProviders = async (req, res) => {
  try {
    const providers = await Provider.find().lean();
    const assignments = await LeadAssignment.find().populate("leadId").lean();

    const providersWithLeads = providers.map((provider) => {
      const providerAssignments = assignments.filter(
        (a) => a.providerId && a.providerId.toString() === provider._id.toString()
      );
      const assignedLeads = providerAssignments
        .map((a) => a.leadId)
        .filter(Boolean);

      return {
        ...provider,
        assignedLeads,
      };
    });

    return res.json(providersWithLeads);
  } catch (error) {
    console.error("Error fetching providers:", error);
    return res.status(500).json({
      message: error.message,
    });
  }
};