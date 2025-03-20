// pages/api/student/events/index.js
import dbConnect from '../../../../lib/dbConnect';
import Event from '../../../../models/Event';
import EventRegistration from '../../../../models/EventRegistration';
import { authenticate, authorizeRole } from '../../../../middleware/auth';
import moment from 'moment';
import mongoose from 'mongoose';

async function handler(req, res) {
    if (req.method !== 'GET') {
        res.setHeader('Allow', ['GET']);
        return res
            .status(405)
            .json({ success: false, error: `Method ${req.method} Not Allowed` });
    }

    await dbConnect();

    // Query parameters:
    //   events=my (to fetch only "my" events)
    //   start & end (optional date range filtering for all events)
    const { events, start, end } = req.query;
    let dateFilter = {};

    if (!start && !end) {
        // If no start/end provided, filter events for the current month.
        const startDate = moment().startOf('month').toDate();
        const endDate = moment().endOf('month').toDate();
        dateFilter.startDateTime = { $gte: startDate, $lte: endDate };
    } else if (start && end) {
        // Validate provided start and end dates.
        const startDate = new Date(start);
        const endDate = new Date(end);
        if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
            return res
                .status(400)
                .json({ success: false, error: 'Invalid date format provided.' });
        }
        dateFilter.startDateTime = { $gte: startDate, $lte: endDate };
    }

    try {
        let availableEvents = [];
        if (events === 'my') {
            // Find registrations for the current student and populate event details.
            const eventsData = await EventRegistration.aggregate([
                // Filter registrations by student
                {
                    $match: {
                        student: new mongoose.Types.ObjectId(req.user.userId),
                    }
                },
                // Join with the events collection
                {
                    $lookup: {
                        from: "events",
                        localField: "event",
                        foreignField: "_id",
                        as: "event"
                    }
                },
                // Flatten the event array (each registration should reference exactly one event)
                { $unwind: "$event" },
                // Filter events based on the date range
                {
                    $match: {
                        "event.startDateTime": {  ...dateFilter.startDateTime }
                    }
                }
            ]);

            availableEvents = eventsData.map(registration => ({
                _id: registration.event._id,
                title: registration.event.title,
                description: registration.event.description,
                startDateTime: moment(registration.event.startDateTime).format('YYYY-MM-DD HH:mm:ss'),
                endDateTime: moment(registration.event.endDateTime).format('YYYY-MM-DD HH:mm:ss'),
                category: registration.event.category
            }));
        } else {
            // Get all approved events that satisfy the date filter.
            const eventsData = await Event.find({
                status: 'approved',
                ...dateFilter,
                startDateTime: { $gte: new Date() } // Filter out events that have already started or ended
            });

            availableEvents = eventsData.map(event => ({
                _id: event._id,
                title: event.title,
                description: event.description,
                startDateTime: moment(event.startDateTime).format('YYYY-MM-DD HH:mm:ss'),
                endDateTime: moment(event.endDateTime).format('YYYY-MM-DD HH:mm:ss'),
                category: event.category
            }));
        }

        return res.status(200).json({ success: true, data: availableEvents });
    } catch (error) {
        return res.status(400).json({ success: false, error: error.message });
    }
}

export default authenticate(authorizeRole('student')(handler));
