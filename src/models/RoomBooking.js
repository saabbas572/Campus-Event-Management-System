// models/RoomBooking.js
import mongoose from 'mongoose';

const RoomBookingSchema = new mongoose.Schema(
    {
        // Reference to the room being booked
        room: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Room',
            required: [true, 'A room must be booked.'],
        },
        // Reference to the event associated with the booking
        event: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Event',
            required: [true, 'Booking must be associated with an event.'],
        },
        // Reference to the organizer who booked the room
        organizer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'Booking must be associated with an organizer.'],
        },
        // Booking time slot: start and end date-time
        startDateTime: {
            type: Date,
            required: [true, 'Start date and time required.'],
        },
        endDateTime: {
            type: Date,
            required: [true, 'End date and time required.'],
            validate: {
                validator: function (value) {
                    return value > this.startDateTime;
                },
                message: 'End date and time must be after start date and time.',
            },
        },
        // Status of the booking process
        status: {
            type: String,
            enum: ['pending', 'confirmed', 'cancelled'],
            default: 'pending',
        },
    },
    { timestamps: true }
);

// Add index for better performance on room booking queries
RoomBookingSchema.index({ room: 1, startDateTime: 1, endDateTime: 1, status: 1 });

export default mongoose.models.RoomBooking || mongoose.model('RoomBooking', RoomBookingSchema);
