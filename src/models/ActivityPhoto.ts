import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface IActivityPhoto extends Document {
  title: string;
  contentType: string;
  image: Buffer;
  createdAt: Date;
  updatedAt: Date;
}

const activityPhotoSchema = new Schema<IActivityPhoto>(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    contentType: {
      type: String,
      required: true,
      enum: ["image/jpeg", "image/png", "image/webp"],
    },
    image: { type: Buffer, required: true },
  },
  { timestamps: true },
);

const ActivityPhoto: Model<IActivityPhoto> =
  mongoose.models.ActivityPhoto ||
  mongoose.model<IActivityPhoto>("ActivityPhoto", activityPhotoSchema);

export default ActivityPhoto;
