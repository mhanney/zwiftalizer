/** One of the small files DIAGNOSTICS.txt is split into. */
interface DiagnosticsFile {
  name: string;
  content: string;
}

/** A section of DIAGNOSTICS.txt, e.g. "ANT+ sensors". */
interface DiagnosticsSection {
  /** The title as a file name stem, e.g. "ant-sensors". */
  id: string;
  title: string;
  /** The section's rules, without the research notes. */
  rules: DiagnosticsFile;
  /** The steps for every fix the rules name, in one or more files. */
  fixes: DiagnosticsFile[];
}

export { DiagnosticsFile, DiagnosticsSection };
