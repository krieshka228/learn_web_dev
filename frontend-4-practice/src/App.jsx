import { useState, useEffect } from "react";
import { fetchToday, fetchSlots } from "./api";
import { buildCalendarGrid, isDateSelectable, MONTHS_NOMINATIVE, DAYS_OF_WEEK, SHORT_DAYS_OF_WEEK } from "./data/date";
import "./index.css";

export default function App() {
  const [today, setToday] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentYear, setCurrentYear] = useState(2026);
  const [currentMonth, setCurrentMonth] = useState(11);
  const [selectedDay, setSelectedDay] = useState(null);
  const [slots, setSlots] = useState([]);
  const [slotsLoading, setSlotsLoading] = useState(false);

  useEffect(() => {
    fetchToday()
      .then(d => { setToday(d); setSelectedDay(d.day); setCurrentYear(d.year); setCurrentMonth(d.month + 1); })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!selectedDay) return;
    setSlotsLoading(true);
    fetchSlots(selectedDay, currentMonth - 1, currentYear)
      .then(data => setSlots(data.slots || []))
      .catch(e => console.error(e))
      .finally(() => setSlotsLoading(false));
  }, [selectedDay, currentMonth, currentYear]);

  if (loading) return <div>Загрузка...</div>;
  if (error) return <div>Ошибка: {error}</div>;

  const weeks = buildCalendarGrid(currentYear, currentMonth);

  return (
    <div className="page">
      <main className="main">
        <section className="booking">
          <h1>Выберите дату и время</h1>
          <div className="booking__content">
            <section className="calendar">
              <div className="calendar__grid">
                {weeks.flat().map((day, i) => (
                  <button key={i} disabled={day === null || !isDateSelectable(day, currentMonth, currentYear, new Date(today.year, today.month, today.day))}
                    onClick={() => setSelectedDay(day)}>{day}</button>
                ))}
              </div>
            </section>
            <section className="times">
              {slotsLoading ? <p>Загрузка слотов...</p> : slots.map(s => <button key={s}>{s}</button>)}
            </section>
          </div>
        </section>
      </main>
    </div>
  );
}
