// pages/api/organizer/events/index.js
import dbConnect from '../../../../lib/dbConnect';
import Event from '../../../../models/Event';
import { authenticate, authorizeRole } from '../../../../middleware/auth';
import Room from '@/models/Room';
import RoomBooking from '@/models/RoomBooking';
import { isValidObjectId } from 'mongoose';
import moment from 'moment';
import User from '@/models/User';
import { sendEmail } from '@/lib/email';

async function handler(req, res) {
    const { method, query } = req;
    await dbConnect();

    switch (method) {
        case 'GET':
            try {
                const params = { organizer: req.user.userId };
                if (['pending', 'approved', 'rejected'].includes(query.status)) {
                    params.status = query.status;
                }
                // Only return events created by the authenticated organizer
                const events = await Event.find(params);
                return res.status(200).json({ success: true, data: events });
            } catch (error) {
                return res.status(400).json({ success: false, error: error.message });
            }
        case 'POST':
            try {
                const { title, description, startDateTime, endDateTime, category, maxAttendees, roomId } = req.body;

                if (typeof roomId !== 'string' || !isValidObjectId(roomId)) {
                    return res.status(400).json({ success: false, error: 'Invalid room ID' });
                }

                // Check required fields
                if (!title || !description || !startDateTime || !endDateTime || !category || !maxAttendees || !roomId) {
                    return res.status(400).json({ success: false, error: 'Please provide all required fields.' });
                }

                // Parse dates using moment. Expecting format "YYYY-MM-DD HH:mm:ss"
                const requestedStart = moment(startDateTime, "YYYY-MM-DD HH:mm:ss", true);
                const requestedEnd = moment(endDateTime, "YYYY-MM-DD HH:mm:ss", true);

                // Validate dates
                if (!requestedStart.isValid() || !requestedEnd.isValid()) {
                    return res.status(400).json({ success: false, error: 'Invalid date format provided.' });
                }

                // Ensure the end date is after the start date
                if (!requestedEnd.isAfter(requestedStart)) {
                    return res.status(400).json({ success: false, error: 'End date and time must be after start date and time.' });
                }

                // Verify room exists
                const room = await Room.findById(roomId);
                if (!room) {
                    return res.status(404).json({ success: false, error: 'Room not found' });
                }

                // Check room capacity
                if (room.capacity < maxAttendees) {
                    return res.status(400).json({ success: false, error: 'Room capacity is not enough for the event.' });
                }

                // Check for overlapping bookings.
                // Overlap exists if an existing booking's start is before the requested end,
                // and its end is after the requested start.
                const overlappingBooking = await RoomBooking.findOne({
                    room: roomId,
                    startDateTime: { $lt: requestedEnd.toDate() },
                    endDateTime: { $gt: requestedStart.toDate() },
                    status: { $ne: 'cancelled' }
                });

                if (overlappingBooking) {
                    return res.status(400).json({ success: false, error: 'Room is not available for the event time slot.' });
                }

                // Create the event, automatically assigning the organizer from the token.
                const eventData = {
                    title,
                    description,
                    startDateTime: requestedStart.toDate(),
                    endDateTime: requestedEnd.toDate(),
                    category,
                    maxAttendees,
                    organizer: req.user.userId,
                    status: 'pending'
                };

                const event = await Event.create(eventData);

                // Create a corresponding room booking record.
                const bookingData = {
                    room: roomId,
                    event: event._id,
                    organizer: req.user.userId,
                    startDateTime: requestedStart.toDate(),
                    endDateTime: requestedEnd.toDate(),
                    status: 'pending'
                };

                const roomBooking = await RoomBooking.create(bookingData);

                // send notification to admins about new event, so they can approve/reject it

                const adminUsers = await User.find({ role: 'admin' }).select('email name');
                if (adminUsers.length > 0) {
                    for (const admin of adminUsers) {
                        const subject = `New Event Pending Review: ${event.title}`;
                        const message = `Hello ${admin.name},

A new event titled "${event.title}" has been created by an organizer and is pending your review.
Please visit the admin panel to review and update the event status.

Best regards,
Your Events Team`;

                        try {
                            await sendEmail({
                                to: admin.email,
                                subject,
                                text: message,
                                html: `<p>${message.replace(/\n/g, '<br>')}</p>`
                            });
                            console.log(`Notification sent to admin ${admin.email} for event ${event._id}`);
                        } catch (emailError) {
                            console.error(`Failed to send notification email to admin ${admin.email} for event ${event._id}:`, emailError);
                        }
                    }
                } else {
                    console.warn('No admin users found for notification.');
                }

                return res.status(201).json({ success: true, data: { event, roomBooking } });
            } catch (error) {
                return res.status(400).json({ success: false, error: error.message });
            }
        default:
            res.setHeader('Allow', ['GET', 'POST']);
            return res.status(405).end(`Method ${method} Not Allowed`);
    }
}

export default authenticate(authorizeRole('organizer')(handler));
