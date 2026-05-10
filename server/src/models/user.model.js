import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, trim: true, default: '' },
    email: { type: String, required: true, lowercase: true, trim: true, unique: true },
    password: { type: String, default: '' },
    age: Number,
    gender: String,
    avatar: { type: String, default: '' },
    preferences: { type: Object, default: {} },
    streak: { type: Number, default: 0 }
  },
  { timestamps: true }
);

export const User = mongoose.models.User || mongoose.model('User', userSchema);
