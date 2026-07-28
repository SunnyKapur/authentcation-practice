import mongoose from "mongoose";

// User collection ka structure (schema) define kar rahe hain
let userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      trim: true, // extra spaces automatically remove ho jaayenge
    },
    email: {
      type: String,
      required: true, // field zaroori hai
      unique: true, // DB level par duplicate email allow nahi hoga
      trim: true,
      lowercase: true, // hamesha lowercase mein save hoga
    },
    password: {
      type: String,
      required: true,
      trim: true,
    },
  },
  {
    timestamps: true, // createdAt aur updatedAt automatically add ho jaate hain
  },
);

let UserModel = mongoose.model("user", userSchema); // schema se model banaya (DB operations ke liye)
export default UserModel;










// 200 - ok = request successful
// 201 - created = request successful and a new resource has been created
// 204 - no content = request successful but no content to return


// 400- bad request
// 401- unauthorized
// 404- not found


// 500 - internal server error
// 503 - service unavailable


