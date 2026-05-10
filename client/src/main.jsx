// Replace your current JSX with this updated advanced version.
// Keep your same styles.css file, then add CSS for the new classes.

import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  Activity,
  Bell,
  Brain,
  CalendarDays,
  Check,
  Clock,
  HeartPulse,
  LogOut,
  Mail,
  Plus,
  RefreshCw,
  Send,
  ShieldCheck,
  Sparkles,
  Target,
  Trash2,
  UserRound,
  Zap
} from 'lucide-react';
import './styles.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:5000/api';
const AUTH_USERS_KEY = 'mindcare_registered_users';

const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const categories = [
  'study',
  'work',
  'health',
  'personal',
  'mindcare',
  'meditation',
  'mood',
  'therapy',
  'affirmation',
  'breathing',
  'journal'
];

const categoryLabels = {
  study: 'Study',
  work: 'Work',
  health: 'Health',
  personal: 'Personal',
  mindcare: 'MindCare',
  meditation: 'Meditation',
  mood: 'Mood Log',
  therapy: 'Therapy',
  affirmation: 'Affirmation',
  breathing: 'Breathing',
  journal: 'Journal'
};

const categoryHints = {
  study: 'Focus and deadlines',
  work: 'Tasks and meetings',
  health: 'Body care',
  personal: 'Daily life',
  mindcare: 'Mental reset',
  meditation: 'Calm practice',
  mood: 'Emotion check',
  therapy: 'Care session',
  affirmation: 'Kind self-talk',
  breathing: 'Nervous system',
  journal: 'Reflective writing'
};

const timezones = [
  'Asia/Kolkata',
  'Asia/Dubai',
  'Asia/Singapore',
  'Europe/London',
  'America/New_York',
  'America/Los_Angeles',
  'UTC'
];

const initialSlot = {
  title: '',
  category: 'meditation',
  priority: 'medium',
  time: '',
  endTime: '',
  timezone: 'Asia/Kolkata',
  daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
  workingProblem: '',
  supportMessage: '',
  note: '',
  reminderEnabled: true,
  active: true
};

const mentalHealthPresets = [
  {
    title: 'Morning calm check-in',
    category: 'meditation',
    priority: 'medium',
    workingProblem: 'Morning stress or anxiety',
    supportMessage: 'Take three slow breaths, name one thing you can control today, and start with the smallest useful step.'
  },
  {
    title: 'Study pressure reset',
    category: 'mood',
    priority: 'high',
    workingProblem: 'Study pressure and overthinking',
    supportMessage: 'You do not need to finish everything at once. Choose one topic, set a short timer, and let progress be enough.'
  },
  {
    title: 'Evening self-care note',
    category: 'therapy',
    priority: 'low',
    workingProblem: 'Low mood or tired mind',
    supportMessage: 'Close today gently. Drink water, stretch, write one honest sentence about how you feel, and rest without guilt.'
  }
];

