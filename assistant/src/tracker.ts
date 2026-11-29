import { AssistantState, CheckInRecord, DayPerformance, PendingReminder } from "./types.js";

export function classifyResponse(input: string): CheckInRecord["response"] {
  const normalized = input.trim().toLowerCase();
  if (normalized.includes("baslad")) return "started";
  if (normalized.includes("bitti") || normalized.includes("tamam")) return "completed";
  if (normalized.includes("ertele") || normalized.includes("sonra")) return "postponed";
  return "unknown";
}

export function escalateReminder(reminder: PendingReminder): PendingReminder | null {
  if (reminder.level >= 2) return null;
  const minutes = reminder.level === 0 ? 5 : 15;
  const next = new Date();
  next.setMinutes(next.getMinutes() + minutes);
  return {
    ...reminder,
    fireAt: next.toISOString(),
    level: (reminder.level + 1) as 0 | 1 | 2
  };
}

export function createDayPerformance(state: AssistantState, date: string): DayPerformance {
  const plan = state.plans[date];
  const checkIns = state.checkIns[date] ?? [];
  const completedTaskCount = plan?.tasks.filter((task) => task.status === "completed").length ?? 0;
  const startedTaskCount = plan?.tasks.filter((task) => task.status === "started").length ?? 0;
  const ignoredCheckIns = checkIns.filter((c) => c.response === undefined).length;

  return {
    date,
    completedTaskCount,
    startedTaskCount,
    ignoredCheckIns,
    notes: ignoredCheckIns > 0 ? ["Check-in cevaplari gecikti veya gelmedi"] : []
  };
}
