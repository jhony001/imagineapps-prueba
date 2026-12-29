import mongoose from 'mongoose';
import bcryptjs from 'bcryptjs';

const userSchema = new mongoose.Schema({
    email: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    password: {
        type: String,
        required: true,
        select: false
    }
});

userSchema.pre('save', async function () {
    if (!this.isModified('password')) return;
    this.password = await bcryptjs.hash(this.password, 10);
});

userSchema.methods.isValidPassword = function (password) {
    return bcryptjs.compare(password, this.password);
};

userSchema.set('toJSON', {
    transform(_doc, result) {
        delete result.password;
        return result;
    },
});

export const User = mongoose.model('User', userSchema);
