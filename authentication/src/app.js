import express from "express";
import authRoutes from "./routes/auth.routes.js"

const app = express();


// Parse JSON bodies
app.use(express.json());

app.use('/api', authRoutes)


export default app;