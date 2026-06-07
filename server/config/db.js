import mongoose from "mongoose";

async function connectDb() {
    try {
        const conn = await mongoose.connect(process.env.MONGO_URI);
        console.log("Mongodb connected :",conn.connection.host);
    } catch (error) {
        console.log(error.message);
        process.exit(1);
    }
    
}

export {connectDb};