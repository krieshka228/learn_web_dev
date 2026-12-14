from datetime import time, datetime


class Appointment:
    """Запись клиента в салон."""

    def __init__(
        self,
        appointment_id: int,
        client_name: str,
        master_id: int,
        service_id: int,
        time: str,
    ) -> None:
        self.appointment_id = appointment_id
        self.client_name = client_name
        self.master_id = master_id
        self.service_id = service_id
        self.time = time

    def __repr__(self) -> str:
        return (
            f"Appointment("
            f"appointment_id={self.appointment_id!r}, "
            f"client_name={self.client_name!r}, "
            f"master_id={self.master_id!r}, "
            f"service_id={self.service_id!r}, "
            f"time={self.time!r}"
            f")"
        )


masters = {
    1: "Андрей",
    2: "Мария",
}

services = {
    1: "Мужская стрижка",
    2: "Оформление бороды",
}

appointments: list[Appointment] = []

WORK_START = time(hour=8, minute=0)
WORK_END = time(hour=20, minute=0)


def get_master(master_id: int) -> str | None:
    return masters.get(master_id)


def get_service(service_id: int) -> str | None:
    return services.get(service_id)


def parse_time(value: str) -> time | None:
    """Возвращает время или None, если строка не подходит под формат HH:MM."""
    try:
        return datetime.strptime(value, "%H:%M").time()
    except (TypeError, ValueError):
        return None


def is_working_time(appointment_time: time) -> bool:
    """Салон работает с 08:00 до 20:00 включительно."""
    return WORK_START <= appointment_time <= WORK_END


def create_appointment(
    client_name: str,
    master_id: int,
    service_id: int,
    time_value: str,
) -> Appointment | None:
    """Создает запись, если все поля корректны. Иначе возвращает None."""
    parsed_time = parse_time(time_value)

    if (
        not isinstance(client_name, str)
        or not client_name.strip()
        or not isinstance(master_id, int)
        or master_id <= 0
        or not isinstance(service_id, int)
        or service_id <= 0
        or get_master(master_id) is None
        or get_service(service_id) is None
        or parsed_time is None
        or not is_working_time(parsed_time)
    ):
        return None

    appointment = Appointment(
        appointment_id=len(appointments) + 1,
        client_name=client_name.strip(),
        master_id=master_id,
        service_id=service_id,
        time=time_value,
    )
    appointments.append(appointment)
    return appointment


def run_first_task_demo() -> None:
    """Проверка первого задания: класс записи и валидация полей."""
    appointments.clear()

    first_appointment = create_appointment("Иванова А.А.", 1, 1, "10:00")
    second_appointment = create_appointment("Петрова А.А.", 1, 1, "11:00")

    print("Список записей:")
    for appointment in appointments:
        print(appointment.client_name, appointment.time)

    no_correct_appointment = create_appointment("", 1, 1, "12:00")
    print("Запись с пустым именем не создана:", no_correct_appointment is None)


def run_second_task_demo() -> None:
    """Проверка второго задания: часы работы салона."""
    appointments.clear()

    first_appointment = create_appointment("Иванова А.А.", 1, 1, "10:00")
    second_appointment = create_appointment("Петрова А.А.", 1, 1, "11:00")

    print("Список записей:")
    for appointment in appointments:
        print(appointment.client_name, appointment.time)

    appointments.clear()
    no_correct_appointment = create_appointment("Сидорова А.А.", 1, 1, "00:00")
    print("Записей после некорректного времени:", len(appointments))


if __name__ == "__main__":
    run_first_task_demo()
    print()
    run_second_task_demo()
