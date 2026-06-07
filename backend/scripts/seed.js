import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "../models/User.js";
import Doubt from "../models/Doubts.js";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, "../../.env") });

const seedUsers = [
  {
    name: "Admin User",
    email: "admin@mentora.com",
    password: "admin123",
    role: "admin",
    isVerified: true,
    authProvider: "local",
    xp: 500,
    level: 6,
  },
  {
    name: "John Student",
    email: "student@mentora.com",
    password: "student123",
    role: "student",
    isVerified: true,
    authProvider: "local",
    xp: 80,
    level: 1,
  },
  {
    name: "Dr. Alice Smith",
    email: "tutor@mentora.com",
    password: "tutor123",
    role: "tutor",
    isVerified: true,
    authProvider: "local",
    xp: 350,
    level: 4,
  },
  {
    name: "Bob Freelancer",
    email: "freelancer@mentora.com",
    password: "freelancer123",
    role: "freelancer",
    isVerified: true,
    authProvider: "local",
    xp: 220,
    level: 3,
  },
];

async function seed() {
  try {
    console.log("Connecting to MongoDB at:", process.env.MONGODB_URI);
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected! Cleaning collections...");

    await User.deleteMany({});
    await Doubt.deleteMany({});

    console.log("Creating mock users...");
    const createdUsers = [];
    for (const u of seedUsers) {
      const user = new User(u);
      await user.save();
      createdUsers.push(user);
      console.log(`Created user: ${user.name} (${user.role})`);
    }

    const student = createdUsers.find(u => u.role === "student");
    const tutor = createdUsers.find(u => u.role === "tutor");

    console.log("Creating sample doubts...");
    const doubts = [
      {
        title: "How to fix React useEffect infinite loop?",
        content: "I am fetching data inside useEffect, but it keeps calling the API infinitely. How do I restrict it to run only once on mount?",
        tags: ["react", "javascript", "frontend"],
        askedBy: student._id,
        answers: [
          {
            content: "You need to provide an empty dependency array `[]` as the second argument to useEffect. This tells React to only run the effect once when the component mounts.",
            answeredBy: tutor._id,
          }
        ]
      },
      {
        title: "What is the difference between SQL and NoSQL?",
        content: "I'm starting a new project and deciding between PostgreSQL and MongoDB. Can someone explain the key differences and when to use which?",
        tags: ["database", "sql", "nosql", "mongodb"],
        askedBy: student._id,
        answers: []
      }
    ];

    for (const d of doubts) {
      await Doubt.create(d);
      console.log(`Created doubt: "${d.title}"`);
    }

    console.log("🎉 Database seeded successfully!");
    await mongoose.disconnect();
    console.log("Disconnected from MongoDB.");
    process.exit(0);
  } catch (error) {
    console.error("❌ Seeding failed:", error);
    process.exit(1);
  }
}

seed();
