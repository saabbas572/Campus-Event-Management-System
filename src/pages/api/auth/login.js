// pages/api/auth/login.js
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

        const { email, password } = req.body;

        const user = await User.findOne({ email });
        if (!user) {
            return res
                .status(401)
                .json({ success: false, message: 'Invalid email or password' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res
                .status(401)
                .json({ success: false, message: 'Invalid email or password' });
        }

        const token = jwt.sign(
            {
                userId: user._id,
                role: user.role,
            },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
        );

        const userData = {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role
        };

        if (user.role === 'student') {
            userData.studentId = user.studentId;
            userData.department = user.department;
        }

        return res.status(200).json({
            success: true,
            data: {
                token,
                user: userData
            },
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
}
