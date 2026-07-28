import UserModel from "../models/user.model.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

export let registerController = async (req, res) => {
  try {
    let { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Name, email and password are required",
      });
    }

    let isExistUser = await UserModel.findOne({ email });

    if (isExistUser) {
      return res.status(409).json({
        message: "User already exists",
      });
    }

    let hasPassword = await bcrypt.hash(password, 10);

    let newUser = await UserModel.create({
      name,
      email,
      password: hasPassword,
    });

    let token = jwt.sign({ id: newUser._id }, process.env.JWT_SECRET, {
      expiresIn: "1d",
    });

    res.cookie("id_card", token, {
      httpOnly: true,
    });

    return res.status(201).json({
      message: "User created successfully",
      user
    });
  } catch (error) {
    return res.status(500).json({
      message: "Internal server error",
      error: error.message,
    });
  }
};

export let loginController = async (req, res) => {};

// req.body = {name, email, password}
// req.params = {id}
// req.query = {id, page, limit, sort}
// req.files = {file}
// req.cookies = {token}
// req.headers = {authorization: "Bearer token"}
