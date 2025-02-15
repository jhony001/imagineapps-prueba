import mongoose from 'mongoose';

export const CreateDBConnection = async (db_connectionstring) => {
    try {
        const connection = await mongoose.connect(db_connectionstring);
        console.log('MongoDB connection successful:', connection.connection.host);
    } catch (error) {
        console.error('MongoDB connection error:', error.message);
        process.exit(1);
    }
}