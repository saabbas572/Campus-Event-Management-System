// pages/api/student/events/join.js
import dbConnect from '../../../../lib/dbConnect';
import Event from '../../../../models/Event';
import EventRegistration from '../../../../models/EventRegistration';
import { authenticate, authorizeRole } from '../../../../middleware/auth';
import { isValidObjectId } from 'mongoose';
import Room from '../../../../models/Room';
import User from '../../../../models/User';
import RoomBooking from '../../../../models/RoomBooking';
import moment from 'moment';
import Feedback from '@/models/Feedback';
import { sendEmail } from '@/lib/email';

async function handler(req, res) {
    const { method, query } = req;
    const { id: eventId } = query;
    await dbConnect();

    if (method === 'GET') {
        try {
            const event = await Event.findById(eventId).populate('organizer');

            if (!event || event.status !== 'approved') {
                return res.status(404).json({ success: false, error: 'Event not found' });
            }

            const roomData = await RoomBooking.findOne({
                event: event._id,
            }).populate('room');

            const attendeesCount = await EventRegistration.countDocuments({ event: event._id }) || 0;

            const registeration = await EventRegistration.findOne({ event: event._id, student: req.user.userId });

            const isRegistered = registeration !== null;

            const feedbacks = await Feedback.find({ event: event._id }).populate('student');

            const averageRating = feedbacks.reduce((acc, feedback) => acc + feedback.rating, 0) / feedbacks.length;

            const eventData = {
                _id: event._id,
                title: event.title,
                description: event.description,
                startDateTime: moment(event.startDateTime).format('YYYY-MM-DD HH:mm:ss'),
                endDateTime: moment(event.endDateTime).format('YYYY-MM-DD HH:mm:ss'),
                category: event.category,
                maxAttendees: event.maxAttendees,
                attendees: attendeesCount,
                spaceLeft: event.maxAttendees - attendeesCount,
                isRegistered,
                averageRating,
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
                registeredAt: isRegistered ? moment(registeration.registeredAt).format('YYYY-MM-DD HH:mm:ss') : null,
                organizer: {
                    name: event.organizer.name,
                    email: event.organizer.email
                },
                room: {
                    name: roomData.room.name,
                    address: roomData.room.address
                }
            };

            return res.status(200).json({ success: true, data: eventData });
        } catch (error) {
            return res.status(400).json({ success: false, error: error.message });
        }
    }
    else if (method === 'PUT') {
        if (!eventId || !isValidObjectId(eventId)) {
            return res.status(400).json({ success: false, error: 'Invalid event ID' });
        }

        try {
            // Verify the event exists and is approved
            const event = await Event.findById(eventId);
            if (!event) {
                return res.status(404).json({ success: false, error: 'Event not found' });
            }
            if (event.status !== 'approved') {
                return res.status(400).json({ success: false, error: 'Cannot join an event that is not approved' });
            }

            // Check if the event is in the past (i.e. event.endDateTime is before now)
            if (event.endDateTime < Date.now()) {
                return res.status(400).json({ success: false, error: 'Event has already ended' });
            }

            // Check if the student has already registered
            const existingRegistration = await EventRegistration.findOne({ event: eventId, student: req.user.userId });
            if (existingRegistration) {
                return res.status(400).json({ success: false, error: 'Already registered for this event' });
            }

            // Check if event capacity is full

            const attendeesCount = await EventRegistration.countDocuments({ event: event._id }) || 0;

            if (attendeesCount >= event.maxAttendees) {
                return res.status(400).json({ success: false, error: 'Event capacity is full' });
            }

            // Create the registration
            const registration = await EventRegistration.create({
                event: eventId,
                student: req.user.userId
            });

            // Send email notification to the student.
            const subject = `Registration Confirmed for "${event.title}"`;
            const message = `Hello,

Your registration for the event "${event.title}" has been confirmed.
Event Details:
Title: ${event.title}
Description: ${event.description}
Start: ${event.startDateTime}
End: ${event.endDateTime}

Thank you for registering.

Best regards,
Your Events Team`;

            const user = await User.findById(req.user.userId);
            if (!user) {
                return res.status(404).json({ success: false, error: 'User not found' });
            }

            try {
                await sendEmail({
                    to: user.email,
                    subject,
                    text: message,
                    html: `<p>${message.replace(/\n/g, '<br>')}</p>`
                });
                console.log(`Registration confirmation email sent to ${user.email} for event ${event._id}`);
            } catch (emailError) {
                console.error(`Failed to send registration email to ${user.email} for event ${event._id}:`, emailError);
            }

            return res.status(201).json({ success: true, data: registration });
        } catch (error) {
            return res.status(400).json({ success: false, error: error.message });
        }
    } else if (method === 'DELETE') {
        if (!eventId || !isValidObjectId(eventId)) {
            return res.status(400).json({ success: false, error: 'Invalid event ID' });
        }

        try {
            // Verify the event exists and is approved
            const event = await Event.findById(eventId);
            if (!event) {
                return res.status(404).json({ success: false, error: 'Event not found' });
            }
            if (event.status !== 'approved') {
                return res.status(400).json({ success: false, error: 'Cannot join an event that is not approved' });
            }

            const registration = await EventRegistration.findOneAndDelete({ event: eventId, student: req.user.userId });
            if (!registration) {
                return res.status(404).json({ success: false, error: 'Registration not found' });
            }

            // Send email notification for cancellation.
            const subject = `Registration Cancelled for "${event ? event.title : 'the event'}"`;
            const message = `Hello,

Your registration for the event "${event ? event.title : ''}" has been successfully cancelled.
If this was a mistake, please register again.

Best regards,
Your Events Team`;

            const user = await User.findById(req.user.userId);
            if (!user) {
                return res.status(404).json({ success: false, error: 'User not found' });
            }
            try {
                await sendEmail({
                    to: user.email,
                    subject,
                    text: message,
                    html: `<p>${message.replace(/\n/g, '<br>')}</p>`
                });
                console.log(`Cancellation email sent to ${user.email} for event ${eventId}`);
            } catch (emailError) {
                console.error(`Failed to send cancellation email to ${user.email} for event ${eventId}:`, emailError);
            }

            return res.status(200).json({ success: true, data: {} });
        } catch (error) {
            return res.status(400).json({ success: false, error: error.message });
        }
    } else {
        res.setHeader('Allow', ['PUT', 'DELETE', 'GET']);
        return res.status(405).json({ success: false, error: `Method ${method} Not Allowed` });
    }
}

export default authenticate(authorizeRole('student')(handler));
