/**
 * Страница «Выбор даты и времени» — логика на нативном JavaScript.
 *
 * Структура файла:
 *   1. Данные и константы
 *   2. Чистые функции (работают с датами, не знают про DOM)
 *   3. Состояние
 *   4. Рендер
 *   5. Обработчики событий
 *   6. Инициализация
 */

/* ========================================================================
 * 1. Данные и константы
 * ==================================================================== */

const MONTHS_NOMINATIVE = [
  'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
  'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'
];

const MONTHS_GENITIVE = [
  'января', 'февраля', 'марта', 'апреля', 'мая', 'июня',
  'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'
];

const DAYS_OF_WEEK = [
  'Воскресенье', 'Понедельник', 'Вторник', 'Среда',
  'Четверг', 'Пятница', 'Суббота'
];

const SHORT_DAYS_OF_WEEK = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'];

/** Все возможные слоты времени стрижки. */
const ALL_SLOTS = [
  '09:00', '09:40', '10:20', '11:00', '11:40', '12:20',
  '13:00', '13:40', '14:20', '15:00', '15:40', '16:20',
  '17:00', '17:40', '18:20', '19:00'
];

/**
 * Занятые слоты. Ключ — дата в формате 'ГГГГ-ММ-ДД',
 * значение — массив времени, которые уже заняты.
 */
const BUSY_SLOTS = {
  '2026-12-14': ['10:20', '15:00'],
  '2026-12-15': ['11:40', '16:20'],
  '2026-12-16': ['09:00'],
  '2026-12-18': ['12:20', '17:40'],
  '2026-12-21': ['13:00', '14:20'],
  '2026-12-25': ['09:40', '18:20']
};

/** Шаг сетки календаря: сколько недель показываем. */
const WEEKS_TO_SHOW = 6;

/* ========================================================================
 * 2. Чистые функции
 * ==================================================================== */

/**
 * Сравнивает две даты (без учёта времени).
 * Возвращает -1, если date1 < date2, 0 если равны, 1 если date1 > date2.
 */
function compareDates(date1, date2) {
  const d1 = new Date(date1.getFullYear(), date1.getMonth(), date1.getDate());
  const d2 = new Date(date2.getFullYear(), date2.getMonth(), date2.getDate());
  if (d1 < d2) return -1;
  if (d1 > d2) return 1;
  return 0;
}

/**
 * Проверяет, можно ли выбрать день: не раньше сегодняшнего.
 * month — 1-индексный (1 = январь), как принято в BUSY_SLOTS.
 */
function isDateSelectable(day, month, year, today) {
  const date = new Date(year, month - 1, day);
  return compareDates(date, today) >= 0;
}

/**
 * Строит сетку календаря: массив недель, каждая неделя — массив из 7 дней.
 * Дни вне месяца равны null. Месяц здесь 0-индексный.
 * Чистая функция: не зависит от состояния и DOM.
 */
function buildCalendarGrid(year, month) {
  const firstDayOfMonth = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  // День недели первого числа: 0 — воскресенье. Сдвигаем так, чтобы
  // первая колонка была понедельником.
  const offset = (firstDayOfMonth.getDay() + 6) % 7;

  const weeks = [];
  let currentWeek = new Array(7).fill(null);

  for (let i = 0; i < offset; i++) {
    currentWeek[i] = null;
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const index = offset + day - 1;
    currentWeek[index % 7] = day;
    if (index % 7 === 6) {
      weeks.push(currentWeek);
      currentWeek = new Array(7).fill(null);
    }
  }

  if (currentWeek.some((day) => day !== null)) {
    weeks.push(currentWeek);
  }

  // Дополняем до шести недель, чтобы высота сетки не прыгала.
  while (weeks.length < WEEKS_TO_SHOW) {
    weeks.push(new Array(7).fill(null));
  }

  return weeks;
}

/** Возвращает строку даты в формате 'ГГГГ-ММ-ДД' — ключ для BUSY_SLOTS. */
function formatDateKey(year, month, day) {
  const mm = String(month).padStart(2, '0');
  const dd = String(day).padStart(2, '0');
  return `${year}-${mm}-${dd}`;
}

