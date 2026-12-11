/**
 * Returns the timeOfDay with a leading zero in the hour part
 * if the hour is less than or equal to 9
 * @param {string} timeOfDay - The log timeOfDay as a string
 */
export default function zeroPad(timeOfDay: string): string {
  const tokens: string[] = timeOfDay.split(":");

  const hour: number = parseInt(tokens[0], 10);
  if (hour <= 9) {
    return `0${hour}:${tokens[1]}:${tokens[2]}`;
  }

  return timeOfDay;
}
