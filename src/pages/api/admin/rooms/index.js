// pages/api/rooms/index.js
import dbConnect from '../../../../lib/dbConnect';
import Room from '../../../../models/Room';
import { authenticate, authorizeRole } from '../../../../middleware/auth';

async function handler(req, res) {
    const { method, body } = req;

    await dbConnect();

    switch (method) {
        case 'GET':
            try {
                const rooms = await Room.find({});
                res.status(200).json({ success: true, data: rooms });
            } catch (error) {
                res.status(400).json({ success: false, error: error.message });
            }
            break;
        case 'POST':
            try {
                const room = await Room.create(body);
                res.status(201).json({ success: true, data: room });
            } catch (error) {
                res.status(400).json({ success: false, error: error.message });
            }
            break;
        default:
            res.setHeader('Allow', ['GET', 'POST']);
            res.status(405).end(`Method ${method} Not Allowed`);
    }
}

export default authenticate(authorizeRole('admin')(handler));