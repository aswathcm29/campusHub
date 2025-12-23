import mongoose from "mongoose";

const eligibilityCriteriaSchema = new mongoose.Schema(
  {
    minCgpa: { type: Number, required: true, min: 0, max: 10 },
    maxBacklogs: { type: Number, required: true, min: 0 },
    allowedDepartments: [{ type: String, required: true }],
  },
  { _id: false }
);

const roundSchema = new mongoose.Schema(
  {
    name: { type: String, required: true }, // e.g., "Aptitude", "Technical Interview"
    order: { type: Number, required: true }, // sequence
  },
  { _id: false }
);

const driveSchema = new mongoose.Schema(
  {
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Company",
      required: true,
    },
    eligibilityCriteria: { type: eligibilityCriteriaSchema, required: true },
    rounds: { type: [roundSchema], default: [] },
    status: {
      type: String,
      enum: ["DRAFT", "PUBLISHED", "COMPLETED"],
      default: "DRAFT",
    },
  },
  { timestamps: true }
);

export const Drive = mongoose.model("Drive", driveSchema);





