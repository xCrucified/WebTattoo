// Lets any button open the booking calendar, which lives in the header.
export const OPEN_SCHEDULE_EVENT = "open-schedule";

export function openSchedule() {
  window.dispatchEvent(new Event(OPEN_SCHEDULE_EVENT));
}
