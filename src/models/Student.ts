import mongoose, { Schema, type Document, type Model } from "mongoose";
import type { Gender } from "./Inscription.js";

export type PaymentStatus = "paid" | "pending";

export interface IStudent extends Document {
  fullName: string;
  gender: Gender;
  age: number;
  phone: string;
  programId?: mongoose.Types.ObjectId;
  program: string;
  programLabel: string;
  schedule: string;
  monthlyFee: number;
  paymentStatus: PaymentStatus;
  month: string;
  createdAt: Date;
  updatedAt: Date;
}

const studentSchema = new Schema<IStudent>(
  {
    fullName: { type: String, required: true, trim: true },
    gender: {
      type: String,
      enum: ["male", "female"],
      required: true,
    },
    age: { type: Number, required: true, min: 4, max: 25 },
    phone: { type: String, required: true, trim: true },
    programId: {
      type: Schema.Types.ObjectId,
      ref: "Program",
      index: true,
    },
    program: { type: String, required: true, trim: true },
    programLabel: { type: String, required: true, trim: true },
    schedule: { type: String, default: "TBD", trim: true },
    monthlyFee: { type: Number, default: 3000, min: 0 },
    paymentStatus: {
      type: String,
      enum: ["paid", "pending"],
      default: "pending",
      index: true,
    },
    month: {
      type: String,
      default: "2026-12",
      match: /^\d{4}-\d{2}$/,
      index: true,
    },
  },
  { timestamps: true },
);

const Student: Model<IStudent> =
  mongoose.models.Student || mongoose.model<IStudent>("Student", studentSchema);

export default Student;
