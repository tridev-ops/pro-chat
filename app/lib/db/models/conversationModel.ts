import mongoose from 'mongoose';

type ConversationRecord = {
    participants: mongoose.Types.ObjectId[];
    messages: mongoose.Types.ObjectId[];
};

const ConversationSchema = new mongoose.Schema<ConversationRecord>({
    participants: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
    }],
    messages: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Message',
    }],
}, { timestamps: true });

const Conversation = mongoose.models.Conversation
    ? mongoose.model<ConversationRecord>('Conversation')
    : mongoose.model<ConversationRecord>('Conversation', ConversationSchema);

export default Conversation;