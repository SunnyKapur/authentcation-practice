import express from "express"
import { loginController, registerController } from "../controller/auth.controller.js"

let router = express.Router() // ek mini Express app jaisa router

router.post('/register',registerController) // POST /api/register -> registerController

router.post("/login",loginController) // POST /api/login -> loginController

export default router

