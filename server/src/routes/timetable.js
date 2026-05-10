import express from 'express';
import { isMentalHealthSlot, sendFullTimetable, sendMentalHealthAutoShare } from '../services/emailService.js';
import { createSlots, deleteSlot, listSlots, saveSlotLog, updateSlot } from '../services/slotStore.js';
import { isValidTimezone } from '../services/time.js';

export const timetableRouter = express.Router();

async function autoShareMentalHealthSlots(userEmail, slots) {
  const results = [];

  for (const slot of slots.filter(isMentalHealthSlot)) {
    const reminderKey = `auto-share|${slot._id}|${Date.now()}`;

    try {
      await sendMentalHealthAutoShare(slot);
      await saveSlotLog(userEmail, slot._id, reminderKey, 'sent', 'Mental health message auto-shared after slot creation.');
      results.push({ slotId: slot._id, title: slot.title, status: 'sent' });
    } catch (error) {
      await saveSlotLog(userEmail, slot._id, reminderKey, 'failed', error.message);
      results.push({ slotId: slot._id, title: slot.title, status: 'failed', message: error.message });
    }
  }

  return results;
}

function getLoggedInUser(req) {
  const auth = req.header('authorization') || '';
  const bearerToken = auth.toLowerCase().startsWith('bearer ') ? auth.slice(7) : '';
  const demoEmail = bearerToken.startsWith('demo-token:') ? bearerToken.slice('demo-token:'.length) : '';
  const userEmail = req.header('x-user-email') || req.body.userEmail || demoEmail;
  const userId = req.header('x-user-id') || req.body.userId || userEmail;

  if (!userEmail) {
    const error = new Error('Logged-in user email is required.');
    error.status = 401;
    throw error;
  }

  return { userEmail: userEmail.toLowerCase(), userId };
}

function buildSummary(slots) {
  return {
    total: slots.length,
    active: slots.filter((slot) => slot.active).length,
    remindersEnabled: slots.filter((slot) => slot.active && slot.reminderEnabled).length,
    completed: slots.reduce((count, slot) => count + (slot.logs || []).filter((log) => log.status === 'completed').length, 0),
    sent: slots.reduce((count, slot) => count + (slot.logs || []).filter((log) => log.status === 'sent').length, 0)
  };
}

function validateSlot(body) {
  const required = ['title', 'category', 'time', 'endTime', 'timezone'];
  for (const field of required) {
    if (!body[field]) {
      return `${field} is required.`;
    }
  }

  if (!/^\d{2}:\d{2}$/.test(body.time) || !/^\d{2}:\d{2}$/.test(body.endTime)) {
    return 'time and endTime must use HH:mm format.';
  }

  if (!isValidTimezone(body.timezone)) {
    return 'timezone must be a valid IANA timezone, for example Asia/Kolkata.';
  }

  if (!Array.isArray(body.daysOfWeek) || body.daysOfWeek.length === 0) {
    return 'daysOfWeek must contain at least one day.';
  }

  if (body.daysOfWeek.some((day) => !Number.isInteger(day) || day < 0 || day > 6)) {
    return 'daysOfWeek values must be numbers from 0 to 6.';
  }

  return null;
}

timetableRouter.get('/', async (req, res, next) => {
  try {
    const { userEmail } = getLoggedInUser(req);
    const slots = await listSlots(userEmail);
    res.json({ slots, success: true, data: slots });
  } catch (error) {
    next(error);
  }
});

timetableRouter.get('/summary', async (req, res, next) => {
  try {
    const { userEmail } = getLoggedInUser(req);
    const slots = await listSlots(userEmail);
    res.json({ success: true, data: buildSummary(slots) });
  } catch (error) {
    next(error);
  }
});

