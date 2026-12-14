import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface IProgram extends Document {
  slug: string;
  title: string;
  category: string;
  ageRange: string;
  description: string;
  schedule: string;
  monthlyFee: number;
  highlights: string[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const programSchema = new Schema<IProgram>(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    title: { type: String, required: true, trim: true },
    ageRange: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    highlights: { type: [String], default: [] },
    description: { type: String, default: "", trim: true },
    schedule: { type: String, default: "TBD", trim: true },
    monthlyFee: { type: Number, required: true, min: 0 },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true },
);

const Program: Model<IProgram> =
  mongoose.models.Program || mongoose.model<IProgram>("Program", programSchema);

export default Program;
