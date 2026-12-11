import { Session } from "./session";
import { System } from "./system";
import { Activity } from "./activity";

interface Report {
  version: string;
  id: string;
  session: Session;
  system: System;
  activities: Activity[];
}

export { Report };