/** Возвращает список занятых слотов для указанной даты. */
function getBusySlots(year, month, day) {
  return BUSY_SLOTS[formatDateKey(year, month, day)] || [];
}

/** Возвращает список свободных слотов для указанной даты. */
function getFreeSlots(year, month, day) {
  const busy = getBusySlots(year, month, day);
  return ALL_SLOTS.filter((time) => !busy.includes(time));
}

/** Форматирует дату для нижней панели: «Пятница, 17 октября 2026». */
function formatLongDate(year, month, day) {
  const date = new Date(year, month - 1, day);
  const weekday = DAYS_OF_WEEK[date.getDay()];
  return `${weekday}, ${day} ${MONTHS_GENITIVE[month - 1]} ${year}`;
}

/** Возвращает заголовок с названием месяца и годом. */
function getMonthLabel(year, month) {
  return `${MONTHS_NOMINATIVE[month - 1]} ${year}`;
}

/** Смещает месяц на delta (-1 — назад, +1 — вперёд). */
function shiftMonth(year, month, delta) {
  const date = new Date(year, month - 1 + delta, 1);
  return { year: date.getFullYear(), month: date.getMonth() + 1 };
}

/* ========================================================================
 * 3. Состояние
 * ==================================================================== */

const today = new Date();
today.setHours(0, 0, 0, 0);

const state = {
  currentYear: today.getFullYear(),
  currentMonth: today.getMonth() + 1, // 1-индексный
  selectedDay: today.getDate(),
  selectedMonth: today.getMonth() + 1,
  selectedYear: today.getFullYear(),
  selectedTime: null
};

/* ========================================================================
 * 4. Рендер
 * ==================================================================== */

const calendarGrid = document.getElementById('calendarGrid');
const calendarTitle = document.getElementById('calendarTitle');
const slotsGrid = document.getElementById('slotsGrid');
const timesTitle = document.getElementById('times-title');
const prevMonthBtn = document.getElementById('prevMonth');
const nextMonthBtn = document.getElementById('nextMonth');
const summaryDate = document.getElementById('summaryDate');
const summaryTime = document.getElementById('summaryTime');
const summaryAction = document.getElementById('summaryAction');

/** Рендерит сетку календаря для текущего месяца. */
function renderCalendar() {
  const { currentYear, currentMonth } = state;
  const weeks = buildCalendarGrid(currentYear, currentMonth);

  calendarTitle.textContent = getMonthLabel(currentYear, currentMonth);

  const html = weeks
    .map((week) =>
      week
        .map((day) => {
          if (day === null) {
            return '<div class="day day--empty"></div>';
          }

          const isSelectable = isDateSelectable(day, currentMonth, currentYear, today);
          const isSelected =
            day === state.selectedDay &&
            currentMonth === state.selectedMonth &&
            currentYear === state.selectedYear;
          const isToday =
            day === today.getDate() &&
            currentMonth === today.getMonth() + 1 &&
            currentYear === today.getFullYear();

          const classes = ['day'];
          if (isSelected) classes.push('day--active');
          if (isToday) classes.push('day--today');

          const weekday = SHORT_DAYS_OF_WEEK[new Date(currentYear, currentMonth - 1, day).getDay()];
          const disabled = isSelectable ? '' : ' disabled';
          const pressed = isSelected ? ' aria-pressed="true"' : ' aria-pressed="false"';

          return `
            <button type="button" class="${classes.join(' ')}"
                    data-day="${day}"${disabled}${pressed}
                    aria-label="${day} ${MONTHS_GENITIVE[currentMonth - 1]} ${currentYear}">
              <span class="day__number">${day}</span>
              <span class="day__weekday">${weekday}</span>
            </button>`;
        })
        .join('')
    )
    .join('');

  calendarGrid.innerHTML = html;

  // После перерисовки старые элементы удалены — обработчики вешаем заново.
  calendarGrid.querySelectorAll('.day:not(.day--empty)').forEach((button) => {
    button.addEventListener('click', onDayClick);
  });
}

