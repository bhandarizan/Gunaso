require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const connectDB = require('./db');
const User = require('./models/User');
const Complaint = require('./models/Complaint');

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET;

// Connect to MongoDB
connectDB();

app.use(cors());
app.use(bodyParser.json({ limit: '10mb' }));
app.use(bodyParser.urlencoded({ limit: '10mb', extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ─── Multer Setup ──────────────────────────────────────────────────────────────
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        const dir = path.join(__dirname, 'uploads');
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir);
        }
        cb(null, dir);
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});
const upload = multer({ storage: storage });

// ─── JWT Middleware ────────────────────────────────────────────────────────────
const protect = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ message: 'No token provided, authorization denied' });
    }
    const token = authHeader.split(' ')[1];
    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = decoded; // { id, email, role }
        next();
    } catch (err) {
        return res.status(401).json({ message: 'Token is not valid' });
    }
};

// ─── Auth Routes ───────────────────────────────────────────────────────────────

// POST /api/auth/signup
app.post('/api/auth/signup', async (req, res) => {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
        return res.status(400).json({ message: 'Please provide name, email and password' });
    }

    try {
        const existingUser = await User.findOne({ email: email.toLowerCase() });
        if (existingUser) {
            return res.status(400).json({ message: 'User already exists with this email' });
        }

        const user = await User.create({ name, email, password, role: 'citizen' });
        res.status(201).json({ message: 'Account created successfully. Please login.' });
    } catch (error) {
        console.error('Signup Error:', error.message);
        res.status(500).json({ message: 'Server error during signup' });
    }
});

// POST /api/auth/login
app.post('/api/auth/login', async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ message: 'Please provide email and password' });
    }

    try {
        // Special admin backdoor (no DB lookup needed)
        if (email === 'admin@city.gov' && password === 'admin') {
            const token = jwt.sign(
                { id: 'admin', email: 'admin@city.gov', role: 'admin' },
                JWT_SECRET,
                { expiresIn: '8h' }
            );
            return res.json({
                message: 'Admin login successful',
                role: 'admin',
                token,
                user: { name: 'Administrator', email: 'admin@city.gov' }
            });
        }

        // Regular citizen login
        const user = await User.findOne({ email: email.toLowerCase() });
        if (!user) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        // Prevent officials from logging in via citizen portal
        if (user.role === 'official') {
            return res.status(403).json({ message: 'Officials must login via the official portal' });
        }

        const isMatch = await user.matchPassword(password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        const token = jwt.sign(
            { id: user._id, email: user.email, role: user.role },
            JWT_SECRET,
            { expiresIn: '8h' }
        );

        res.json({
            message: 'Login successful',
            role: user.role,
            token,
            user: { name: user.name, email: user.email }
        });
    } catch (error) {
        console.error('Login Error:', error.message);
        res.status(500).json({ message: 'Server error during login' });
    }
});

// POST /api/auth/official-login
app.post('/api/auth/official-login', async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ message: 'Please provide email and password' });
    }

    try {
        const user = await User.findOne({ email: email.toLowerCase() });
        if (!user) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        // Only allow officials to login through this portal
        if (user.role !== 'official') {
            return res.status(403).json({ message: 'Access denied. This portal is for officials only.' });
        }

        const isMatch = await user.matchPassword(password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        const token = jwt.sign(
            { id: user._id, email: user.email, role: user.role },
            JWT_SECRET,
            { expiresIn: '8h' }
        );

        res.json({
            message: 'Official login successful',
            role: user.role,
            token,
            user: { name: user.name, email: user.email }
        });
    } catch (error) {
        console.error('Official Login Error:', error.message);
        res.status(500).json({ message: 'Server error during official login' });
    }
});

// POST /api/admin/officials (Admin only)
app.post('/api/admin/officials', protect, async (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Access denied: Admins only' });
    }

    const { name, email, password } = req.body;
    if (!name || !email || !password) {
        return res.status(400).json({ message: 'Please provide name, email and password' });
    }

    try {
        const existingUser = await User.findOne({ email: email.toLowerCase() });
        if (existingUser) {
            return res.status(400).json({ message: 'User already exists with this email' });
        }

        const official = await User.create({ name, email, password, role: 'official' });
        res.status(201).json({ message: 'Official created successfully', official: { id: official._id, name: official.name, email: official.email } });
    } catch (error) {
        console.error('Create Official Error:', error.message);
        res.status(500).json({ message: 'Server error during official creation' });
    }
});

