// models/EventRegistration.js
import mongoose from 'mongoose';

const EventRegistrationSchema = new mongoose.Schema({
  event: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Event',
    required: [true, 'Event is required.']
  },
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Student is required.']
  },
  registeredAt: {
    type: Date,
    default: Date.now
  }
});

export default mongoose.models.EventRegistration || mongoose.model('EventRegistration', EventRegistrationSchema);
