import mongoose from "mongoose";

// MongoDB se connection banane wala function
let connectDB = async () => {
  try {
     await mongoose.connect(process.env.MONGODB_URL); // .env se DB url leke connect karta hai
    console.log(`MongoDB Connected`);
  } catch (error) {
    console.log(`Error: ${error.message}`);
    process.exit(1); // connection fail hone par server band kar deta hai
  }
}

export default connectDB;