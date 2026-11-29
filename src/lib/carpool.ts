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
