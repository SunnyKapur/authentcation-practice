import UserModel from "../models/user.model.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

export let registerController = async (req, res) => {
  try {
    // parsed JSON body se fields nikal rahe hain
    let { name, email, password } = req.body;

    // basic validation - koi field missing na ho
    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Name, email and password are required",
      });
    }

    // check karo ki is email se pehle se account to nahi hai
    let isExistUser = await UserModel.findOne({ email });

    if (isExistUser) {
      return res.status(409).json({
        message: "User already exists",
      });
    }

    // password ko hash kar rahe hain, plain text kabhi DB mein save nahi karte
    let hasPassword = await bcrypt.hash(password, 10);

    // naya user MongoDB mein create ho raha hai
    let newUser = await UserModel.create({
      name,
      email,
      password: hasPassword,
    });

    // user ki id ko payload bana kar JWT token generate kar rahe hain
    let token = jwt.sign({ id: newUser._id }, process.env.JWT_SECRET, {
      expiresIn: "1d",
    });

    // token ko httpOnly cookie mein bhej rahe hain (JS se access nahi hoga, XSS se safe)
    res.cookie("id_card", token, {
      httpOnly: true,
    });

    return res.status(201).json({
      message: "User created successfully",
      user
    });
  } catch (error) {
    // koi bhi unexpected error yahan catch ho jaata hai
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
