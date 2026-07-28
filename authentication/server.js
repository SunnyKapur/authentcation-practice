import app from "./src/app.js";
import dotenv from "dotenv";
import connectDB from "./src/config/database.js";

dotenv.config(); // .env file ki variables ko process.env mein load karta hai

let port = process.env.PORT || 4000;

await connectDB(); // pehle MongoDB se connect hote hain
app.listen(port, () => {
  console.log(`server is running on port ${port}`); // server ready hone par log
});

