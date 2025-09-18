import dotenv from 'dotenv';
dotenv.config();
import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import connectDB from './libs/connectdb.js';
import routes from './routes/index.js';

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    methods: ['GET', 'POST'],
    credentials: true
  }
});

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
}));

connectDB();
app.use('/api', routes);

app.get('/', (req, res) => {
    res.send('Hello world');
});

io.on("connection", (socket) => {
    console.log("User connected: ", socket.id);
   
    socket.on("chat message", (msg) => {
      console.log("Message:", msg);
      io.emit("chat message", msg);
    });   
    
    socket.on("disconnect", () => {
        console.log("User disconnected:" , socket.id);
    });
});

app.set('io', io);

const PORT = process.env.PORT || 5500;
server.listen(PORT, () => {
    console.log(`Server is running on the port http://localhost:${PORT}`);
});