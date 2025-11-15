import mongoose, { Document, Schema } from 'mongoose';

export interface IScreen extends Document {
  name: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ScreenSchema = new Schema<IScreen>({
  name: {
    type: String,
    required: true,
    trim: true,
    index: true // For efficient search
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Case-insensitive search index
ScreenSchema.index({ name: 'text' });

export default mongoose.model<IScreen>('Screen', ScreenSchema);

