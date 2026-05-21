import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "./models/User.js";

dotenv.config({ path: "../.env" });

async function run() {
  await mongoose.connect(process.env.MONGODB_URI);
  const tutors = await User.find({ role: "tutor" }).select("name email google");
  console.log("TUTORS:");
  console.log(JSON.stringify(tutors, null, 2));
  process.exit(0);
}
run();
