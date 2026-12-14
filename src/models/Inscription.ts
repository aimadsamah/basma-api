import mongoose, { Schema, type Document, type Model } from "mongoose";

export type Gender = "male" | "female";
export type InscriptionStatus =
  | "pending"
  | "contacted"
  | "approved"
  | "cancelled";

export interface IInscription extends Document {
  fullName: string;
  gender: Gender;
  age: number;
  phone: string;
  programId?: mongoose.Types.ObjectId;
  program: string;
  programLabel: string;
  status: InscriptionStatus;
  createdAt: Date;
  updatedAt: Date;
}

const inscriptionSchema = new Schema<IInscription>(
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
    status: {
      type: String,
      enum: ["pending", "contacted", "approved", "cancelled"],
      default: "pending",
      index: true,
    },
  },
  { timestamps: true },
);

const Inscription: Model<IInscription> =
  mongoose.models.Inscription ||
  mongoose.model<IInscription>("Inscription", inscriptionSchema);

export default Inscription;
