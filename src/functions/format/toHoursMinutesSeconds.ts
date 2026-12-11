/**
 * Convert total seconds into hours:minutes:seconds.
 * Hours are not wrapped at 24, so 30 hours is "30:00:00".
 * @param {number} totalSeconds - The total seconds
 */
export default function toHoursMinutesSeconds(totalSeconds: number): string {
  const hours: number = Math.floor(totalSeconds / 3600);
  const minutes: number = Math.floor(totalSeconds / 60) % 60;
  const seconds: number = totalSeconds % 60;
  return [hours, minutes, seconds].map((v) => (v < 10 ? "0" + v : v)).join(":");
}
