import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import express from 'express';
import http from 'http';
import cors from 'cors';
import { Server } from 'socket.io';
import routes from './routes/index.js';
import connectDB from './libs/connectdb.js';

dotenv.config()
console.log('Environment variables loaded:', {
    publicKey: process.env.IMAGEKIT_PUBLIC_KEY ? 'Yes' : 'No',
    nodeEnv: process.env.NODE_ENV
});

const app = express();

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

const allowedOrigin = process.env.FRONTEND_URL || 'http://localhost:3001';
app.use(
    cors({
        origin: '*',
        credentials: true,
        methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization']
    })
);

app.get('/health', (req, res) => {
    res.status(200).json({ ok: true });
});
app.use('/api', routes);


const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: allowedOrigin,
        methods: ['GET', 'POST']
    }
});

io.on('connection', (socket) => {
    console.log('User connected:', socket.id);
    socket.on('chat message', (msg) => {
        io.emit('chat message', msg);
    });
    socket.on('disconnect', () => {
        console.log('User disconnected:', socket.id);
    });
});

const PORT = process.env.PORT || 5500;
const start = async () => {
    try {
        if (process.env.MONGODB_URI) {
            await connectDB();
        } else {
            console.warn('MONGODB_URI not set. Starting server without DB connection.');
        }
        server.listen(PORT, () => {
            console.log(`Server running on http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error('Failed to start server:', error.message);
        process.exit(1);
    }
};

start();