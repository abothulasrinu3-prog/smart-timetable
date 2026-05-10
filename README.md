# Smart Daily Schedule Email Automation System

Complete timetable email reminder flow using React, Node.js, Express, MongoDB, Nodemailer, and node-cron.

## Features

- React UI for creating one or more timetable slots.
- Express API for saving slots in MongoDB.
- Logged-in user email is used as the reminder recipient.
- Automatic reminder scheduler checks every minute.
- Nodemailer sends slot reminders when the scheduled minute matches.
- Mental health auto-email presets share a supportive check-in message automatically when saved, then send the scheduled reminder later.
- Reminder logs update email count and last reminder time in the UI.
- Manual `Email Timetable` button sends the full timetable immediately.

## Mental Health Auto Share

When a slot uses the `mindcare` or `health` category, the backend automatically sends the slot's `supportMessage` to the logged-in user's email immediately after the slot is created. This does not require pressing `Email Timetable`.

The normal scheduled reminder still runs later when the slot time matches the current minute.

## Database Fields

Each timetable slot stores:

```json
{
  "userId": "user@example.com",
  "userEmail": "user@example.com",
  "title": "Study",
  "category": "study",
  "time": "10:30",
  "endTime": "11:00",
  "timezone": "Asia/Kolkata",
  "daysOfWeek": [0, 1, 2, 3, 4, 5, 6],
  "workingProblem": "Reduce screen time",
  "supportMessage": "Take three slow breaths and begin with one small step.",
  "note": "Focus on one chapter",
  "reminderEnabled": true,
  "active": true,
  "lastReminderSentKey": null,
  "logs": []
}
```

## Setup

Install dependencies:

```bash
npm run install:all
```

Create `server/.env` from `server/.env.example`:

```bash
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/smart_timetable
CLIENT_ORIGIN=http://127.0.0.1:5173

SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_gmail_app_password
EMAIL_FROM="Mindcare AI <your_email@gmail.com>"
```

Use a Gmail App Password for `SMTP_PASS`, not your normal Gmail password.

Start the backend:

```bash
cd server
npm start
```

Start the frontend:

```bash
cd client
npm run dev
```

Open:

```text
http://127.0.0.1:5173
```

## API

Create one slot:

```http
POST /api/timetable
```

```json
{
  "title": "Study",
  "category": "study",
  "time": "10:30",
  "endTime": "11:00",
  "timezone": "Asia/Kolkata",
  "daysOfWeek": [0, 1, 2, 3, 4, 5, 6],
  "workingProblem": "Reduce screen time",
  "supportMessage": "Take three slow breaths and begin with one small step.",
  "note": "Focus on one chapter",
  "reminderEnabled": true,
  "active": true
}
```

Create multiple slots by sending an array of slot objects to the same endpoint.

Required headers:

```text
x-user-email: user@example.com
x-user-id: user@example.com
```

Manual full timetable email:

```http
POST /api/timetable/email
```

## Automatic Reminder Rules

The backend runs:

```js
cron.schedule('* * * * *', runReminderCheck);
```

An automatic email is sent only when:

- The backend server is running.
- MongoDB is connected.
- SMTP credentials are valid.
- `reminderEnabled` is `true`.
- `active` is `true`.
- Today is included in `daysOfWeek`.
- The slot `time` matches the current minute in the slot timezone.
- `lastReminderSentKey` does not already match that date, time, and timezone.

## Testing

1. Start MongoDB.
2. Start the backend with `npm start` in `server`.
3. Start the frontend with `npm run dev` in `client`.
4. Login with the email that should receive reminders.
5. Create a slot with start time 2 minutes from now.
6. Use timezone `Asia/Kolkata`.
7. Select today or all days.
8. Keep Email reminder and Active turned on.
9. Wait until the scheduled minute.
10. Refresh the page. `Emails sent` and `Last reminder` should update.
