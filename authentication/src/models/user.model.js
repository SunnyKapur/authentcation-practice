import mongoose from "mongoose";

let userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: true,
      trim: true,
    },
  },
  {
    timestamps: true,
  },
);

let UserModel = mongoose.model("user", userSchema);
export default UserModel;










// 200 - ok = request successful
// 201 - created = request successful and a new resource has been created
// 204 - no content = request successful but no content to return


// 400- bad request
// 401- unauthorized
// 404- not found


// 500 - internal server error
// 503 - service unavailable


