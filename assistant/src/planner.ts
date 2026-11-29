import { DailyPlan, DailyTask, DayPerformance } from "./types.js";

function createTask(
  id: string,
  title: string,
  startAt: string,
  durationMinutes: number,
  priority: DailyTask["priority"],
  checkInEveryMinutes: number
): DailyTask {
  return {
    id,
    title,
    startAt,
    durationMinutes,
    priority,
    status: "planned",
    checkInEveryMinutes
  };
}

export function generateDailyPlan(date: string, history: DayPerformance[]): DailyPlan {
  const last = history.at(-1);
  const focusTheme =
    last && last.ignoredCheckIns > 2
      ? "discipline_recovery"
      : "deep_work_progress";

  return {
    date,
    focusTheme,
    tasks: [
      createTask("task-1", "Morning Deep Work", `${date}T09:00:00`, 90, "high", 30),
      createTask("task-2", "Execution Block", `${date}T13:30:00`, 120, "high", 45),
      createTask("task-3", "Wrap-up + Review", `${date}T20:30:00`, 45, "medium", 20)
    ]
  };
}

export function formatPlanMessage(name: string, plan: DailyPlan): string {
  const lines = plan.tasks.map(
    (task, index) =>
      `${index + 1}) ${task.title} - ${new Date(task.startAt).toLocaleTimeString("tr-TR", {
        hour: "2-digit",
        minute: "2-digit"
      })} (${task.durationMinutes} dk)`
  );

  return [
    `Gunaydın ${name}, bugunun plani hazir.`,
    ...lines,
    "Hazirsan 'basladim' yazarak ilk blokla basla."
  ].join("\n");
}
