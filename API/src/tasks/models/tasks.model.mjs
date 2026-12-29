import mongoose from 'mongoose';

const {Schema, model} = mongoose;
import { statuses } from '../domain/task-policy.mjs';

const taskSchema = new Schema({
    title: {
        type: String,
        required: true,
        trim: true,
        maxlength: 200,
    },
    description: {
        type: String,
        required: true,
        trim: true,
        maxlength: 4000,
    },
    status: {
        type: String,
        enum: statuses,
        default: 'pending',
    },
    // Optional for legacy records; all newly created tasks set a server-derived creator.
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', immutable: true },
    users: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
        }
    ]
}, {
    timestamps: true, // Automatically creates `createdAt` and `updatedAt` fields
});

taskSchema.index({ createdBy: 1, status: 1 });
taskSchema.index({ users: 1, status: 1 });

export const Task = model('Task', taskSchema);
