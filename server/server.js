import express from "express"
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import { connectDb } from "./config/db.js";
import authRoutes from './routes/authRoutes.js'
import { isAuthenticated } from "./middleware/authMiddleware.js";
dotenv.config();

const app = express();
const PORT = process.env.PORT;

app.use(express.json());
app.use(cookieParser());

connectDb();

// Routes
app.use('/auth',authRoutes);

app.get('/demoRoute',isAuthenticated,(req,res)=>{
    res.send("Demo Route");
});


app.listen(PORT,()=>{
    console.log(`Server running at ${PORT}`);
});