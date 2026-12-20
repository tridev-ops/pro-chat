import mongoose from 'mongoose';

type MessageRecord = {
    sender: string;
    receiver: string;
    message: string;
};

const MessageSchema = new mongoose.Schema<MessageRecord>({
    sender: {
        type: String,
        required: true,
    },
    receiver: {
        type: String,
        required: true,
    },
    message: {
        type: String,
        required: true,
    }
}, {
    timestamps: true // This automatically adds createdAt and updatedAt fields
}
);

const Message = mongoose.models.Message
    ? mongoose.model<MessageRecord>('Message')
    : mongoose.model<MessageRecord>('Message', MessageSchema);

export default Message;