const isValidTime = (value) => /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
const isValidEndTime = (value) => !value || isValidTime(value);

export const timetableValidation = (body) => {
  if (!body.title?.trim()) return 'Activity title is required.';
  if (!isValidTime(body.time)) return 'Time must be in HH:mm format.';
  if (!isValidEndTime(body.endTime)) return 'End time must be in HH:mm format.';
  if (!Array.isArray(body.daysOfWeek) || body.daysOfWeek.some((day) => !Number.isInteger(day) || day < 0 || day > 6)) {
    return 'Days of week must be numbers from 0 to 6.';
  }
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: body.timezone || 'Asia/Kolkata' }).format(new Date());
  } catch {
    return 'timezone must be a valid IANA timezone, for example Asia/Kolkata.';
  }
  return null;
};

export const validate = (validator) => (req, res, next) => {
  const message = validator(req.body);
  if (message) return res.status(400).json({ success: false, message });
  next();
};