const fullDayTemplates = [
  {
    id: 'student',
    title: 'Student full day',
    description: 'Study, breaks, meals, wellness, revision, and sleep.',
    slots: [
      ['Wake up & hydrate', 'health', '06:30', '06:45', 'Start the day with water and a calm breath.', 'Build morning energy'],
      ['Morning meditation', 'meditation', '06:45', '07:05', 'Take a few minutes to settle your mind before study.', 'Morning stress'],
      ['DBMS study block', 'study', '09:00', '10:30', 'Focus on one DBMS topic and write short notes.', 'Complete revision'],
      ['Short reset break', 'breathing', '10:30', '10:40', 'Step away, breathe slowly, and relax your shoulders.', 'Mental fatigue'],
      ['Practice syntax', 'study', '11:00', '12:00', 'Revise joins, queries, and syntax examples.', 'SQL practice'],
      ['Lunch & rest', 'health', '13:00', '13:45', 'Eat slowly and rest without screen pressure.', 'Body care'],
      ['Afternoon revision', 'study', '15:00', '16:00', 'Review weak topics and mark doubts.', 'Exam preparation'],
      ['Mood check-in', 'mood', '18:00', '18:10', 'Name how you feel and write one honest line.', 'Mood awareness'],
      ['Evening recap', 'journal', '20:30', '20:50', 'Write what you completed and what to do tomorrow.', 'Daily reflection'],
      ['Sleep preparation', 'health', '22:30', '23:00', 'Dim lights, stop scrolling, and let the mind slow down.', 'Better sleep']
    ]
  },
  {
    id: 'wellness',
    title: 'Wellness full day',
    description: 'Gentle care routine with hydration, breathing, journaling, and rest.',
    slots: [
      ['Morning calm', 'meditation', '07:00', '07:20', 'Breathe slowly and set one kind intention.', 'Anxiety reset'],
      ['Water reminder', 'health', '09:30', '09:35', 'Drink water and relax your eyes.', 'Hydration'],
      ['Focused work', 'work', '10:00', '11:30', 'Pick one task and complete the smallest useful step.', 'Task pressure'],
      ['Breathing break', 'breathing', '12:30', '12:40', 'Slow exhale breathing for a nervous-system reset.', 'Stress'],
      ['Walk or stretch', 'health', '17:30', '18:00', 'Move gently and listen to your body.', 'Physical care'],
      ['Affirmation', 'affirmation', '19:30', '19:40', 'Speak to yourself with patience and respect.', 'Self-confidence'],
      ['Night journal', 'journal', '21:30', '21:50', 'Write one thing you handled well today.', 'Reflection']
    ]
  }
];

function normalizeEmail(email = '') {
  return email.trim().toLowerCase();
}

function readRegisteredUsers() {
  try {
    return JSON.parse(localStorage.getItem(AUTH_USERS_KEY) || '{}');
  } catch {
    return {};
  }
}

function writeRegisteredUsers(users) {
  localStorage.setItem(AUTH_USERS_KEY, JSON.stringify(users));
}

function formatTimeInput(date) {
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}

function buildImmediatePresetSlot(preset) {
  const now = new Date();
  const end = new Date(now.getTime() + 15 * 60 * 1000);

  return withAutoPrivateNote({
    ...initialSlot,
    ...preset,
    time: formatTimeInput(now),
    endTime: formatTimeInput(end),
    note: '',
    reminderEnabled: true,
    active: true
  });
}

function buildTemplateSlot([title, category, time, endTime, supportMessage, workingProblem]) {
  return withAutoPrivateNote({
    ...initialSlot,
    title,
    category,
    time,
    endTime,
    workingProblem,
    supportMessage,
    note: '',
    reminderEnabled: true,
    active: true
  });
}

function buildAutoPrivateNote(slot) {
  const category = categoryLabels[slot.category] || 'Routine';
  const activity = slot.title || 'this activity';
  const problem = slot.workingProblem ? ` Focus area: ${slot.workingProblem}.` : '';
  const support = slot.supportMessage ? ` Reminder message: ${slot.supportMessage}` : '';

  return `${category} note for ${activity}.${problem}${support}`.trim();
}

function withAutoPrivateNote(slot) {
  if (slot.note?.trim()) return slot;
  return {
    ...slot,
    note: buildAutoPrivateNote(slot)
  };
}

function getAutoShareStatus(results = [], fallback = 'Saved successfully.') {
  const sentCount = results.filter((result) => result.status === 'sent').length;
  const failed = results.find((result) => result.status === 'failed' || result.status === 'skipped');

  if (sentCount) return `${sentCount} mental health email${sentCount === 1 ? '' : 's'} shared automatically.`;
  if (failed) return `Slot saved, but automatic email failed: ${failed.message}`;
  return fallback;
}

function formatSlotTime(slot) {
  if (!slot.time && !slot.endTime) return '--:--';
  return `${slot.time || '--:--'}${slot.endTime ? ` - ${slot.endTime}` : ''}`;
}

