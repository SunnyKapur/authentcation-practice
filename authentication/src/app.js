import express from "express";
import authRoutes from "./routes/auth.routes.js"

const app = express(); // Express app instance banaya

// Parse JSON bodies
app.use(express.json()); // req.body ko parse karta hai (routes se pehle hona zaroori hai)

app.use('/api', authRoutes) // /api prefix ki requests ko auth routes tak forward karta hai

export default app;