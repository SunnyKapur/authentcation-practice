import app from "./src/app.js";
import dotenv from "dotenv";
import connectDB from "./src/config/database.js";

dotenv.config();

let port = process.env.PORT || 4000;


await connectDB();
app.listen(port, () => {
  console.log(`server is running on port ${port}`);
});

