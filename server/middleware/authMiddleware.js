import jwt from "jsonwebtoken"

export function isAuthenticated(req,res,next){
    try {
        const authHeader = req.headers.authorization;

        if(!authHeader || !authHeader.startsWith("Bearer ")){
            console.log("Entered missing token block");
            return res.status(401).json({
                success:false,
                message:"missing token"
            });
        }

        const token = authHeader.split(" ")[1];

        const decoded = jwt.verify(token,process.env.ACCESS_TOKEN_SECRET);

        console.log(decoded);
        req.user = decoded;

        next();
        
    } catch (error) {
        console.log(error);
        return res.status(401).json({
            success:false,
            message:"Invalid token"
            // error:error.message
        });
    }
}