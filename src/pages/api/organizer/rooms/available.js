// pages/api/organizer/rooms/available.js
import dbConnect from '../../../../lib/dbConnect';
import Room from '@/models/Room';
import RoomBooking from '@/models/RoomBooking';
import { authenticate, authorizeRole } from '../../../../middleware/auth';
import moment from 'moment';

async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', ['GET']);
    return res.status(405).json({ success: false, error: `Method ${req.method} Not Allowed` });
  }

  await dbConnect();

  const { start: startDateTime, end: endDateTime } = req.query;
  
  // If start and end date time are not provided, display all rooms.
  if (!startDateTime || !endDateTime) {
    try {
      const rooms = await Room.find({});
      return res.status(200).json({ success: true, data: rooms });
    } catch (error) {
      return res.status(500).json({ success: false, error: error.message });
    }
  }

  // Parse the query parameters using Moment.js.
  const requestedStart = moment(startDateTime, "YYYY-MM-DD HH:mm:ss", true);
  const requestedEnd = moment(endDateTime, "YYYY-MM-DD HH:mm:ss", true);

  if (!requestedStart.isValid() || !requestedEnd.isValid()) {
    return res.status(400).json({ success: false, error: 'Invalid date format provided.' });
  }

  try {
    // Check for overlapping room bookings.
    // Overlap condition: booking.startDateTime is before the requested end,
    // and booking.endDateTime is after the requested start.
    const bookings = await RoomBooking.find({
      startDateTime: { $lt: requestedEnd.toDate() },
      endDateTime: { $gt: requestedStart.toDate() },
      status: { $ne: 'cancelled' }
    }).select('room');

    // Get the list of booked room IDs.
    const bookedRoomIds = bookings.map(booking => booking.room);

    // Fetch rooms that are not booked during the requested time slot.
    const availableRooms = await Room.find({ _id: { $nin: bookedRoomIds } });

    return res.status(200).json({ success: true, data: availableRooms });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
}

export default authenticate(authorizeRole('organizer')(handler));
