const mongoose = require("mongoose");

const questionSchema = new mongoose.Schema({
  examId: String,
  question: String,
  optionA: String,
  optionB: String,
  optionC: String,
  optionD: String,
  correctAnswer: String,
  marks: {
    type: Number,
    default: 1
  }
});

module.exports = mongoose.model(
  "Question",
  questionSchema
);