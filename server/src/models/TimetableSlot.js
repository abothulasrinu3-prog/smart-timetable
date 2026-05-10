import mongoose from 'mongoose';

const reminderLogSchema = new mongoose.Schema(
  {
    reminderKey: { type: String, required: true },
    status: {
      type: String,
      enum: ['sent', 'failed'],
      required: true
    },
    message: String,
    sentAt: Date
  },
  { _id: false }
);

const timetableSlotSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, index: true },
    userEmail: { type: String, required: true, lowercase: true, trim: true, index: true },
    title: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    time: { type: String, required: true },
    endTime: { type: String, required: true },
    timezone: { type: String, required: true, default: 'Asia/Kolkata' },
    daysOfWeek: [{ type: Number, min: 0, max: 6 }],
    workingProblem: { type: String, default: '' },
    supportMessage: { type: String, default: '' },
    note: { type: String, default: '' },
    reminderEnabled: { type: Boolean, default: true },
    active: { type: Boolean, default: true },
    lastReminderSentKey: { type: String, default: null },
    logs: [reminderLogSchema]
  },
  { timestamps: true }
);

export const TimetableSlot = mongoose.model('TimetableSlot', timetableSlotSchema);
