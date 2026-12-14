import mongoose from "mongoose";

let isConnected = false;

export async function connectDB(): Promise<void> {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error("MONGODB_URI manquant dans le fichier .env");
  }

  if (isConnected || mongoose.connection.readyState === 1) {
    return;
  }

  mongoose.connection.on("disconnected", () => {
    isConnected = false;
    console.warn("MongoDB déconnecté");
  });

  mongoose.connection.on("error", (err) => {
    console.error("Erreur MongoDB :", err);
  });

  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 5000,
  });

  isConnected = true;
  console.log("MongoDB connecté");
}
