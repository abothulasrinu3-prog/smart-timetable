import nodemailer from 'nodemailer';

let transporter;

const placeholderPattern = /replace_with|your_|example|changeme/i;
const hasRealValue = (value = '') => Boolean(String(value).trim()) && !placeholderPattern.test(String(value).trim());

export const getEmailConfigStatus = () => {
  const fields = {
    SMTP_HOST: process.env.SMTP_HOST,
    SMTP_USER: process.env.SMTP_USER,
    SMTP_PASS: process.env.SMTP_PASS,
    EMAIL_FROM: process.env.EMAIL_FROM
  };
  const missingFields = Object.entries(fields)
    .filter(([, value]) => !hasRealValue(value))
    .map(([name]) => name);
  return { configured: missingFields.length === 0, missingFields };
};

const getTransporter = () => {
  if (!getEmailConfigStatus().configured) return null;

  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: String(process.env.SMTP_SECURE || '').toLowerCase() === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });
  }
  return transporter;
};

const categoryMessages = {
  study: { icon: '📚', label: 'study session', body: 'A focused block now can make the rest of your day feel lighter.' },
  meditation: { icon: '🧘', label: 'meditation session', body: 'Taking a few minutes to relax your mind can improve focus, reduce stress, and boost mental health.' },
  workout: { icon: '🏃', label: 'workout session', body: 'Move gently, breathe steadily, and listen to your body.' },
  sleep: { icon: '🌙', label: 'sleep preparation', body: 'Dim the lights, slow down, and give your mind permission to rest.' },
  medication: { icon: '💊', label: 'medication reminder', body: 'Please follow your prescribed care plan.' },
  water: { icon: '💧', label: 'water break', body: 'Small hydration breaks help your body and brain stay steady.' },
  mood: { icon: '💙', label: 'mood check-in', body: 'Naming what you feel is a powerful step toward care.' },
  therapy: { icon: '🤝', label: 'therapy session', body: 'Give yourself a calm moment before you begin.' },
  affirmation: { icon: '✨', label: 'daily affirmation', body: 'Speak to yourself with patience and kindness.' },
  breathing: { icon: '🌬️', label: 'breathing exercise', body: 'Slow breaths can help your nervous system settle.' },
  journal: { icon: '📝', label: 'journal session', body: 'A few honest lines can clear mental clutter.' },
  other: { icon: '🔔', label: 'scheduled wellness activity', body: 'This small step is part of caring for your day.' }
};

const clockIcon = '⏰';
const heartIcon = '💙';

const formatSlot = (item) => (item.endTime ? `${item.time} - ${item.endTime}` : item.time);

const formatDisplayTime = (time = '') => {
  const [hourRaw, minute] = time.split(':');
  const hour = Number(hourRaw);
  if (!Number.isInteger(hour) || !minute) return time;
  const period = hour >= 12 ? 'PM' : 'AM';
  return `${hour % 12 || 12}:${minute} ${period}`;
};

const formatDisplaySlot = (item) =>
  item.endTime ? `${formatDisplayTime(item.time)} - ${formatDisplayTime(item.endTime)}` : formatDisplayTime(item.time);

export const sendReminderEmail = async ({ to, name, item }) => {
  const transport = getTransporter();
  const from = process.env.EMAIL_FROM || process.env.SMTP_USER || 'MindCare AI <no-reply@mindcare.ai>';
  const message = categoryMessages[item.category] || categoryMessages.other;
  const subject = `MindCare AI reminder: ${item.title}`;
  const scheduledTime = formatDisplaySlot(item);
  const supportMessage = item.supportMessage || item.note || message.body;
  const text = [
    `Hello ${name || 'there'},`,
    '',
    `${message.icon} It's time for your ${message.label}.`,
    '',
    supportMessage,
    '',
    item.workingProblem ? `Working Problem: ${item.workingProblem}` : '',
    `Activity: ${item.title}`,
    `${clockIcon} Scheduled Time: ${scheduledTime}`,
    '',
    `Stay positive and take care of yourself ${heartIcon}`,
    '',
    '- MindCare AI'
  ].filter(Boolean).join('\n');
  const html = `
    <div style="font-family:Arial,sans-serif;line-height:1.6;color:#0f172a">
      <p>Hello ${name || 'there'},</p>
      <p style="font-size:18px;margin:18px 0 8px"><strong>${message.icon} It's time for your ${message.label}.</strong></p>
      <p>${supportMessage}</p>
      ${item.workingProblem ? `<p><strong>Working Problem:</strong> ${item.workingProblem}</p>` : ''}
      <p><strong>Activity:</strong> ${item.title}</p>
      <p><strong>${clockIcon} Scheduled Time:</strong> ${scheduledTime}</p>
      <p>Stay positive and take care of yourself ${heartIcon}</p>
      <p>- MindCare AI</p>
    </div>
  `;

  if (!transport) {
    console.log(`[Reminder email skipped: SMTP not configured] ${to} - ${subject}`);
    return { skipped: true };
  }
  return transport.sendMail({ from, to, subject, text, html });
};

