// pages/api/organizer/events/[id].js
import dbConnect from '../../../../lib/dbConnect';
import Event from '../../../../models/Event';
import RoomBooking from '@/models/RoomBooking';
import { authenticate, authorizeRole } from '../../../../middleware/auth';
import moment from 'moment';
import EventRegistration from '@/models/EventRegistration';
import Feedback from '@/models/Feedback';
import User from '@/models/User';
import { sendEmail } from '@/lib/email';

async function handler(req, res) {
  const { method } = req;
  const { id } = req.query;
  await dbConnect();

  switch (method) {
    case 'GET':
      try {
        // Return the event only if it belongs to the authenticated organizer
        const event = await Event.findOne({ _id: id, organizer: req.user.userId }).populate('organizer');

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
        // Exclude the status field if provided by client, and force status to "pending"
        const { status, startDateTime, endDateTime, ...otherData } = req.body;
        const updateData = { ...otherData, status: 'pending' };

        if (otherData.maxAttendees || otherData.room) {
          updateData.maxAttendees = undefined; // unset maxAttendees as it's not allowed to be changed
          updateData.room = undefined; // unset room as it's not allowed to be changed
        }

        // If time fields are provided, process time update logic
        let newRequestedStart, newRequestedEnd;
        if (startDateTime || endDateTime) {
          // Fetch the current event to get existing times if not provided in update
          const currentEvent = await Event.findOne({ _id: id, organizer: req.user.userId });
          if (!currentEvent) {
            return res.status(404).json({ success: false, error: 'Event not found or not authorized' });
          }
          // Parse provided times with Moment.js using strict parsing.
          newRequestedStart = startDateTime
            ? moment(startDateTime, "YYYY-MM-DD HH:mm:ss", true)
            : moment(currentEvent.startDateTime);
          newRequestedEnd = endDateTime
            ? moment(endDateTime, "YYYY-MM-DD HH:mm:ss", true)
            : moment(currentEvent.endDateTime);

          // Validate the new times.
          if (!newRequestedStart.isValid() || !newRequestedEnd.isValid()) {
            return res.status(400).json({ success: false, error: 'Invalid date format provided.' });
          }
          if (!newRequestedEnd.isAfter(newRequestedStart)) {
            return res.status(400).json({ success: false, error: 'End date and time must be after start date and time.' });
          }
          // Add the new times to the update data (as JavaScript Date objects)
          updateData.startDateTime = newRequestedStart.toDate();
          updateData.endDateTime = newRequestedEnd.toDate();

          // Check for overlapping room bookings for the associated room.
          // First, fetch the current room booking for this event.
          const existingBooking = await RoomBooking.findOne({ event: id });
          if (!existingBooking) {
            return res.status(404).json({ success: false, error: 'Associated room booking not found.' });
          }
          // Exclude the current booking by its _id.
          const overlappingBooking = await RoomBooking.findOne({
            room: existingBooking.room,
            _id: { $ne: existingBooking._id },
            startDateTime: { $lt: newRequestedEnd.toDate() },
            endDateTime: { $gt: newRequestedStart.toDate() }
          });
          if (overlappingBooking) {
            return res.status(400).json({ success: false, error: 'Room is not available for the new time slot.' });
          }
        }

        // Update the event, ensuring it belongs to the authenticated organizer.
        const event = await Event.findOneAndUpdate(
          { _id: id, organizer: req.user.userId },
          updateData,
          { new: true, runValidators: true, context: 'query' }
        );
        if (!event) {
          return res.status(404).json({ success: false, error: 'Event not found' });
        }

        // Update the associated room booking.
        // If times have been updated, include them; otherwise, just update status.
        const bookingUpdateData = { status: 'pending' };
        if (startDateTime || endDateTime) {
          bookingUpdateData.startDateTime = newRequestedStart.toDate();
          bookingUpdateData.endDateTime = newRequestedEnd.toDate();
        }
        await RoomBooking.findOneAndUpdate({ event: id }, bookingUpdateData);

        const adminUsers = await User.find({ role: 'admin' }).select('email name');
        if (adminUsers.length > 0) {
          for (const admin of adminUsers) {
            const subject = `Event Update Pending Review: ${event.title}`;
            const message = `Hello ${admin.name},

An event titled "${event.title}" has been updated by an organizer and is now pending your review.
Please visit the admin panel to review and update the event status.

Event Details:
Title: ${event.title}
Description: ${event.description}
Start: ${event.startDateTime}
End: ${event.endDateTime}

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

        return res.status(200).json({ success: true, data: event });
      } catch (error) {
        return res.status(400).json({ success: false, error: error.message });
      }
    case 'DELETE':
      try {
        // Delete the event if it belongs to the organizer.
        const event = await Event.findOneAndDelete({ _id: id, organizer: req.user.userId });
        if (!event) {
          return res.status(404).json({ success: false, error: 'Event not found or not authorized' });
        }
        // Also delete the associated room booking.
        await RoomBooking.deleteOne({ event: id });

        const registrations = await EventRegistration.find({ event: id });

        for (const registration of registrations) {
          const user = await User.findById(registration.student);
          if (user) {
            const subject = `Event Registration Cancellation: ${event.title}`;
            const message = `Hello ${user.name},

Your registration for the event titled "${event.title}" has been cancelled.

Best regards,
Your Events Team`;

            try {
              await sendEmail({
                to: user.email,
                subject,
                text: message,
                html: `<p>${message.replace(/\n/g, '<br>')}</p>`
              });
              console.log(`Notification sent to user ${user.email} for event ${event._id}`);
            } catch (emailError) {
              console.error(`Failed to send notification email to user ${user.email} for event ${event._id}:`, emailError);
            }
          }
        }

        await EventRegistration.deleteMany({ event: id });
        return res.status(200).json({ success: true, data: {} });
      } catch (error) {
        return res.status(400).json({ success: false, error: error.message });
      }
    default:
      res.setHeader('Allow', ['GET', 'PUT', 'DELETE']);
      return res.status(405).json({ success: false, error: `Method ${method} Not Allowed` });
  }
}

export default authenticate(authorizeRole('organizer')(handler));
