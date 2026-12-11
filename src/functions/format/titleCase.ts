export default function titleCase(str: string): string {
  const wholeWordExceptions: string[] = [
    "PC",
    "AMD",
    "ATi",
    "OpenGL",
    "SRM",
    "iBike",
    "MiPulse",
    "CycleOps/PowerTap",
    "QUBO",
    "Drivo/Kura",
    "Power2Max",
    "NVIDIA",
    "CPU",
    "GeForce",
    "GTX",
    "GPU",
  ];

  const subStrExceptions: string[] = ["GHz"];

  let titleCaseStr: string = str.replace(/([^\W_]+[^\s-]*) */g, (s) => {
    return s.charAt(0).toUpperCase() + s.substr(1).toLowerCase();
  });

  wholeWordExceptions.forEach((ex: string) => {
    titleCaseStr = titleCaseStr.replace(
      new RegExp("\\b" + ex + "\\b", "gi"),
      ex,
    );
  });

  subStrExceptions.forEach((ex: string) => {
    titleCaseStr = titleCaseStr.replace(new RegExp(ex, "gi"), ex);
  });

  return titleCaseStr;
}
