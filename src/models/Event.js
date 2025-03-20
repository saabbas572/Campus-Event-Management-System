// models/Event.js
import mongoose from 'mongoose';

const EventSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, 'Please provide a title for the event.'],
        },
        description: {
            type: String,
            required: [true, 'Please provide a description for the event.'],
        },
        startDateTime: {
            type: Date,
            required: [true, 'Please provide the start date and time for the event.'],
        },
        endDateTime: {
            type: Date,
            required: [true, 'Please provide the end date and time for the event.'],
            validate: {
                validator: function (value) {
                    if (!this.startDateTime) return true;
                    return value > this.startDateTime;
                },
                message: 'End date and time must be after start date and time.',
            },
        },
        category: {
            type: String,
            required: [true, 'Please specify the event category.'],
        },
        maxAttendees: {
            type: Number,
            required: [true, 'Please specify the maximum number of attendees for the event.'],
        },
        status: {
            type: String,
            enum: ['pending', 'approved', 'rejected'],
            default: 'pending',
        },
        // Reference to the event organizer (User)
        organizer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'Event must belong to an event organizer.'],
        }
    },
    { timestamps: true }
);

// Add index for better performance on event queries
EventSchema.index({ startDateTime: 1, endDateTime: 1, status: 1 });

// Validate start and end date-time
EventSchema.pre('save', function (next) {
    if (this.endDateTime <= this.startDateTime) {
        return next(new Error('End date and time must be after start date and time.'));
    }
    next();
});

export default mongoose.models.Event || mongoose.model('Event', EventSchema);
