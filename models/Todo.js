const mongoose = require("mongoose");

// MongoDB 컬렉션 `todos` (RDB의 테이블에 해당)
const todoSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },
    completed: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    collection: "todos",
  },
);

module.exports = mongoose.model("Todo", todoSchema);
