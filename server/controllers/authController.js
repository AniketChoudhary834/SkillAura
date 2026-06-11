import jwt from "jsonwebtoken";
import User from "../models/User.js";
import bcrypt from "bcrypt";
import { generateAccessToken, generateRefreshToken } from "../utils/generateTokens.js";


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

        const user = {userId:existingUser._id , user:existingUser.name , email:existingUser.email , role:existingUser.role};

        const accessToken = generateAccessToken(user);
        const refreshToken = generateRefreshToken(user);

        existingUser.refreshToken = refreshToken;
        await existingUser.save();

        res.cookie(
            "refreshToken",
            refreshToken,
            {
                httpOnly:true,
                secure:false,
                sameSite:"strict"
            }
        );

        res.status(200).json({
            success : true,
            message : "Login Successfull",
            accessToken,
            user
        });
        
    }
    catch (error) {
        console.log(error);
        res.status(500).json({
            success:false,
            message:error.message
        })
    }
};


export async function refreshAccessToken(req,res){
    try {
        const refreshToken = req.cookies.refreshToken;
        
        if(!refreshToken){
            return res.status(401).json({
                success:false,
                message:"Token Missing"
            });
        }
        
        const decoded = jwt.verify(refreshToken,process.env.REFRESH_TOKEN_SECRET);

        const user = await User.findById(decoded.userId);

        if(!user){
            return res.status(404).json({
                success:false,
                message:"User Not Found"
            });
        }

        console.log(user.refreshToken)
        console.log(refreshToken)
        
        if(user.refreshToken !== refreshToken){
            return res.status(401).json({
                success:false,
                message:"Invalid refresh Token"
            });
        }

        delete decoded.exp;
        delete decoded.iat;

        const accessToken = generateAccessToken(decoded);

        res.json({
            accessToken
        });

    } catch (error) {
        console.log(error);
        res.status(500).json({
            success:false,
            message:error.message
        });
    }
}


export async function logout(req,res){
    try {
        const refreshToken = req.cookies.refreshToken;
    
        if(refreshToken){
            const user = await User.findOne({refreshToken});

            if(user){
                user.refreshToken = null;
                await user.save();
            }
        }

        res.clearCookie("refreshToken");

        res.json({
            message:"logout Successfull"
        });
        
    } catch (error) {
        console.log(error);
        res.status(500).json({
            success:false,
            message:error.message
        });
    }
}