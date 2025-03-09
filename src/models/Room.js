import mongoose from 'mongoose';

const RoomSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Please provide a name for the Room.'],
        },
        capacity: {
            type: Number,
            required: [true, 'Please provide a capacity for the Room.'],
        },
        address: {
            type: String,
            required: [true, 'Please provide an address for the Room.'],
        },
    },
    {
        timestamps: true,
    }
);

// This prevents model overwrite issues in development
export default mongoose.models.Room || mongoose.model('Room', RoomSchema);