timetableRouter.get('/email-status', async (req, res, next) => {
  try {
    const { userEmail } = getLoggedInUser(req);
    const missingFields = [];
    if (!process.env.SMTP_HOST) missingFields.push('SMTP_HOST');
    if (!process.env.SMTP_USER) missingFields.push('SMTP_USER');
    if (!process.env.SMTP_PASS) missingFields.push('SMTP_PASS');
    if (!process.env.EMAIL_FROM) missingFields.push('EMAIL_FROM');
    res.json({
      success: true,
      data: {
        smtpConfigured: missingFields.length === 0,
        missingFields,
        recipientEmail: userEmail
      }
    });
  } catch (error) {
    next(error);
  }
});

timetableRouter.post('/', async (req, res, next) => {
  try {
    const { userEmail, userId } = getLoggedInUser(req);
    const payload = Array.isArray(req.body) ? req.body : [req.body];
    const validationError = payload.map(validateSlot).find(Boolean);

    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    const slots = await createSlots({ userEmail, userId }, payload);
    const autoShareResults = await autoShareMentalHealthSlots(userEmail, slots);

    res.status(201).json({
      slots,
      success: true,
      data: Array.isArray(req.body) ? slots : slots[0],
      autoShareResults,
      message: autoShareResults.some((result) => result.status === 'sent')
        ? `${autoShareResults.filter((result) => result.status === 'sent').length} mental health email shared automatically.`
        : 'Timetable item created'
    });
  } catch (error) {
    next(error);
  }
});

timetableRouter.put('/:id', async (req, res, next) => {
  try {
    const { userEmail } = getLoggedInUser(req);
    const slot = await updateSlot(userEmail, req.params.id, req.body);
    if (!slot) return res.status(404).json({ success: false, message: 'Timetable item not found' });
    res.json({ success: true, message: 'Timetable item updated', data: slot, slot });
  } catch (error) {
    next(error);
  }
});

timetableRouter.patch('/:id/log', async (req, res, next) => {
  try {
    const { userEmail } = getLoggedInUser(req);
    const status = req.body.status === 'skipped' ? 'skipped' : 'completed';
    await saveSlotLog(userEmail, req.params.id, `manual|${Date.now()}`, status, req.body.note || '');
    const slots = await listSlots(userEmail);
    const slot = slots.find((item) => String(item._id) === req.params.id);
    if (!slot) return res.status(404).json({ success: false, message: 'Timetable item not found' });
    res.json({ success: true, message: `Timetable item marked ${status}`, data: slot });
  } catch (error) {
    next(error);
  }
});

timetableRouter.patch('/:id', async (req, res, next) => {
  try {
    const { userEmail } = getLoggedInUser(req);
    const updates = { ...req.body };
    delete updates.userEmail;
    delete updates.userId;
    delete updates.logs;
    delete updates.lastReminderSentKey;

    const slot = await updateSlot(userEmail, req.params.id, updates);

    if (!slot) return res.status(404).json({ message: 'Slot not found.' });
    res.json({ slot });
  } catch (error) {
    next(error);
  }
});

timetableRouter.delete('/:id', async (req, res, next) => {
  try {
    const { userEmail } = getLoggedInUser(req);
    const slot = await deleteSlot(userEmail, req.params.id);
    if (!slot) return res.status(404).json({ message: 'Slot not found.' });
    res.json({ message: 'Slot deleted.' });
  } catch (error) {
    next(error);
  }
});

timetableRouter.post('/email', async (req, res, next) => {
  try {
    const { userEmail } = getLoggedInUser(req);
    const slots = await listSlots(userEmail, { active: true });
    await sendFullTimetable(userEmail, slots);
    res.json({ message: 'Timetable email sent.' });
  } catch (error) {
    next(error);
  }
});

timetableRouter.post('/email-summary', async (req, res, next) => {
  try {
    const { userEmail } = getLoggedInUser(req);
    const slots = await listSlots(userEmail, { active: true });
    await sendFullTimetable(userEmail, slots);
    res.json({ success: true, message: `Timetable details shared to ${userEmail}` });
  } catch (error) {
    next(error);
  }
});
