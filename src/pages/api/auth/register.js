// pages/api/auth/register.js
import dbConnect from '../../../lib/dbConnect';
import User from '../../../models/User';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

export default async function handler(req, res) {
    if (req.method !== 'POST') {
        return res
            .status(405)
            .json({ success: false, message: 'Method not allowed' });
    }

    try {
        await dbConnect();

        const { name, email, password, role, department, studentId } = req.body;

        if (!name || !email || !password || !role) {
            return res
                .status(400)
                .json({ success: false, message: 'Missing required fields' });
        }

        const emailRegex = /^[a-zA-Z0-9._%+-]+@mun\.ca$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({ success: false, message: 'Invalid email domain, must be @mun.ca' });
        }

        // Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ success: false, message: 'Email already in use' });
        }

        // Hash the password
        const hashedPassword = await bcrypt.hash(password, 10);

        const userData = {
            name,
            email,
            password: hashedPassword,
            role
        }

        if (role === 'student') {
            if (!department || !studentId) {
                return res.status(400).json({ success: false, message: 'Department and student ID are required for student registration' });
            }
            const existingUser = await User.findOne({ studentId });
            if (existingUser) {
                return res.status(400).json({ success: false, message: 'Student ID already in use' });
            }
            userData.department = department;
            userData.studentId = studentId;
        } else if (role === 'organizer') {
            // do nothing
        } else if (role === 'admin') {
            return res.status(400).json({ success: false, message: 'Admin registration not allowed' });
        }
        else {
            return res.status(400).json({ success: false, message: 'Invalid role' });
        }

        const newUser = await User.create(userData);

        // Remove the password from the response
        newUser.password = undefined;

        // Create a JWT token
        const token = jwt.sign(
            {
                userId: newUser._id,
                role: newUser.role,
            },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
        );

        return res.status(201).json({
            success: true, data: {
                token,
                user: newUser
            }
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
}
