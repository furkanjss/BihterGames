export type TaskStatus = "planned" | "started" | "completed" | "skipped";

export interface DailyTask {
  id: string;
  title: string;
  startAt: string;
  durationMinutes: number;
  priority: "high" | "medium" | "low";
  status: TaskStatus;
  checkInEveryMinutes: number;
}

export interface DailyPlan {
  date: string;
  focusTheme: string;
  tasks: DailyTask[];
}

export interface ReminderAttempt {
  at: string;
  reason: "plan_start" | "checkin" | "escalation" | "evening_report";
  responseStatus: "pending" | "replied" | "ignored";
}

export interface CheckInRecord {
  id: string;
  taskId: string;
  scheduledAt: string;
  answeredAt?: string;
  message: string;
  response?: "started" | "completed" | "postponed" | "unknown";
  attempts: ReminderAttempt[];
}

export interface DayPerformance {
  date: string;
  completedTaskCount: number;
  startedTaskCount: number;
  ignoredCheckIns: number;
  notes: string[];
}

export interface AssistantSettings {
  timezone: string;
  phoneNumber: string;
  name: string;
  wakeUpReminderHour: number;
  eveningReportHour: number;
}

export interface AssistantState {
  settings: AssistantSettings;
  plans: Record<string, DailyPlan>;
  checkIns: Record<string, CheckInRecord[]>;
  performance: DayPerformance[];
  pendingReminders: PendingReminder[];
}

export interface PendingReminder {
  id: string;
  taskId: string;
  date: string;
  fireAt: string;
  level: 0 | 1 | 2;
}
