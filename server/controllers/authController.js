import jwt from "jsonwebtoken";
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


export const login = async(req,res)=>{
    try {
        const {email,password} = req.body;
        
        if (!email || !password){
            return res.status(400).json({
                success:false,
                message:"Missing Data"
            });
        }
        
        const existingUser = await User.findOne({email});

        if(!existingUser){
            return res.status(401).json({
                success:false,
                message:"Invalid Credentials"
            });
        }

        const passwordMatch = await bcrypt.compare(password,existingUser.password);

        if(!passwordMatch){
            return res.status(401).json({
                success:false,
                message:"Invalid Credentials"
            });
        }

        const user = {user:existingUser.name , email:existingUser.email , role:existingUser.role};

        const token = jwt.sign(user,process.env.JWT_SECRET,{expiresIn : process.env.JWT_EXPIRES_IN});

        res.status(200).json({
            success : true,
            message : "Login Successfull",
            token,
            user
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