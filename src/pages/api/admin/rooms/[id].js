// pages/api/rooms/[id].js
import dbConnect from '../../../../lib/dbConnect';
import Room from '../../../../models/Room';
import { authenticate, authorizeRole } from '../../../../middleware/auth';

async function handler(req, res) {
    const {
        query: { id },
        method,
    } = req;

    await dbConnect();

    switch (method) {
        case 'GET':
            try {
                const room = await Room.findById(id);
                if (!room) {
                    return res.status(404).json({ success: false, error: 'Room not found' });
                }
                res.status(200).json({ success: true, data: room });
            } catch (error) {
                res.status(400).json({ success: false, error: error.message });
            }
            break;
        case 'PUT':
            try {
                const room = await Room.findByIdAndUpdate(id, req.body, {
                    new: true,
                    runValidators: true,
                });
                if (!room) {
                    return res.status(404).json({ success: false, error: 'Room not found' });
                }
                res.status(200).json({ success: true, data: room });
            } catch (error) {
                res.status(400).json({ success: false, error: error.message });
            }
            break;
        case 'DELETE':
            try {
                const room = await Room.findByIdAndDelete(id);
                if (!room) {
                    return res.status(404).json({ success: false, error: 'Room not found' });
                }
                res.status(200).json({ success: true, data: {} });
            } catch (error) {
                res.status(400).json({ success: false, error: error.message });
            }
            break;
        default:
            res.setHeader('Allow', ['GET', 'PUT', 'DELETE']);
            res.status(405).end(`Method ${method} Not Allowed`);
    }
}

export default authenticate(authorizeRole('admin')(handler));