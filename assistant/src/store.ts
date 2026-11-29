import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { AssistantState } from "./types.js";

const defaultState: AssistantState = {
  settings: {
    timezone: "Europe/Istanbul",
    phoneNumber: "",
    name: "User",
    wakeUpReminderHour: 8,
    eveningReportHour: 22
  },
  plans: {},
  checkIns: {},
  performance: [],
  pendingReminders: []
};

export class JsonStateStore {
  constructor(private readonly filePath: string) {}

  read(): AssistantState {
    if (!existsSync(this.filePath)) {
      this.write(defaultState);
      return structuredClone(defaultState);
    }
    const raw = readFileSync(this.filePath, "utf8");
    return { ...defaultState, ...JSON.parse(raw) } as AssistantState;
  }

  write(state: AssistantState): void {
    mkdirSync(dirname(this.filePath), { recursive: true });
    writeFileSync(this.filePath, JSON.stringify(state, null, 2), "utf8");
  }
}
