// pages/api/student/events/feedback.js
import dbConnect from '../../../../lib/dbConnect';
import Event from '../../../../models/Event';
import Feedback from '../../../../models/Feedback';
import { authenticate, authorizeRole } from '../../../../middleware/auth';
import { isValidObjectId } from 'mongoose';

async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST']);
    return res
      .status(405)
      .json({ success: false, error: `Method ${req.method} Not Allowed` });
  }

  await dbConnect();

  const { eventId, rating, comment } = req.body;

  // Validate eventId
  if (!eventId || !isValidObjectId(eventId)) {
    return res.status(400).json({ success: false, error: 'Invalid or missing event ID.' });
  }

  // Validate rating
  if (!rating || typeof rating !== 'number' || rating < 1 || rating > 5) {
    return res.status(400).json({ success: false, error: 'Rating must be a number between 1 and 5.' });
  }

  try {
    // Retrieve the event
    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ success: false, error: 'Event not found.' });
    }

    // Check if the event is in the past (i.e. event.endDateTime is before now)
    const now = new Date();
    if (event.endDateTime > now) {
      return res.status(400).json({ success: false, error: 'Cannot leave feedback for an event that has not ended.' });
    }

    // (Optional) Check if the student already left feedback for this event
    const existingFeedback = await Feedback.findOne({ event: eventId, user: req.user.userId });
    if (existingFeedback) {
      return res.status(400).json({ success: false, error: 'Feedback has already been submitted for this event.' });
    }

    // Create the feedback record
    const feedback = await Feedback.create({
      student: req.user.userId,
      event: eventId,
      rating,
      comment,
    });

    return res.status(201).json({
      success: true, data: {
        _id: feedback._id,
        student: feedback.student,
        event: feedback.event,
        rating: feedback.rating,
        comment: feedback.comment
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: error.message });
  }
}

export default authenticate(authorizeRole('student')(handler));
