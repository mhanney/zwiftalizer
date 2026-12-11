import { parseHms } from "./utcTime";

/**
 * Convert hours:minutes:seconds into a humanly readable format
 * @param {str} hours:minutes:seconds
 */

export default function humanizeDuration(str: string): string {
  // malformed input (e.g. negative values) counts as zero, as moment.duration did
  const {
    hours,
    minutes: mins,
    seconds,
  } = parseHms(str) ?? {
    hours: 0,
    minutes: 0,
    seconds: 0,
  };

  let humanizedDuration: string = "";

  if (hours > 0) {
    humanizedDuration = `${hours} hr${hours === 0 || hours > 1 ? "s" : ""} ${mins} min${
      mins === 0 || mins > 1 ? "s" : ""
    }`;
  } else if (mins > 0) {
    humanizedDuration = `${mins} min${mins === 0 || mins > 1 ? "s" : ""} ${seconds} sec${
      seconds === 0 || seconds > 1 ? "s" : ""
    }`;
  } else if (seconds > 0) {
    humanizedDuration = `${seconds} sec${seconds === 0 || seconds > 1 ? "s" : ""}`;
  }

  return humanizedDuration;
}
