const Exam = require("./models/Exam");
const bcrypt = require("bcryptjs");
const User = require("./models/User");
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const Result = require("./models/Result");
const Question = require("./models/Question");
const authMiddleware = require("./middleware/authMiddleware");
const adminMiddleware = require("./middleware/adminMiddleware");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

// MongoDB Connection
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected Successfully"))
  .catch((error) => console.log("MongoDB Error:", error));

// Test Route
app.get("/", (req, res) => {
  res.send("Backend + MongoDB Running");
});

// ================= AUTH =================

app.post("/register", async (req, res) => {
  try {
    const { name, email, password, role, teacherCode } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    if (role === "teacher" && teacherCode !== "ADMIN123") {
      return res.status(400).json({
        message: "Invalid teacher access code",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = new User({
      name,
      email,
      password: hashedPassword,
      role: role || "student",
    });

    await user.save();

    res.json({ message: "Registration successful" });
  } catch {
    res.status(500).json({ message: "Registration failed" });
  }
});

app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const existingUser = await User.findOne({ email });
    if (!existingUser) {
      return res.json({ message: "User not found" });
    }

    const isMatch = await bcrypt.compare(password, existingUser.password);
    if (!isMatch) {
      return res.json({ message: "Invalid password" });
    }

    const token = jwt.sign(
      {
        id: existingUser._id,
        role: existingUser.role,
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.json({
      token,
      user: {
        name: existingUser.name,
        email: existingUser.email,
        role: existingUser.role,
      },
    });
  } catch {
    res.status(500).json({ message: "Login failed" });
  }
});

// ================= EXAMS =================

app.post("/create-exam", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { title, subject, duration } = req.body;

    const newExam = new Exam({ title, subject, duration });
    await newExam.save();

    res.json({ message: "Exam created successfully" });
  } catch {
    res.status(500).json({ message: "Failed to create exam" });
  }
});

app.get("/exams", async (req, res) => {
  const exams = await Exam.find();
  res.json(exams);
});

app.put("/update-exam/:id", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { title, subject, duration } = req.body;

    await Exam.findByIdAndUpdate(req.params.id, {
      title,
      subject,
      duration,
    });

    res.json({ message: "Exam updated" });
  } catch {
    res.status(500).json({ message: "Update failed" });
  }
});

app.delete("/delete-exam/:id", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    await Exam.findByIdAndDelete(req.params.id);

    await Question.deleteMany({ examId: req.params.id });
    await Result.deleteMany({ examId: req.params.id });

    res.json({ message: "Exam deleted" });
  } catch {
    res.status(500).json({ message: "Delete failed" });
  }
});

// ================= QUESTIONS =================

app.post("/add-question", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const newQuestion = new Question(req.body);
    await newQuestion.save();

    res.json({ message: "Question added successfully" });
  } catch {
    res.status(500).json({ message: "Error adding question" });
  }
});

app.get("/questions/:examId", async (req, res) => {
  try {
    const questions = await Question.find({ examId: req.params.examId });
    res.json(questions);
  } catch {
    res.status(500).json({ message: "Error fetching questions" });
  }
});

app.put("/update-question/:id", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    await Question.findByIdAndUpdate(req.params.id, req.body);
    res.json({ message: "Question updated" });
  } catch {
    res.status(500).json({ message: "Update failed" });
  }
});

app.delete("/delete-question/:id", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    await Question.findByIdAndDelete(req.params.id);
    res.json({ message: "Question deleted" });
  } catch {
    res.status(500).json({ message: "Delete failed" });
  }
});

// ================= RESULTS =================

app.post("/save-result", authMiddleware, async (req, res) => {
  try {
   const {
  examId,
  examTitle,
  name,
  email,
  score,
  totalMarks,
  violations,
  violationTypes,
  trustScore,
  riskLevel,
  timeTaken,
} = req.body;

    // 🔹 KEEPING YOUR ORIGINAL LOGIC
    let status = "Clean";

    if (violations >= 3) {
      status = "Suspicious";
    } else if (violations > 0) {
      status = "Warning";
    }

    // 🔹 ADDING NEW FIELD (WITHOUT CHANGING LOGIC)
    let cheatingScore = 0;

    if (violationTypes && Array.isArray(violationTypes)) {
  cheatingScore = violationTypes.length;
}

console.log("===== SAVE RESULT DEBUG =====");
console.log({
  trustScore,
  riskLevel,
  violationTypes
});
console.log("=============================");

const newResult = new Result({
  examId,
  examTitle,
  name,
  email,
  score,
  totalMarks,
  violations,
  violationTypes,

  trustScore: Number(trustScore),
  riskLevel: String(riskLevel),

  timeTaken,
  cheatingScore,
  status,
});

    await newResult.save();

    res.json({ message: "Result saved successfully" });
  } catch {
    res.status(500).json({ message: "Error saving result" });
  }
});

app.get("/results", authMiddleware, async (req, res) => {
  try {
    const results = await Result.find().sort({ createdAt: -1 });
    res.json(results);
  } catch {
    res.status(500).json({ message: "Error fetching results" });
  }
});

// ================= SERVER =================

app.listen(process.env.PORT || 5000, () => {
  console.log("Server running on port 5000");
});