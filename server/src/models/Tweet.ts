import mongoose, { Document, Schema } from 'mongoose';

export interface ITweet extends Document {
  _id: mongoose.Types.ObjectId;
  author: mongoose.Types.ObjectId;
  content: string;
  image?: string;
  likes: mongoose.Types.ObjectId[];
  retweets: mongoose.Types.ObjectId[];
  replies: mongoose.Types.ObjectId[];
  replyTo?: mongoose.Types.ObjectId;
  retweetOf?: mongoose.Types.ObjectId;
  isRetweet: boolean;
  createdAt: Date;
}

const TweetSchema = new Schema<ITweet>({
  author: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  content: { type: String, maxlength: 280, default: '' },
  image: { type: String },
  likes: [{ type: Schema.Types.ObjectId, ref: 'User' }],
  retweets: [{ type: Schema.Types.ObjectId, ref: 'User' }],
  replies: [{ type: Schema.Types.ObjectId, ref: 'Tweet' }],
  replyTo: { type: Schema.Types.ObjectId, ref: 'Tweet' },
  retweetOf: { type: Schema.Types.ObjectId, ref: 'Tweet' },
  isRetweet: { type: Boolean, default: false },
}, { timestamps: true });

export default mongoose.model<ITweet>('Tweet', TweetSchema);
