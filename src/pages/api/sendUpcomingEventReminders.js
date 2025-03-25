// pages/api/sendUpcomingEventReminders.js
import { sendEmail } from '@/lib/email';
import dbConnect from '../../lib/dbConnect';
import Event from '../../models/Event';
import EventRegistration from '../../models/EventRegistration';

export default async function handler(req, res) {
    try {
        // Check for a secret token (replace 'YOUR_SECRET_TOKEN' with a secure token)
        if (req.query.token !== 'secret') {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        // Connect to your MongoDB database
        await dbConnect();

        // Get current time and time 24 hours from now
        const now = new Date();
        const next24Hours = new Date(now.getTime() + 24 * 60 * 60 * 1000);

        // Find events that are starting between now and the next 24 hours
        const upcomingEvents = await Event.find({
            status: 'approved',
            startDateTime: { $gte: now, $lte: next24Hours }
        });

        for (const event of upcomingEvents) {
            const registrations = await EventRegistration.find({ event: event._id }).populate('student');

            // Send an email reminder to each registered student
            for (const registration of registrations) {
                const student = registration.student;

                const subject = `Reminder: ${event.title} starts soon!`;
                const message = `Hi ${student.name || 'there'},\n\nThis is a reminder that your event "${event.title}" is starting at ${new Date(
                    event.startDateTime
                ).toLocaleString()}.\n\nBest regards,\nCampus Event Team`;

                try {
                    await sendEmail({
                        to: student.email,
                        subject,
                        text: message,
                        html: `<p>${message.replace(/\n/g, '<br>')}</p>`
                    });
                    console.log(`Email sent to ${student.email} for event "${event.title}"`);
                } catch (emailError) {
                    console.error(`Error sending email to ${student.email} for event "${event.title}":`, emailError);
                }
            }
        }

        if (upcomingEvents.length === 0) {
            return res.status(200).json({ message: 'No upcoming events found.' });
        }

        res.status(200).json({ message: 'Reminder emails sent successfully.' });
    } catch (error) {
        console.error('Error sending reminder emails:', error);
        res.status(500).json({ error: 'Error sending reminder emails.' });
    }
}
