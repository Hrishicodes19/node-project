import mongoose, { Document, Schema } from 'mongoose';

export interface IPlaylist extends Document {
  name: string;
  itemUrls: string[];
  createdAt: Date;
  updatedAt: Date;
}

const PlaylistSchema = new Schema<IPlaylist>({
  name: {
    type: String,
    required: true,
    trim: true,
    index: true // For efficient search
  },
  itemUrls: {
    type: [String],
    default: [],
    validate: {
      validator: (urls: string[]) => urls.length <= 10,
      message: 'Playlist cannot have more than 10 items'
    }
  }
}, {
  timestamps: true
});

// Case-insensitive search index
PlaylistSchema.index({ name: 'text' });

export default mongoose.model<IPlaylist>('Playlist', PlaylistSchema);

