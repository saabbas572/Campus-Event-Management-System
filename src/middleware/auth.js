// middleware/auth.js
import jwt from 'jsonwebtoken';

export function authenticate(handler) {
    return async (req, res) => {
        const { authorization } = req.headers;
        if (!authorization) {
            return res.status(401).json({ success: false, message: 'No token provided' });
        }

        try {
            const token = authorization.split(' ')[1]; // 'Bearer <token>'
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            req.user = decoded; // attach user data to the request
            return handler(req, res);
        } catch (error) {
            return res.status(401).json({ success: false, message: 'Invalid token' });
        }
    };
}

export function authorizeRole(requiredRole) {
    return (handler) => {
        return async (req, res) => {
            if (req.user.role !== requiredRole) {
                return res.status(403).json({ success: false, message: 'Forbidden' });
            }
            return handler(req, res);
        };
    };
}