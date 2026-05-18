import dotenv from "dotenv";
import mongoose from "mongoose";
import connectDB from "../config/db.js";
import Provider from "../models/Provider.js";
import AllocationState from "../models/AllocationState.js";

dotenv.config();
connectDB();

const seedProviders = async () => {
  try {
    await Provider.deleteMany();
    await AllocationState.deleteMany();

    const providers = [
      { name: "Provider1", monthlyQuota: 10, remainingQuota: 10, receivedLeadCount: 0 },
      { name: "Provider2", monthlyQuota: 10, remainingQuota: 10, receivedLeadCount: 0 },
      { name: "Provider3", monthlyQuota: 10, remainingQuota: 10, receivedLeadCount: 0 },
      { name: "Provider4", monthlyQuota: 10, remainingQuota: 10, receivedLeadCount: 0 },
      { name: "Provider5", monthlyQuota: 10, remainingQuota: 10, receivedLeadCount: 0 },
      { name: "Provider6", monthlyQuota: 10, remainingQuota: 10, receivedLeadCount: 0 },
      { name: "Provider7", monthlyQuota: 10, remainingQuota: 10, receivedLeadCount: 0 },
      { name: "Provider8", monthlyQuota: 10, remainingQuota: 10, receivedLeadCount: 0 },
    ];

    await Provider.insertMany(providers);
    console.log("Providers Seeded Successfully");

    await AllocationState.insertMany([
      { serviceId: "Service1", currentIndex: 0 },
      { serviceId: "Service2", currentIndex: 0 },
      { serviceId: "Service3", currentIndex: 0 },
    ]);
    console.log("Allocation States Seeded Successfully");

    process.exit(0);
  } catch (error) {
    console.error("Error seeding database:", error);
    process.exit(1);
  }
};

seedProviders();