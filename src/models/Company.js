import mongoose from "mongoose";

const companySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    role: { type: String, required: true, trim: true },
    package: { type: Number, required: true }, // LPA or base units, frontend can label
  },
  { timestamps: true }
);

export const Company = mongoose.model("Company", companySchema);





