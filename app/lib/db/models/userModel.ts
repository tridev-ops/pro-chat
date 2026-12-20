import mongoose from 'mongoose';

type UserRecord = {
    name: string;
    email: string;
    password: string;
    emoji: string;
};

const UserSchema = new mongoose.Schema<UserRecord>({
    name: {
        type: String,
        required: true,
    },
    email: {
        type: String,
        required: true,
        unique: true,
    },
    password: {
        type: String,
        required: true,
    },
    emoji: {
        type: String,
        default: "😀",
    },
});

const User = mongoose.models.User
    ? mongoose.model<UserRecord>('User')
    : mongoose.model<UserRecord>('User', UserSchema);

export default User;