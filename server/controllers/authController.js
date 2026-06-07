import User from "../models/User.js";
import bcrypt from "bcrypt";


export const register = async(req,res)=>{
    try {
        const {name,email,password,role} = req.body;
        
        if (!name || !email || !password || !role){
            return res.status(400).json({
                success:false,
                message:"Missing Data"
            });
        }

        const existingUser = await User.findOne({email});

        console.log(existingUser);

        if(existingUser){
            return res.status(409).json({
                success:false,
                message:"User Already Exists"
            });
        }

        const hashedPassword = await bcrypt.hash(password,10);

        const user = await User.create({
            name,
            email,
            password : hashedPassword,
            role
        });

        res.status(201).json({
            success : true,
            message: "User created successfully",
            user : {name,email,role}
        });

    }
    catch (error) {
        console.log(error);
        res.status(500).json({
            success:false,
            message:"Server Error"
        })
    }
};