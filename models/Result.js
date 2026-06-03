const mongoose = require("mongoose");

const resultSchema = new mongoose.Schema({
  examId: String,
  examTitle: String,

  name: String,
  email: String,

  score: Number,
  totalMarks: Number,

  violations: Number,
  violationTypes: [String],
  timeTaken: Number,

  status: String,

  // Existing
  cheatingScore: {
    type: Number,
    default: 0
  },

  // NEW AI FIELDS
  trustScore: {
    type: Number,
    default: 100
  },

  riskLevel: {
    type: String,
    default: "Low"
  },

  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model("Result", resultSchema);