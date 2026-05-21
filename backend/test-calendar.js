import dotenv from "dotenv";
import User from "./models/User.js";
import mongoose from "mongoose";

dotenv.config({ path: "../.env" });

async function run() {
  await mongoose.connect(process.env.MONGODB_URI);
  await User.updateMany({}, { $unset: { google: 1 } });
  console.log("Tokens cleared");
  process.exit(0);
}
run();
