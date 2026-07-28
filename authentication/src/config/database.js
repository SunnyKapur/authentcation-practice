import mongoose from "mongoose";

let connectDB = async () => {
  try {
     await mongoose.connect(process.env.MONGODB_URL);
    console.log(`MongoDB Connected`);
  } catch (error) {
    console.log(`Error: ${error.message}`);
    process.exit(1);
  }
}

export default connectDB;