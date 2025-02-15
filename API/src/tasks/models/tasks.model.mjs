import mongoose from 'mongoose';

const {Schema, model} = mongoose;

const taskSchema = new Schema({
    title: {
        type: String,
        required: true,
        trim: true,
    },
    description: {
        type: String,
        required: true,
        trim: true,
    },
    status: {
        type: String,
        enum: ['pending', 'progress', 'done'],
        default: 'pending',
    },
    users: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
        }
    ]
}, {
    timestamps: true, // Automatically creates `createdAt` and `updatedAt` fields
});

export const Task = model('Task', taskSchema);