// ─── Complaint Routes ──────────────────────────────────────────────────────────

// GET /api/complaints  (protected)
app.get('/api/complaints', protect, async (req, res) => {
    try {
        let complaints;
        if (req.user.role === 'admin' || req.user.role === 'official') {
            complaints = await Complaint.find().sort({ createdAt: -1 });
        } else {
            complaints = await Complaint.find({ userEmail: req.user.email }).sort({ createdAt: -1 });
        }

        // Normalise for frontend: expose _id as id and format date
        const formatted = complaints.map(c => ({
            id: c._id,
            title: c.title,
            category: c.category,
            description: c.description,
            location: c.location,
            status: c.status,
            date: c.createdAt.toISOString().split('T')[0],
            userEmail: c.userEmail,
            beforeImage: c.beforeImage,
            afterImage: c.afterImage,
            resolutionNote: c.resolutionNote,
            updatedBy: c.updatedBy
        }));

        res.json(formatted);
    } catch (error) {
        console.error('Get Complaints Error:', error.message);
        res.status(500).json({ message: 'Failed to fetch complaints' });
    }
});

// POST /api/complaints  (protected)
app.post('/api/complaints', protect, upload.single('beforeImage'), async (req, res) => {
    const { title, category, description, location } = req.body;

    // Strict role-check: Only citizens can submit complaints
    if (req.user.role !== 'citizen') {
        return res.status(403).json({ message: 'Access denied: Only citizens can submit complaints' });
    }

    let beforeImage = null;
    if (req.file) {
        beforeImage = `/uploads/${req.file.filename}`;
    }

    if (!title || !category || !description || !location) {
        return res.status(400).json({ message: 'All fields are required' });
    }

    try {
        const complaint = await Complaint.create({
            title,
            category,
            description,
            location,
            userEmail: req.user.email,
            userId: req.user.id,
            beforeImage
        });

        res.status(201).json({
            id: complaint._id,
            title: complaint.title,
            category: complaint.category,
            description: complaint.description,
            location: complaint.location,
            status: complaint.status,
            date: complaint.createdAt.toISOString().split('T')[0],
            userEmail: complaint.userEmail
        });
    } catch (error) {
        console.error('Create Complaint Error:', error.message);
        res.status(500).json({ message: 'Failed to create complaint' });
    }
});

// PATCH /api/complaints/:id/status  (admin and official only)
app.patch('/api/complaints/:id/status', protect, upload.single('afterImage'), async (req, res) => {
    if (req.user.role !== 'admin' && req.user.role !== 'official') {
        return res.status(403).json({ message: 'Access denied: Admins and Officials only' });
    }

    const { status, resolutionNote } = req.body;
    let afterImage = undefined;
    if (req.file) {
        afterImage = `/uploads/${req.file.filename}`;
    }

    const validStatuses = ['Pending', 'In Review', 'Resolved'];
    if (!validStatuses.includes(status)) {
        return res.status(400).json({ message: 'Invalid status value' });
    }

    try {
        const updateData = { status, updatedBy: req.user.id };
        if (status === 'Resolved') {
            if (afterImage !== undefined) updateData.afterImage = afterImage;
            if (resolutionNote !== undefined) updateData.resolutionNote = resolutionNote;
        }

        const complaint = await Complaint.findByIdAndUpdate(
            req.params.id,
            updateData,
            { new: true }
        );

        if (!complaint) {
            return res.status(404).json({ message: 'Complaint not found' });
        }

        res.json({
            id: complaint._id,
            title: complaint.title,
            category: complaint.category,
            location: complaint.location,
            status: complaint.status,
            date: complaint.createdAt.toISOString().split('T')[0],
            userEmail: complaint.userEmail,
            updatedBy: complaint.updatedBy
        });
    } catch (error) {
        console.error('Update Status Error:', error.message);
        res.status(500).json({ message: 'Failed to update complaint status' });
    }
});

// DELETE /api/complaints/:id  (admin only)
app.delete('/api/complaints/:id', protect, async (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Access denied: Admins only' });
    }

    try {
        const complaint = await Complaint.findByIdAndDelete(req.params.id);
        if (!complaint) {
            return res.status(404).json({ message: 'Complaint not found' });
        }
        res.json({ message: 'Complaint deleted successfully' });
    } catch (error) {
        console.error('Delete Complaint Error:', error.message);
        res.status(500).json({ message: 'Failed to delete complaint' });
    }
});

// ─── Start Server ──────────────────────────────────────────────────────────────
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
