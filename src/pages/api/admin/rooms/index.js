// pages/api/rooms/index.js
import dbConnect from '../../../../lib/dbConnect';
import Room from '../../../../models/Room';
import { authenticate, authorizeRole } from '../../../../middleware/auth';
import RoomBooking from '@/models/RoomBooking';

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
                const activeBooking = await RoomBooking.findOne({
                    room: id,
                    status: { $in: ['pending', 'confirmed'] },
                    endDateTime: { $gt: new Date() },
                });

                if (activeBooking) {
                    return res.status(400).json({
                        success: false,
                        error: 'Room cannot be deleted because it has active bookings.',
                    });
                }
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