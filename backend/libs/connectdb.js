import mongoose from "mongoose";

const connectDB = async() => {
    try {
        if (!process.env.MONGODB_URI) {
            console.error('MONGODB_URI is not defined in environment variables');
            process.exit(1);
        }

        const conn = await mongoose.connect(process.env.MONGODB_URI);
        console.log(`MONGODB connected successfully : ${conn.connection.host}`);

        
        mongoose.connection.on("connected", () => {
            console.log("MONGODB is connected to the host");
        });
        mongoose.connection.on("error", (error) => {
            console.error('MONGODB connection error:', error.message);
        });
        mongoose.connection.on("disconnected", () => {
            console.log("MONGODB disconnected from host");
        });
        await mongoose.connection.db.admin().ping();
        console.log("Database connection verified successfully");


        process.on('SIGINT', async() => {
            await mongoose.connection.close();
            console.log('MongoDB connection closed due to app termination');
            process.exit(0);
        });

        return conn;
    } catch (error) {
        console.error('Failed to connect to MongoDB:', error.message);
        process.exit(1);
    }
}

export default connectDB;