import { randomUUID } from 'node:crypto';
import { TimetableSlot } from '../models/TimetableSlot.js';
import { isMongoConnected } from '../db.js';

const memorySlots = [];

function normalizeSlot(slot) {
  if (typeof slot.toObject === 'function') return slot.toObject();
  return slot;
}

function sortSlots(slots) {
  return [...slots].sort((a, b) => {
    const byTime = String(a.time).localeCompare(String(b.time));
    if (byTime !== 0) return byTime;
    return String(a.createdAt || '').localeCompare(String(b.createdAt || ''));
  });
}

export async function listSlots(userEmail, filters = {}) {
  if (isMongoConnected()) {
    const slots = await TimetableSlot.find({ userEmail, ...filters }).sort({ time: 1, createdAt: 1 });
    return slots.map(normalizeSlot);
  }

  return sortSlots(
    memorySlots.filter((slot) => {
      return slot.userEmail === userEmail && Object.entries(filters).every(([key, value]) => slot[key] === value);
    })
  );
}

export async function createSlots(user, payload) {
  const slots = payload.map((slot) => ({
    userId: user.userId,
    userEmail: user.userEmail,
    title: slot.title,
    category: slot.category,
    time: slot.time,
    endTime: slot.endTime,
    timezone: slot.timezone,
    daysOfWeek: slot.daysOfWeek,
    workingProblem: slot.workingProblem || '',
    supportMessage: slot.supportMessage || '',
    note: slot.note || '',
    reminderEnabled: slot.reminderEnabled ?? true,
    active: slot.active ?? true,
    lastReminderSentKey: null,
    logs: []
  }));

  if (isMongoConnected()) {
    const created = await TimetableSlot.insertMany(slots);
    return created.map(normalizeSlot);
  }

  const now = new Date().toISOString();
  const created = slots.map((slot) => ({
    ...slot,
    _id: randomUUID(),
    createdAt: now,
    updatedAt: now
  }));
  memorySlots.push(...created);
  return created;
}

export async function updateSlot(userEmail, id, updates) {
  if (isMongoConnected()) {
    const slot = await TimetableSlot.findOneAndUpdate({ _id: id, userEmail }, updates, {
      new: true,
      runValidators: true
    });
    return slot ? normalizeSlot(slot) : null;
  }

  const slot = memorySlots.find((item) => item._id === id && item.userEmail === userEmail);
  if (!slot) return null;
  Object.assign(slot, updates, { updatedAt: new Date().toISOString() });
  return slot;
}

export async function deleteSlot(userEmail, id) {
  if (isMongoConnected()) {
    return TimetableSlot.findOneAndDelete({ _id: id, userEmail });
  }

  const index = memorySlots.findIndex((slot) => slot._id === id && slot.userEmail === userEmail);
  if (index === -1) return null;
  return memorySlots.splice(index, 1)[0];
}

export async function listReminderCandidates() {
  if (isMongoConnected()) {
    return TimetableSlot.find({ active: true, reminderEnabled: true });
  }

  return memorySlots.filter((slot) => slot.active && slot.reminderEnabled);
}

export async function saveReminderResult(slot, reminderKey, status, message = '') {
  if (status === 'sent') {
    slot.lastReminderSentKey = reminderKey;
  }
  slot.logs.push({
    reminderKey,
    status,
    message,
    sentAt: new Date()
  });

  if (typeof slot.save === 'function') {
    await slot.save();
  }
}

export async function saveSlotLog(userEmail, id, reminderKey, status, message = '') {
  const log = {
    reminderKey,
    status,
    message,
    sentAt: new Date()
  };

  if (isMongoConnected()) {
    await TimetableSlot.findOneAndUpdate(
      { _id: id, userEmail },
      { $push: { logs: log } },
      { runValidators: true }
    );
    return;
  }

  const slot = memorySlots.find((item) => item._id === id && item.userEmail === userEmail);
  if (!slot) return;
  slot.logs.push(log);
  slot.updatedAt = new Date().toISOString();
}
