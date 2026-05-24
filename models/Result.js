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

  // ✅ NEW FIELD (no logic impact)
  cheatingScore: {
    type: Number,
    default: 0
  },

  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model("Result", resultSchema);