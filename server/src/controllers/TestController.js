import Lead from "../models/Lead.js";

export const generateLeads = async (req, res) => {
  const leads = [];
  const uniqueId = Date.now().toString().slice(-6);

  for (let i = 0; i < 10; i++) {
    leads.push({
      name: `User ${i} (${uniqueId})`,
      phone: `99${uniqueId}${i}`,
      city: "Nagpur",
      serviceId: "Service1",
      description: "Concurrent load test",
    });
  }

  return res.json({
    success: true,
    leads,
  });
};