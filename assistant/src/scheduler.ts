import cron from "node-cron";
import { formatPlanMessage, generateDailyPlan } from "./planner.js";
import { JsonStateStore } from "./store.js";
import { createDayPerformance, escalateReminder } from "./tracker.js";
import { PendingReminder } from "./types.js";
import { WhatsAppGateway } from "./whatsapp.js";

function dateKey(now = new Date()): string {
  return now.toISOString().slice(0, 10);
}

export function startSchedulers(store: JsonStateStore, gateway: WhatsAppGateway): void {
  const settings = store.read().settings;
  const planCron = `0 ${settings.wakeUpReminderHour} * * *`;
  const reportCron = `0 ${settings.eveningReportHour} * * *`;

  const options = { timezone: settings.timezone };

  cron.schedule("0 * * * *", async () => {
    const state = store.read();
    const now = new Date();
    const today = dateKey(now);
    const due = state.pendingReminders.filter((r) => new Date(r.fireAt) <= now);
    if (!due.length) return;

    for (const reminder of due) {
      await gateway.sendMessage(
        reminder.level === 0
          ? "Kalk calis. 5 dk icinde basladim yaz."
          : reminder.level === 1
            ? "Hala cevap yok. Simdi basla ve basladim yaz."
            : "Son uyari: odaklan ve hemen ise giris yap."
      );
      const escalated = escalateReminder(reminder);
      if (escalated) {
        state.pendingReminders.push(escalated);
      }
    }

    state.pendingReminders = state.pendingReminders.filter((r) => !due.some((d) => d.id === r.id));
    state.checkIns[today] = state.checkIns[today] ?? [];
    store.write(state);
  }, options);

  cron.schedule(planCron, async () => {
    const state = store.read();
    const today = dateKey();
    const plan = generateDailyPlan(today, state.performance);
    state.plans[today] = plan;

    state.pendingReminders = [
      ...state.pendingReminders,
      ...plan.tasks.map<PendingReminder>((task) => ({
        id: `${today}-${task.id}`,
        date: today,
        taskId: task.id,
        fireAt: task.startAt,
        level: 0
      }))
    ];

    await gateway.sendMessage(formatPlanMessage(state.settings.name, plan));
    store.write(state);
  }, options);

  cron.schedule(reportCron, async () => {
    const state = store.read();
    const today = dateKey();
    const performance = createDayPerformance(state, today);
    state.performance.push(performance);
    await gateway.sendMessage(
      `Gun sonu raporu:\nTamamlanan: ${performance.completedTaskCount}\nBaslanan: ${performance.startedTaskCount}\nCevapsiz check-in: ${performance.ignoredCheckIns}`
    );
    store.write(state);
  }, options);
}
