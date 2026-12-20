export type UserSummary = {
  _id: string;
  name: string;
  email: string;
  emoji: string;
};

export type ConversationSummary = {
  _id: string;
  participants: UserSummary[];
};

export type SerializableMessage = {
  _id: string;
  sender: string;
  message: string;
  createdAt: string;
};
