// pages/api/admin/events/[id].js
import dbConnect from '../../../../lib/dbConnect';
import Event from '../../../../models/Event';
import { authenticate, authorizeRole } from '../../../../middleware/auth';
import RoomBooking from '@/models/RoomBooking';
import moment from 'moment';
import EventRegistration from '@/models/EventRegistration';
import Feedback from '@/models/Feedback';
import User from '@/models/User';
import { sendEmail } from '@/lib/email';

async function handler(req, res) {
    const {
        query: { id },
        method,
    } = req;

    await dbConnect();

    switch (method) {
        case 'GET':
            try {
                const event = await Event.findOne({ _id: id }).populate('organizer');
                if (!event) {
                    return res.status(404).json({ success: false, error: 'Event not found' });
                }

                const roomData = await RoomBooking.findOne({
                    event: event._id,
                }).populate('room');

                const registerations = await EventRegistration.find({ event: event._id }).populate('student');

                const attendees = registerations.map((registeration) => ({
                    _id: registeration.student._id,
                    name: registeration.student.name,
                    email: registeration.student.email,
                    studentId: registeration.student.studentId,
                    department: registeration.student.department,
                }));

                const feedbacks = await Feedback.find({ event: event._id }).populate('student');

                const averageRating = feedbacks.reduce((acc, feedback) => acc + feedback.rating, 0) / feedbacks.length;

                const attendeesCount = attendees.length || 0;

                const eventData = {
                    _id: event._id,
                    title: event.title,
                    description: event.description,
                    startDateTime: moment(event.startDateTime).format('YYYY-MM-DD HH:mm:ss'),
                    endDateTime: moment(event.endDateTime).format('YYYY-MM-DD HH:mm:ss'),
                    category: event.category,
                    maxAttendees: event.maxAttendees,
                    status: event.status,
                    averageRating: averageRating,
                    feedbacks: feedbacks.map((feedback) => ({
                        _id: feedback._id,
                        rating: feedback.rating,
                        comment: feedback.comment,
                        createdAt: moment(feedback.createdAt).format('YYYY-MM-DD HH:mm:ss'),
                        student: {
                            _id: feedback.student._id,
                            name: feedback.student.name
                        }
                    })),
                    organizer: {
                        _id: event.organizer._id,
                        name: event.organizer.name,
                        email: event.organizer.email,
                    },
                    room: {
                        _id: roomData.room._id,
                        name: roomData.room.name,
                        capacity: roomData.room.capacity,
                        address: roomData.room.address,
                    },
                    attendeesCount: attendeesCount,
                    attendees,
                }
                return res.status(200).json({ success: true, data: eventData });
            } catch (error) {
                return res.status(400).json({ success: false, error: error.message });
            }
        case 'PUT':
            try {
                const { status } = req.body;
                // Validate the status to be either "approved" or "rejected"
                if (!status || !['approved', 'rejected'].includes(status)) {
                    return res.status(400).json({
                        success: false,
                        error: 'Invalid or missing status. Allowed values are "approved" or "rejected".'
                    });
                }

                // Update the event's status accordingly
                const updatedEvent = await Event.findByIdAndUpdate(
                    id,
                    { status },
                    { new: true, runValidators: true }
                );

                if (!updatedEvent) {
                    return res.status(404).json({ success: false, error: 'Event not found' });
                }

                // update room booking status
                await RoomBooking.findOneAndUpdate(
                    { event: id },
                    { status: status === 'approved' ? 'confirmed' : 'cancelled' },
                );

                // Fetch organizer details to send email notification.
                const organizer = await User.findById(updatedEvent.organizer).select('email name');
                if (organizer && organizer.email) {
                    const subject = `Your event "${updatedEvent.title}" has been ${status}`;
                    const message = `Hello ${organizer.name},

Your event "${updatedEvent.title}" has been ${status} by the admin.
Please log in to your dashboard for further details.

Best regards,
Your Events Team`;

                    try {
                        await sendEmail({
                            to: organizer.email,
                            subject,
                            text: message,
                            html: `<p>${message.replace(/\n/g, '<br>')}</p>`
                        });
                        console.log(`Notification sent to organizer ${organizer.email} for event ${updatedEvent._id}`);
                    } catch (emailError) {
                        console.error(`Failed to send email to organizer ${organizer.email}:`, emailError);
                    }
                }

                return res.status(200).json({ success: true, data: updatedEvent });
            } catch (error) {
                return res.status(400).json({ success: false, error: error.message });
            }
        default:
            res.setHeader('Allow', ['GET', 'PUT']);
            return res.status(405).json({ success: false, error: `Method ${method} Not Allowed` });
    }
}

export default authenticate(authorizeRole('admin')(handler));
