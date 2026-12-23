const DAY = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const WEEKDAY = new Intl.DateTimeFormat('tr-TR', { weekday: 'long', timeZone: 'UTC' });
const MOMENT = new Intl.DateTimeFormat('tr-TR', {
  day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Istanbul',
});

export const formatDate = (date: string): string => DAY.format(new Date(`${date}T00:00:00Z`));
export const formatDateWithWeekday = (date: string): string =>
  `${formatDate(date)} ${WEEKDAY.format(new Date(`${date}T00:00:00Z`))}`;
export const formatMoment = (instant: string): string => MOMENT.format(new Date(instant));
