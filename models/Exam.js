const mongoose = require("mongoose");

const examSchema = new mongoose.Schema({
  title: String,
  subject: String,
  duration: Number,
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model("Exam", examSchema);