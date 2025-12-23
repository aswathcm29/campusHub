import mongoose from "mongoose";

const placementStatsSchema = new mongoose.Schema(
  {
    drivesAttended: { type: Number, default: 0 },
    roundsCleared: { type: Number, default: 0 },
    offersReceived: { type: Number, default: 0 },
  },
  { _id: false }
);

const studentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    rollNumber: { type: String, required: true, unique: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    department: { type: String, required: true, trim: true },
    cgpa: { type: Number, required: true, min: 0, max: 10 },
    backlogs: { type: Number, required: true, min: 0 },
    skills: [{ type: String, trim: true }],
    placementStats: { type: placementStatsSchema, default: () => ({}) },
  },
  { timestamps: true }
);

studentSchema.index({ rollNumber: 1 }, { unique: true });
studentSchema.index({ email: 1 }); // Add email index for faster lookups

export const Student = mongoose.model("Student", studentSchema);


