import cron from 'node-cron';
import { listReminderCandidates, saveReminderResult } from './slotStore.js';
import { buildReminderKey, getZonedParts, isValidTimezone } from './time.js';
import { sendSlotReminder } from './emailService.js';

export async function runReminderCheck(now = new Date()) {
  const slots = await listReminderCandidates();

  for (const slot of slots) {
    if (!isValidTimezone(slot.timezone)) continue;

    const zoned = getZonedParts(now, slot.timezone);
    const reminderKey = buildReminderKey(zoned.dateKey, slot.time, slot.timezone);
    const isToday = slot.daysOfWeek.includes(zoned.dayOfWeek);
    const isCurrentMinute = zoned.time === slot.time;
    const alreadySent = slot.lastReminderSentKey === reminderKey;

    if (!isToday || !isCurrentMinute || alreadySent) continue;

    try {
      await sendSlotReminder(slot);
      await saveReminderResult(slot, reminderKey, 'sent');
      console.log(`Reminder sent to ${slot.userEmail} for ${slot.title}`);
    } catch (error) {
      await saveReminderResult(slot, reminderKey, 'failed', error.message);
      console.error(`Reminder failed for ${slot._id}:`, error.message);
    }
  }
}

export function startReminderScheduler() {
  cron.schedule('* * * * *', () => {
    runReminderCheck().catch((error) => {
      console.error('Reminder check failed:', error);
    });
  });
  console.log('Reminder scheduler started: every minute');
}
