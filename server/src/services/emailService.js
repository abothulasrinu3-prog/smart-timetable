import nodemailer from 'nodemailer';
import { config } from '../config.js';
import { formatTimeRange } from './time.js';

const mentalHealthCategories = new Set([
  'mindcare',
  'health',
  'meditation',
  'mood',
  'therapy',
  'affirmation',
  'breathing',
  'journal'
]);

export function isMentalHealthSlot(slot) {
  return mentalHealthCategories.has(slot.category);
}

function getSupportMessage(slot) {
  if (slot.supportMessage) return slot.supportMessage;
  if (slot.category === 'mindcare') {
    return 'Pause for a moment, breathe slowly, and give yourself permission to reset. One gentle step is enough right now.';
  }
  if (slot.category === 'health') {
    return 'Take a small healthy action now. Drink water, stretch, breathe, or step away from the screen for a few minutes.';
  }
  if (slot.category === 'mood') {
    return 'Pause and name what you feel. You do not have to fix everything before you can be kind to yourself.';
  }
  if (slot.category === 'therapy') {
    return 'Give yourself a calm moment before you begin. Support works best when you arrive honestly and gently.';
  }
  if (slot.category === 'affirmation') {
    return 'Speak to yourself with patience. You are allowed to grow one small step at a time.';
  }
  if (slot.category === 'breathing') {
    return 'Take a slow inhale, soften your shoulders, and let the next exhale be longer than the last.';
  }
  if (slot.category === 'journal') {
    return 'Write one honest line. Naming your thoughts can make them easier to carry.';
  }
  return 'A focused block now can make the rest of your day feel lighter.';
}

function createTransporter() {
  if (!config.smtp.user || !config.smtp.pass) {
    throw new Error('SMTP_USER and SMTP_PASS are required for sending email.');
  }

  return nodemailer.createTransport({
    host: config.smtp.host,
    port: config.smtp.port,
    secure: config.smtp.secure,
    auth: {
      user: config.smtp.user,
      pass: config.smtp.pass
    }
  });
}

export async function sendSlotReminder(slot) {
  const transporter = createTransporter();
  const displayName = slot.userEmail.split('@')[0];
  const isMentalHealth = isMentalHealthSlot(slot);
  const subject = isMentalHealth ? `Mental Health Check-in: ${slot.title}` : `Reminder: ${slot.title}`;
  const supportMessage = getSupportMessage(slot);
  const text = [
    `Hello ${displayName},`,
    '',
    isMentalHealth ? 'This is your scheduled mental-health check-in.' : `It's time for your ${slot.category} session.`,
    '',
    supportMessage,
    '',
    `Working Problem: ${slot.workingProblem || 'Not specified'}`,
    `Activity: ${slot.title}`,
    `Scheduled Time: ${formatTimeRange(slot.time, slot.endTime)}`,
    slot.note ? `Note: ${slot.note}` : null,
    '',
    isMentalHealth ? 'Be kind to yourself. This is support, not pressure.' : 'Stay positive and take care of yourself.',
    '',
    '- MindCare AI'
  ].filter(Boolean).join('\n');

  await transporter.sendMail({
    from: config.smtp.from,
    to: slot.userEmail,
    subject,
    text
  });
}

export async function sendMentalHealthAutoShare(slot) {
  const transporter = createTransporter();
  const displayName = slot.userEmail.split('@')[0];
  const subject = `MindCare message: ${slot.title}`;
  const text = [
    `Hello ${displayName},`,
    '',
    'Your mental-health support message was saved and shared automatically.',
    '',
    getSupportMessage(slot),
    '',
    `Working Problem: ${slot.workingProblem || 'Not specified'}`,
    `Scheduled Time: ${formatTimeRange(slot.time, slot.endTime)}`,
    slot.note ? `Note: ${slot.note}` : null,
    '',
    'Your scheduled reminder will still be sent at the selected time.',
    '',
    '- MindCare AI'
  ].filter(Boolean).join('\n');

  await transporter.sendMail({
    from: config.smtp.from,
    to: slot.userEmail,
    subject,
    text
  });
}

export async function sendFullTimetable(userEmail, slots) {
  const transporter = createTransporter();
  const subject = 'Your Smart Timetable';
  const lines = slots.map((slot, index) => {
    const support = slot.supportMessage ? `\n   Message: ${slot.supportMessage}` : '';
    return `${index + 1}. ${slot.title} (${slot.category}) - ${formatTimeRange(slot.time, slot.endTime)} ${slot.timezone}${support}`;
  });

  await transporter.sendMail({
    from: config.smtp.from,
    to: userEmail,
    subject,
    text: ['Hello,', '', 'Here is your current Smart Timetable:', '', ...lines, '', '- MindCare AI'].join('\n')
  });
}