export const sendMentalHealthAutoEmail = async ({ to, name, item }) => {
  const transport = getTransporter();
  const from = process.env.EMAIL_FROM || process.env.SMTP_USER || 'MindCare AI <no-reply@mindcare.ai>';
  const message = categoryMessages[item.category] || categoryMessages.other;
  const scheduledTime = formatDisplaySlot(item);
  const supportMessage = item.supportMessage || item.note || message.body;
  const subject = `MindCare AI support message: ${item.title}`;
  const text = [
    `Hello ${name || 'there'},`,
    '',
    'Your mental health support message was shared automatically.',
    '',
    supportMessage,
    '',
    item.workingProblem ? `Working Problem: ${item.workingProblem}` : '',
    `Activity: ${item.title}`,
    `${clockIcon} Scheduled Time: ${scheduledTime}`,
    '',
    `Take care of yourself ${heartIcon}`,
    '',
    '- MindCare AI'
  ].filter(Boolean).join('\n');
  const html = `
    <div style="font-family:Arial,sans-serif;line-height:1.6;color:#0f172a">
      <p>Hello ${name || 'there'},</p>
      <h2 style="color:#0ea5e9">MindCare AI support message</h2>
      <p>${supportMessage}</p>
      ${item.workingProblem ? `<p><strong>Working Problem:</strong> ${item.workingProblem}</p>` : ''}
      <p><strong>Activity:</strong> ${item.title}</p>
      <p><strong>${clockIcon} Scheduled Time:</strong> ${scheduledTime}</p>
      <p>Take care of yourself ${heartIcon}</p>
      <p>- MindCare AI</p>
    </div>
  `;

  if (!transport) {
    console.log(`[Mental health auto email skipped: SMTP not configured] ${to} - ${subject}`);
    return { skipped: true };
  }
  return transport.sendMail({ from, to, subject, text, html });
};

export const sendTimetableSummaryEmail = async ({ to, name, items }) => {
  const transport = getTransporter();
  const from = process.env.EMAIL_FROM || process.env.SMTP_USER || 'MindCare AI <no-reply@mindcare.ai>';
  const rows = items.filter((item) => item.active).length ? items.filter((item) => item.active) : items;
  const subject = 'Your MindCare AI daily timetable';
  const textRows = rows.map((item, index) =>
    [
      `${index + 1}. ${item.title}`,
      `Time Slot: ${formatSlot(item)}`,
      `Category: ${item.category}`,
      item.workingProblem ? `Working Problem: ${item.workingProblem}` : '',
      item.supportMessage ? `Support Message: ${item.supportMessage}` : '',
      item.note ? `Note: ${item.note}` : ''
    ].filter(Boolean).join('\n')
  );
  const text = [
    `Hello ${name || 'there'},`,
    '',
    'Here are your MindCare AI timetable details for your routine.',
    '',
    textRows.length ? textRows.join('\n\n') : 'No timetable items have been created yet.',
    '',
    'You will receive automatic emails at each enabled activity time when SMTP is configured.',
    '',
    '- MindCare AI'
  ].join('\n');

  if (!transport) {
    console.log(`[Timetable summary email skipped: SMTP not configured] ${to} - ${subject}`);
    return { skipped: true };
  }
  return transport.sendMail({ from, to, subject, text });
};
