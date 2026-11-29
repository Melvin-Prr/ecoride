/**
 * Full departure date and time of a trip.
 *
 * `departureDate` holds the day (trips created from the form are stored at midnight UTC)
 * and `departureTime` the "HH:MM" time, so both are combined here.
 */
export function getDepartureDateTime(carpool: { departureDate: Date; departureTime: string }): Date {
  const departure = new Date(carpool.departureDate);
  const [hours, minutes] = carpool.departureTime.split(":").map(Number);
  if (Number.isFinite(hours) && Number.isFinite(minutes)) {
    departure.setUTCHours(hours, minutes, 0, 0);
  }
  return departure;
}

/**
 * Trip duration in minutes from "HH:MM" departure and arrival times.
 * An arrival earlier than the departure means the trip ends the next day.
 */
export function getTripDurationMinutes(departureTime: string, arrivalTime: string): number | null {
  const toMinutes = (time: string) => {
    const [hours, minutes] = time.split(":").map(Number);
    return Number.isFinite(hours) && Number.isFinite(minutes) ? hours * 60 + minutes : null;
  };
  const start = toMinutes(departureTime);
  const end = toMinutes(arrivalTime);
  if (start === null || end === null) {
    return null;
  }
  return end >= start ? end - start : end + 24 * 60 - start;
}
