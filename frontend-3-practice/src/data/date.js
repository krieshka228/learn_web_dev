export const MONTHS_NOMINATIVE = [
  'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
  'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'
];
export const MONTHS_GENITIVE = [
  'января', 'февраля', 'марта', 'апреля', 'мая', 'июня',
  'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'
];
export const DAYS_OF_WEEK = ['Воскресенье', 'Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота'];
export const SHORT_DAYS_OF_WEEK = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'];

export function compareDates(date1, date2) {
  const d1 = new Date(date1.getFullYear(), date1.getMonth(), date1.getDate());
  const d2 = new Date(date2.getFullYear(), date2.getMonth(), date2.getDate());
  return d1 < d2 ? -1 : d1 > d2 ? 1 : 0;
}

export function isDateSelectable(day, month, year, today) {
  return compareDates(new Date(year, month - 1, day), today) >= 0;
}

export function buildCalendarGrid(year, month) {
  const firstDayOfMonth = new Date(year, month - 1, 1);
  const daysInMonth = new Date(year, month, 0).getDate();
  const offset = (firstDayOfMonth.getDay() + 6) % 7;
  const weeks = [];
  let currentWeek = new Array(7).fill(null);
  for (let i = 0; i < offset; i++) currentWeek[i] = null;
  for (let day = 1; day <= daysInMonth; day++) {
    const index = offset + day - 1;
    currentWeek[index % 7] = day;
    if (index % 7 === 6) { weeks.push(currentWeek); currentWeek = new Array(7).fill(null); }
  }
  if (currentWeek.some(d => d !== null)) weeks.push(currentWeek);
  while (weeks.length < 6) weeks.push(new Array(7).fill(null));
  return weeks;
}
