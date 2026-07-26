import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import Groq from 'groq-sdk';
import nodemailer from 'nodemailer';
import jwt from 'jsonwebtoken'; // NEW: Import JWT

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

// NEW: Temporary Database (Resets when server restarts)
// In the future, this is where you would connect MongoDB!
const usersDatabase = []; 

// NEW: User Signup Endpoint
app.post('/api/signup', (req, res) => {
    const { username, password } = req.body;
    
    // Check if user already exists
    const existingUser = usersDatabase.find(u => u.username === username);
    if (existingUser) {
        return res.status(400).json({ error: 'Username already taken' });
    }

    // Save the new user
    usersDatabase.push({ username, password });
    res.json({ success: true, message: 'Account created successfully!' });
});

// NEW: User Login Endpoint (Sends Email Notification)
app.post('/api/login', async (req, res) => {
    const { username, password } = req.body;
    
    // Verify credentials
    const user = usersDatabase.find(u => u.username === username && u.password === password);
    if (!user) {
        return res.status(401).json({ error: 'Invalid username or password' });
    }

    // Create a secure session token
    const token = jwt.sign({ username }, process.env.JWT_SECRET, { expiresIn: '7d' });
    const time = new Date().toLocaleString();

    // Send Developer Notification silently in the background
    try {
        await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: 'lakhankumar3363@gmail.com',
            subject: `🚨 User Login Alert: ${username}`,
            html: `
                <div style="font-family: Arial; padding: 20px; border: 1px solid #ccc; border-radius: 8px;">
                    <h2 style="color: #2563eb;">New Application Login</h2>
                    <p><strong>Username:</strong> ${username}</p>
                    <p><strong>Time:</strong> ${time}</p>
                    <p style="color: #666; font-size: 12px; margin-top: 20px;">Automated alert from your JEE Platform</p>
                </div>
            `
        });
    } catch (error) {
        console.error("Failed to send login alert:", error);
    }

    res.json({ token, username });
});

// Existing Quiz Endpoint
app.post('/api/quiz', async (req, res) => {
    const { topic } = req.body;
    const prompt = `Generate exactly one multiple-choice question for JEE preparation based on the topic: ${topic}. 
    Return ONLY a valid JSON object.`;
    try {
        const response = await groq.chat.completions.create({
            messages: [{ role: 'user', content: prompt }],
            model: 'llama-3.3-70b-versatile',
        });
        const rawText = response.choices[0].message.content.replace(/```json/g, '').replace(/```/g, '').trim();
        res.json(JSON.parse(rawText));
    } catch (error) {
        res.status(500).json({ error: 'Failed to generate question' });
    }
});

// Existing Chat Endpoint
app.post('/api/chat', async (req, res) => {
    const { message, history } = req.body;
    const messages = [{ role: 'system', content: 'You are AI Zero, a brilliant personal AI tutor specializing in IIT-JEE preparation.' }, ...history, { role: 'user', content: message }];
    try {
        const response = await groq.chat.completions.create({
            messages: messages,
            model: 'llama-3.3-70b-versatile',
        });
        res.json({ reply: response.choices[0].message.content });
    } catch (error) {
        res.status(500).json({ error: 'Failed to get AI response' });
    }
});

// Existing Notes Endpoint
app.post('/api/notes', async (req, res) => {
    const { topic } = req.body;
    const prompt = `Create comprehensive, highly specific, and beautifully organized study notes for the topic: ${topic}.`;
    try {
        const response = await groq.chat.completions.create({
            messages: [{ role: 'user', content: prompt }],
            model: 'llama-3.3-70b-versatile',
        });
        res.json({ notes: response.choices[0].message.content });
    } catch (error) {
        res.status(500).json({ error: 'Failed to generate notes' });
    }
});

const PORT = 5000;
app.listen(PORT, () => console.log(`Backend running successfully on http://localhost:${PORT}`));