function getCompletionScore(draft) {
  const fields = [
    draft.title,
    draft.time,
    draft.endTime,
    draft.category,
    draft.workingProblem,
    draft.supportMessage,
    draft.note
  ];

  const filled = fields.filter(Boolean).length;
  return Math.round((filled / fields.length) * 100);
}

function getAiSuggestion(draft) {
  if (draft.category === 'study') {
    return 'Use a 25-minute focus timer and write one small goal before starting.';
  }

  if (draft.category === 'breathing') {
    return 'Try 4-7-8 breathing: inhale 4 seconds, hold 7 seconds, exhale 8 seconds.';
  }

  if (draft.category === 'journal') {
    return 'Write three lines: what happened, what you felt, and what you need next.';
  }

  if (draft.category === 'mood') {
    return 'Rate your mood from 1 to 10 and write one reason behind it.';
  }

  return 'Keep this reminder short, kind, and action-focused.';
}

function App() {
  const [user, setUser] = useState(() => ({
    email: localStorage.getItem('smart_user_email') || '',
    name: localStorage.getItem('smart_user_name') || ''
  }));

  const [authMode, setAuthMode] = useState('register');
  const [authDraft, setAuthDraft] = useState({ name: '', email: '', password: '' });
  const [authMessage, setAuthMessage] = useState('');
  const [draft, setDraft] = useState(initialSlot);
  const [queuedSlots, setQueuedSlots] = useState([]);
  const [savedSlots, setSavedSlots] = useState([]);
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);

  const isLoggedIn = Boolean(user.email);
  const hasDraft = Boolean(draft.title.trim() && draft.time && draft.endTime);
  const completionScore = getCompletionScore(draft);
  const aiSuggestion = getAiSuggestion(draft);

  const stats = useMemo(() => {
    const logs = savedSlots.flatMap((slot) => slot.logs || []);
    const sent = logs.filter((log) => log.status === 'sent');
    const active = savedSlots.filter((slot) => slot.active).length;
    const highPriority = savedSlots.filter((slot) => slot.priority === 'high').length;
    const next = [...savedSlots]
      .filter((slot) => slot.active)
      .sort((a, b) => String(a.time).localeCompare(String(b.time)))[0];

    const last = sent
      .map((log) => log.sentAt || log.createdAt)
      .filter(Boolean)
      .sort()
      .at(-1);

    return { sent: sent.length, active, highPriority, next, last };
  }, [savedSlots]);

  useEffect(() => {
    if (isLoggedIn) loadSlots();
  }, [isLoggedIn]);

  async function request(path, options = {}) {
    const response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        'x-user-email': user.email,
        'x-user-id': user.email,
        ...(options.headers || {})
      }
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.message || 'Request failed');
    return data;
  }

  async function loadSlots() {
    setLoading(true);

    try {
      const data = await request('/timetable');
      setSavedSlots(data.slots || data.data || []);
      setStatus('');
    } catch (error) {
      setStatus(error.message);
    } finally {
      setLoading(false);
    }
  }

  function saveSession(nextUser) {
    localStorage.setItem('smart_user_email', nextUser.email);
    localStorage.setItem('smart_user_name', nextUser.name);
    setUser(nextUser);
  }

  function register(event) {
    event.preventDefault();

    const email = normalizeEmail(authDraft.email);
    const name = authDraft.name.trim();
    const password = authDraft.password.trim();

    if (!name || !email || password.length < 4) {
      setAuthMessage('Enter name, email, and at least 4 password characters.');
      return;
    }

    const users = readRegisteredUsers();

    if (users[email]) {
      setAuthMode('login');
      setAuthMessage('This email is already registered. Login with it.');
      return;
    }

    users[email] = { name, email, password, createdAt: new Date().toISOString() };
    writeRegisteredUsers(users);
    saveSession({ name, email });
  }

  function login(event) {
    event.preventDefault();

    const email = normalizeEmail(authDraft.email);
    const password = authDraft.password.trim();
    const registeredUser = readRegisteredUsers()[email];

    if (!registeredUser || registeredUser.password !== password) {
      setAuthMessage('Register first, or check your email and password.');
      return;
    }

    saveSession({ name: registeredUser.name, email });
  }

  function logout() {
    localStorage.removeItem('smart_user_email');
    localStorage.removeItem('smart_user_name');
    setUser({ email: '', name: '' });
    setQueuedSlots([]);
    setSavedSlots([]);
    setAuthMode('login');
  }

  function toggleDay(index) {
    const days = draft.daysOfWeek.includes(index)
      ? draft.daysOfWeek.filter((item) => item !== index)
      : [...draft.daysOfWeek, index].sort();

    setDraft({ ...draft, daysOfWeek: days.length ? days : draft.daysOfWeek });
  }

  function queueSlot() {
    if (!hasDraft) {
      setStatus('Add a title, start time, and end time before queueing.');
      return;
    }

    setQueuedSlots((slots) => [...slots, withAutoPrivateNote(draft)]);
    setDraft(initialSlot);
    setStatus('Slot added to the creation queue.');
  }

  function applyFullDayTemplate(template) {
    const templateSlots = template.slots.map(buildTemplateSlot);
    setQueuedSlots(templateSlots);
    setDraft(templateSlots[0] || initialSlot);
    setStatus(`${template.title} loaded with ${templateSlots.length} slots. Review the first slot or create the full queue.`);
  }

  async function createSlots() {
    const slotsToCreate = (queuedSlots.length ? queuedSlots : hasDraft ? [draft] : []).map(withAutoPrivateNote);

    if (!slotsToCreate.length) {
      setStatus('Complete the title, start time, and end time first.');
      return;
    }

    setLoading(true);

    try {
      const data = await request('/timetable', {
        method: 'POST',
        body: JSON.stringify(slotsToCreate)
      });

      setQueuedSlots([]);
      setDraft(initialSlot);
      await loadSlots();

      setStatus(
        getAutoShareStatus(
          data.autoShareResults,
          `${slotsToCreate.length} slot${slotsToCreate.length === 1 ? '' : 's'} created and scheduled.`
        )
      );
    } catch (error) {
      setStatus(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function sendPreset(preset) {
    setLoading(true);
    setStatus(`Sharing "${preset.title}" to ${user.email}...`);

    try {
      const data = await request('/timetable', {
        method: 'POST',
        body: JSON.stringify(buildImmediatePresetSlot(preset))
      });

      await loadSlots();
      setStatus(getAutoShareStatus(data.autoShareResults, `Mental health slot saved for ${user.email}.`));
    } catch (error) {
      setStatus(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function deleteSlot(id) {
    setLoading(true);

    try {
      await request(`/timetable/${id}`, { method: 'DELETE' });
      await loadSlots();
    } catch (error) {
      setStatus(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function toggleSlot(slot, field) {
    try {
      const data = await request(`/timetable/${slot._id}`, {
        method: 'PATCH',
        body: JSON.stringify({ [field]: !slot[field] })
      });

      setSavedSlots((slots) => slots.map((item) => (item._id === slot._id ? data.slot : item)));
    } catch (error) {
      setStatus(error.message);
    }
  }

  async function emailTimetable() {
    setLoading(true);

    try {
      await request('/timetable/email', { method: 'POST', body: JSON.stringify({}) });
      setStatus(`Full timetable shared to ${user.email}.`);
    } catch (error) {
      setStatus(error.message);
    } finally {
      setLoading(false);
    }
  }

  if (!isLoggedIn) {
    return (
      <main className="auth-screen">
        <section className="auth-showcase">
          <span className="eyebrow">MindCare Automation</span>
          <h1>Build a day that can email support back to you.</h1>
          <p>Register once, login with that email, and every automatic reminder uses that address as the recipient.</p>

          <div className="showcase-grid">
            <div><Mail size={20} /><strong>Auto email</strong><span>Support messages</span></div>
            <div><Clock size={20} /><strong>Time blocks</strong><span>Daily structure</span></div>
            <div><ShieldCheck size={20} /><strong>Private login</strong><span>Browser account</span></div>
            <div><Brain size={20} /><strong>AI guide</strong><span>Smart suggestions</span></div>
          </div>
        </section>

        <form className="auth-card" onSubmit={authMode === 'register' ? register : login}>
          <div className="brand-row">
            <div className="brand-mark"><HeartPulse size={28} /></div>
            <div>
              <h2>{authMode === 'register' ? 'Create account' : 'Welcome back'}</h2>
              <p>{authMode === 'register' ? 'Register your email target.' : 'Login to open your schedule.'}</p>
            </div>
          </div>

          <div className="auth-tabs">
            <button type="button" className={authMode === 'register' ? 'selected' : ''} onClick={() => setAuthMode('register')}>Register</button>
            <button type="button" className={authMode === 'login' ? 'selected' : ''} onClick={() => setAuthMode('login')}>Login</button>
          </div>

          {authMessage && <div className="auth-message">{authMessage}</div>}

          {authMode === 'register' && (
            <label>
              Name
              <input value={authDraft.name} onChange={(event) => setAuthDraft({ ...authDraft, name: event.target.value })} placeholder="Srinu" />
            </label>
          )}

          <label>
            Email target
            <input type="email" value={authDraft.email} onChange={(event) => setAuthDraft({ ...authDraft, email: event.target.value })} placeholder="you@gmail.com" required />
          </label>

          <label>
            Password
            <input type="password" value={authDraft.password} onChange={(event) => setAuthDraft({ ...authDraft, password: event.target.value })} placeholder="Minimum 4 characters" required />
          </label>

          <button className="primary auth-submit" type="submit">
            <UserRound size={18} /> {authMode === 'register' ? 'Register and Enter' : 'Login'}
          </button>
        </form>
      </main>
    );
  }

  return (
    <main className="product-shell">
      <aside className="side-rail">
        <div className="brand-lockup">
          <div className="brand-mark"><HeartPulse size={24} /></div>
          <div><strong>MindCare</strong><span>Schedule Mail</span></div>
        </div>

        <nav>
          <a className="active"><Activity size={17} /> Studio</a>
          <a><Mail size={17} /> Emails</a>
          <a><CalendarDays size={17} /> Timetable</a>
          <a><Brain size={17} /> AI Coach</a>
        </nav>

        <div className="recipient-card">
          <span>Email recipient</span>
          <strong>{user.email}</strong>
        </div>
      </aside>

      <section className="workspace">
        <header className="workspace-top">
          <div>
            <span className="eyebrow">Smart daily schedule email automation</span>
            <h1>Timetable Creation Studio</h1>
            <p>Design routines, preview the exact email, then create scheduled reminders for {user.name || user.email}.</p>
          </div>

          <div className="top-actions">
            <button onClick={loadSlots} disabled={loading}><RefreshCw size={18} /> Refresh</button>
            <button onClick={emailTimetable} disabled={loading || savedSlots.length === 0}><Send size={18} /> Email Timetable</button>
            <button onClick={logout}><LogOut size={18} /> Logout</button>
          </div>
        </header>

        <section className="insight-grid">
          <Metric icon={<Mail size={20} />} label="Emails sent" value={stats.sent} />
          <Metric icon={<Bell size={20} />} label="Active slots" value={stats.active} />
          <Metric icon={<Target size={20} />} label="High priority" value={stats.highPriority} />
          <Metric icon={<Sparkles size={20} />} label="Last email" value={stats.last ? new Date(stats.last).toLocaleString() : 'Not sent yet'} />
        </section>

        <section className="quick-send">
          <div>
            <span className="eyebrow">One-click mental health email</span>
            <h2>Send a supportive check-in instantly</h2>
          </div>

          <div className="quick-actions">
            {mentalHealthPresets.map((preset) => (
              <button key={preset.title} onClick={() => sendPreset(preset)} disabled={loading}>
                <Sparkles size={16} /> {preset.title}
              </button>
            ))}
          </div>
        </section>

        <section className="day-template-panel">
          <div className="panel-head">
            <div>
              <span className="eyebrow">Complete day timetable creation</span>
              <h2>Build a full day in one click</h2>
              <p>Select a ready routine, then press Create Queue to save the full timetable.</p>
            </div>
          </div>
          <div className="template-grid">
            {fullDayTemplates.map((template) => (
              <button className="template-card" key={template.id} onClick={() => applyFullDayTemplate(template)}>
                <CalendarDays size={20} />
                <strong>{template.title}</strong>
                <span>{template.description}</span>
                <em>{template.slots.length} slots</em>
              </button>
            ))}
          </div>
        </section>

        {status && <div className="status-banner">{status}</div>}

        <section className="creation-layout">
          <section className="creation-studio">
            <div className="studio-head">
              <div>
                <span className="eyebrow">Create routine</span>
                <h2>Compose a timetable slot</h2>
              </div>
              <button onClick={queueSlot}><Plus size={18} /> Add to Queue</button>
            </div>

            <div className="progress-strip">
              <div className={draft.title ? 'complete' : ''}><span>1</span>Routine</div>
              <div className={draft.time && draft.endTime ? 'complete' : ''}><span>2</span>Timing</div>
              <div className={draft.supportMessage || draft.note ? 'complete' : ''}><span>3</span>Email</div>
            </div>

            <div className="simple-form-shell">
              <div className="form-status-row">
                <div>
                  <Brain size={18} />
                  <span>Completion</span>
                  <strong>{completionScore}%</strong>
                </div>
                <p>{aiSuggestion}</p>
              </div>

              <div className="form-section">
                <div className="form-section-title">
                  <span>1</span>
                  <div>
                    <h3>Basic Details</h3>
                    <p>Tell the system what this reminder is about.</p>
                  </div>
                </div>
                <div className="simple-grid">
                  <label>
                    Activity name
                    <input value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value })} placeholder="Morning meditation, DBMS revision" />
                  </label>
                  <label>
                    Category
                    <select value={draft.category} onChange={(event) => setDraft({ ...draft, category: event.target.value })}>
                      {categories.map((category) => <option key={category} value={category}>{categoryLabels[category]}</option>)}
                    </select>
                  </label>
                  <label>
                    Working problem
                    <input value={draft.workingProblem} onChange={(event) => setDraft({ ...draft, workingProblem: event.target.value })} placeholder="Stress, overthinking, complete DBMS revision" />
                  </label>
                  <label>
                    Priority
                    <select value={draft.priority} onChange={(event) => setDraft({ ...draft, priority: event.target.value })}>
                      <option value="low">Low Priority</option>
                      <option value="medium">Medium Priority</option>
                      <option value="high">High Priority</option>
                    </select>
                  </label>
                </div>
              </div>

              <div className="form-section">
                <div className="form-section-title">
                  <span>2</span>
                  <div>
                    <h3>Schedule</h3>
                    <p>Select the time and days for automatic email reminders.</p>
                  </div>
                </div>
                <div className="simple-grid compact">
                  <label>
                    Start
                    <input type="time" value={draft.time} onChange={(event) => setDraft({ ...draft, time: event.target.value })} />
                  </label>
                  <label>
                    End
                    <input type="time" value={draft.endTime} onChange={(event) => setDraft({ ...draft, endTime: event.target.value })} />
                  </label>
                  <label>
                    Timezone
                    <select value={draft.timezone} onChange={(event) => setDraft({ ...draft, timezone: event.target.value })}>
                      {timezones.map((timezone) => <option key={timezone} value={timezone}>{timezone}</option>)}
                    </select>
                  </label>
                </div>
                <div className="day-board simple-days">
                  {weekdays.map((day, index) => (
                    <button key={day} className={draft.daysOfWeek.includes(index) ? 'selected' : ''} onClick={() => toggleDay(index)}>
                      {day}
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-section">
                <div className="form-section-title">
                  <span>3</span>
                  <div>
                    <h3>Email Message</h3>
                    <p>Write the message the user will receive.</p>
                  </div>
                </div>
                <label>
                  Support message
                  <textarea value={draft.supportMessage} onChange={(event) => setDraft({ ...draft, supportMessage: event.target.value })} placeholder="Write the message this reminder should email." />
                </label>
                <label>
                  Private note
                  <textarea value={draft.note} onChange={(event) => setDraft({ ...draft, note: event.target.value })} placeholder="Optional note for the schedule card." />
                </label>
                {!draft.note && (
                  <div className="auto-note-preview">
                    Auto note: {buildAutoPrivateNote(draft)}
                  </div>
                )}
                <div className="switch-row">
                  <label><input type="checkbox" checked={draft.reminderEnabled} onChange={(event) => setDraft({ ...draft, reminderEnabled: event.target.checked })} /> Email reminder</label>
                  <label><input type="checkbox" checked={draft.active} onChange={(event) => setDraft({ ...draft, active: event.target.checked })} /> Active</label>
                </div>
              </div>
            </div>

            <div className="create-dock">
              <div>
                <strong>{queuedSlots.length ? `${queuedSlots.length} queued` : hasDraft ? 'Current slot ready' : 'Complete required fields'}</strong>
                <span>{queuedSlots.length ? 'Create all queued slots together.' : 'Create directly from the studio form.'}</span>
              </div>

              <button className="primary create-button" onClick={createSlots} disabled={loading}>
                <Check size={18} /> {queuedSlots.length ? 'Create Queue' : 'Create Slot'}
              </button>
            </div>

            {queuedSlots.length > 0 && (
              <div className="queue-list">
                {queuedSlots.map((slot, index) => (
                  <div className="queue-item" key={`${slot.title}-${index}`}>
                    <Clock size={15} />
                    <span>{slot.title}</span>
                    <strong>{slot.time}</strong>
                  </div>
                ))}
              </div>
            )}
          </section>

          <aside className="preview-panel">
            <div className="email-window">
              <div className="email-window-bar"><span></span><span></span><span></span></div>
              <div className="email-meta"><span>To</span><strong>{user.email}</strong></div>

              <span className={`priority-badge ${draft.priority}`}>{draft.priority} priority</span>

              <h2>{draft.title || 'Untitled routine'}</h2>
              <p>{categoryLabels[draft.category]} - {formatSlotTime(draft)}</p>

              <div className="email-body">
                {draft.supportMessage || draft.note || buildAutoPrivateNote(draft)}
              </div>
            </div>
          </aside>
        </section>

        <section className="schedule-panel">
          <div className="panel-head">
            <div>
              <span className="eyebrow">Live schedule</span>
              <h2>Saved timetable slots</h2>
            </div>
            {loading && <span className="muted">Syncing...</span>}
          </div>

          {savedSlots.length === 0 ? (
            <div className="empty-state">No slots saved yet.</div>
          ) : (
            <div className="schedule-list">
              {savedSlots.map((slot) => (
                <article className="schedule-card" key={slot._id}>
                  <div>
                    <span className="category-badge">{categoryLabels[slot.category] || slot.category}</span>
                    {slot.priority && <span className={`priority-badge ${slot.priority}`}>{slot.priority}</span>}
                    <h3>{slot.title}</h3>
                    <p>{formatSlotTime(slot)} - {slot.timezone}</p>
                    {slot.supportMessage && <div className="support-preview">{slot.supportMessage}</div>}
                  </div>

                  <div className="slot-actions">
                    <button className={slot.reminderEnabled ? 'selected' : ''} onClick={() => toggleSlot(slot, 'reminderEnabled')}><Bell size={17} /></button>
                    <button className={slot.active ? 'selected' : ''} onClick={() => toggleSlot(slot, 'active')}><Check size={17} /></button>
                    <button onClick={() => deleteSlot(slot._id)}><Trash2 size={17} /></button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </section>
    </main>
  );
}

function Metric({ icon, label, value }) {
  return (
    <div className="metric">
      {icon}
      <div>
        <span>{label}</span>
        <strong>{value}</strong>
      </div>
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App />);
