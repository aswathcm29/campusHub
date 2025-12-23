import mongoose from "mongoose";

const interviewProgressSchema = new mongoose.Schema(
  {
    roundOrder: { type: Number, required: true },
    roundName: { type: String, required: true },
    status: {
      type: String,
      enum: ["CLEARED", "REJECTED", "ABSENT", "PENDING"],
      required: true,
    },
    updatedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const driveRegistrationSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      required: true,
    },
    driveId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Drive",
      required: true,
    },
    eligibilityStatus: {
      type: String,
      enum: ["ELIGIBLE", "INELIGIBLE", "NOT_EVALUATED", "APPROVED", "REJECTED"],
      default: "NOT_EVALUATED",
      required: true,
    },
    ineligibilityReason: { type: String },
    registered: { type: Boolean, default: false },
    interviewProgress: { type: [interviewProgressSchema], default: [] },
  },
  { timestamps: true }
);

driveRegistrationSchema.index({ studentId: 1, driveId: 1 }, { unique: true });

export const DriveRegistration = mongoose.model(
  "DriveRegistration",
  driveRegistrationSchema
);


