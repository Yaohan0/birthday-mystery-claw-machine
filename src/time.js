import { CONFIG } from './config.js';

const zone = CONFIG.timezone;
const partsFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: zone,
  year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
});

export function singaporeParts(date = new Date()) {
  return Object.fromEntries(partsFormatter.formatToParts(date)
    .filter((part) => part.type !== 'literal')
    .map(({ type, value }) => [type, Number(value)]));
}

export function singaporeDateKey(date = new Date()) {
  const { year, month, day } = singaporeParts(date);
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

// Singapore is UTC+08:00. This conversion keeps the configured local birthday
// and reveal time independent of the visitor's device timezone.
export function singaporeTimestamp(year, month, day, hour = 0, minute = 0, second = 0) {
  return Date.UTC(year, month - 1, day, hour - 8, minute, second);
}

export function getBirthdayState(now = new Date()) {
  const p = singaporeParts(now);
  const isBirthday = p.month === CONFIG.birthday.month && p.day === CONFIG.birthday.day;
  const birthdayStart = singaporeTimestamp(p.year, CONFIG.birthday.month, CONFIG.birthday.day);
  const revealAt = singaporeTimestamp(p.year, CONFIG.birthday.month, CONFIG.birthday.day,
    CONFIG.finalReveal.hour, CONFIG.finalReveal.minute);
  const nextBirthdayYear = now.getTime() < birthdayStart ? p.year : p.year + 1;
  const nextBirthdayAt = singaporeTimestamp(nextBirthdayYear, CONFIG.birthday.month, CONFIG.birthday.day);

  if (isBirthday && now.getTime() >= revealAt) return { mode: 'final', now, p, revealAt, birthdayStart, nextBirthdayAt };
  if (isBirthday) return { mode: 'machine', now, p, revealAt, birthdayStart, nextBirthdayAt };
  if (now.getTime() < birthdayStart) return { mode: 'countdown', now, p, revealAt, birthdayStart, nextBirthdayAt: birthdayStart };
  // Once the reveal has happened, keep the final page visible until the next birthday cycle.
  return { mode: 'final', now, p, revealAt, birthdayStart, nextBirthdayAt };
}

export function countdownParts(target, now = Date.now()) {
  const seconds = Math.max(0, Math.floor((target - now) / 1000));
  return {
    days: Math.floor(seconds / 86400),
    hours: Math.floor((seconds % 86400) / 3600),
    minutes: Math.floor((seconds % 3600) / 60),
    seconds: seconds % 60,
  };
}

export function birthdayLabel(year) {
  return new Intl.DateTimeFormat('en-SG', {
    timeZone: zone, day: 'numeric', month: 'long', year: 'numeric',
  }).format(new Date(singaporeTimestamp(year, CONFIG.birthday.month, CONFIG.birthday.day)));
}
