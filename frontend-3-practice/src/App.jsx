import { useState } from "react";
import { buildCalendarGrid, isDateSelectable, MONTHS_NOMINATIVE, MONTHS_GENITIVE, DAYS_OF_WEEK, SHORT_DAYS_OF_WEEK } from "./data/date";
import "./index.css";

export default function App() {
  const today = new Date(); today.setHours(0,0,0,0);
  const [currentYear, setCurrentYear] = useState(today.getFullYear());
  const [currentMonth, setCurrentMonth] = useState(today.getMonth() + 1);
  const [selectedDate, setSelectedDate] = useState(today);
  const [selectedTime, setSelectedTime] = useState(null);

  const weeks = buildCalendarGrid(currentYear, currentMonth);
  const allSlots = ["09:00", "09:40", "10:20", "11:00", "11:40", "12:20", "13:00", "13:40", "15:00", "15:40", "16:20", "17:00"];

  const handleDayClick = (day) => {
    setSelectedDate(new Date(currentYear, currentMonth - 1, day));
    setSelectedTime(null);
  };

  return (
    <div className="page">
      <header className="header">
        <div className="header__inner">
          <a className="logo" href="#">BARBER<span className="logo__dot">.</span></a>
        </div>
      </header>
      <main className="main">
        <section className="booking">
          <h1>Выберите дату и время</h1>
          <div className="booking__content">
            <section className="calendar">
              <div className="calendar__toolbar">
                <button onClick={() => {
                   const d = new Date(currentYear, currentMonth - 2, 1);
                   setCurrentYear(d.getFullYear()); setCurrentMonth(d.getMonth() + 1);
                }}>‹</button>
                <h2>{MONTHS_NOMINATIVE[currentMonth - 1]} {currentYear}</h2>
                <button onClick={() => {
                   const d = new Date(currentYear, currentMonth, 1);
                   setCurrentYear(d.getFullYear()); setCurrentMonth(d.getMonth() + 1);
                }}>›</button>
              </div>
              <div className="calendar__grid">
                {weeks.flat().map((day, i) => (
                  <button key={i} className={`day ${day === selectedDate.getDate() && currentMonth === selectedDate.getMonth()+1 ? 'day--active' : ''}`}
                    disabled={day === null || !isDateSelectable(day, currentMonth, currentYear, today)}
                    onClick={() => handleDayClick(day)}>{day}</button>
                ))}
              </div>
            </section>
            <section className="times">
              {allSlots.map(time => (
                <button key={time} className={`slot ${selectedTime === time ? 'slot--active' : ''}`} onClick={() => setSelectedTime(time)}>{time}</button>
              ))}
            </section>
          </div>
        </section>
      </main>
    </div>
  );
}