/** Рендерит слоты времени для выбранной даты. */
function renderTimeSlots() {
  const { selectedYear, selectedMonth, selectedDay } = state;
  const freeSlots = getFreeSlots(selectedYear, selectedMonth, selectedDay);
  const busySlots = getBusySlots(selectedYear, selectedMonth, selectedDay);

  timesTitle.textContent = `Свободное время ${selectedDay} ${MONTHS_GENITIVE[selectedMonth - 1]}`;

  if (freeSlots.length === 0) {
    slotsGrid.innerHTML = '<p class="times__empty">На эту дату окон нет</p>';
    return;
  }

  const freeHtml = freeSlots
    .map(
      (time) => `
      <button type="button" class="slot${time === state.selectedTime ? ' slot--active' : ''}"
              data-time="${time}" aria-pressed="${time === state.selectedTime}">
        ${time}
      </button>`
    )
    .join('');

  const busyHtml = busySlots
    .map(
      (time) => `
      <button type="button" class="slot slot--busy" disabled>
        ${time}
      </button>`
    )
    .join('');

  slotsGrid.innerHTML = freeHtml + busyHtml;

  // Снова вешаем обработчики — элементы пересозданы.
  slotsGrid.querySelectorAll('.slot:not(:disabled)').forEach((button) => {
    button.addEventListener('click', onTimeSlotClick);
  });
}

/** Обновляет нижнюю панель: дата и выбранное время. */
function updateBottomBar() {
  const hasDate = state.selectedDay !== null;
  const hasTime = Boolean(state.selectedTime);

  summaryDate.textContent = hasDate
    ? formatLongDate(state.selectedYear, state.selectedMonth, state.selectedDay)
    : 'Выберите дату';
  summaryDate.classList.toggle('summary__date--empty', !hasDate);

  summaryTime.textContent = hasTime ? state.selectedTime : 'Выберите время';
  summaryTime.classList.toggle('summary__time--empty', !hasTime);

  summaryAction.disabled = !(hasDate && hasTime);
}

/** Перерисовывает всё, что зависит от состояния. */
function render() {
  renderCalendar();
  renderTimeSlots();
  updateBottomBar();
}

/* ========================================================================
 * 5. Обработчики
 * ==================================================================== */

/** Клик по дню календаря. */
function onDayClick(event) {
  const day = Number(event.currentTarget.dataset.day);

  if (!isDateSelectable(day, state.currentMonth, state.currentYear, today)) {
    return;
  }

  state.selectedDay = day;
  state.selectedMonth = state.currentMonth;
  state.selectedYear = state.currentYear;
  // При смене дня выбранное время сбрасывается.
  state.selectedTime = null;

  render();
}

/** Клик по слоту времени. */
function onTimeSlotClick(event) {
  state.selectedTime = event.currentTarget.dataset.time;
  renderTimeSlots();
  updateBottomBar();
}

/** Листание месяцев стрелками. */
function setupMonthNavigation() {
  prevMonthBtn.addEventListener('click', () => {
    const next = shiftMonth(state.currentYear, state.currentMonth, -1);
    state.currentYear = next.year;
    state.currentMonth = next.month;
    renderCalendar();
  });

  nextMonthBtn.addEventListener('click', () => {
    const next = shiftMonth(state.currentYear, state.currentMonth, 1);
    state.currentYear = next.year;
    state.currentMonth = next.month;
    renderCalendar();
  });
}

/** Кнопка «Далее» и «Подтвердить». */
function setupNextStep() {
  document.getElementById('nextStep').addEventListener('click', () => {
    if (!state.selectedTime) {
      alert('Выберите дату и время, чтобы продолжить');
      return;
    }
    alert(`Записаны на ${formatLongDate(state.selectedYear, state.selectedMonth, state.selectedDay)} в ${state.selectedTime}`);
  });

  summaryAction.addEventListener('click', () => {
    alert(`Подтверждаем запись на ${formatLongDate(state.selectedYear, state.selectedMonth, state.selectedDay)} в ${state.selectedTime}`);
  });
}

/* ========================================================================
 * 6. Инициализация
 * ==================================================================== */

function init() {
  setupMonthNavigation();
  setupNextStep();
  render();
}

document.addEventListener('DOMContentLoaded', init);


