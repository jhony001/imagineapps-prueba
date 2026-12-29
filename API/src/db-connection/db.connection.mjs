import mongoose from 'mongoose';

export async function CreateDBConnection(connectionString) {
    return mongoose.connect(connectionString);
}
