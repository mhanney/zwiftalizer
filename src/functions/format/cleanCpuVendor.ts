/**
 * Returns the name of the CPU vendor without any fluff
 * @param {string} str - The string
 */
export default function cleanCpuVendor(str: string): string {
  return str
    .replace(/[\d]{1,2}th\sgen/gi, "")
    .replace(/\s+/g, " ")
    .trim();
}
