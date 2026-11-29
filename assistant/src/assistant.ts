import { JsonStateStore } from "./store.js";
import { classifyResponse } from "./tracker.js";
import { CheckInRecord } from "./types.js";
import { WhatsAppGateway } from "./whatsapp.js";

function todayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

export class AssistantService {
  constructor(
    private readonly store: JsonStateStore,
    private readonly gateway: WhatsAppGateway
  ) {}

  async onIncomingMessage(body: string): Promise<void> {
    const state = this.store.read();
    const date = todayKey();
    const response = classifyResponse(body);
    const todayPlan = state.plans[date];
    if (!todayPlan || !todayPlan.tasks.length) return;

    const task = todayPlan.tasks.find((item) => item.status !== "completed") ?? todayPlan.tasks[0];
    if (response === "started") task.status = "started";
    if (response === "completed") task.status = "completed";

    const record: CheckInRecord = {
      id: crypto.randomUUID(),
      taskId: task.id,
      scheduledAt: new Date().toISOString(),
      answeredAt: new Date().toISOString(),
      message: body,
      response,
      attempts: []
    };
    state.checkIns[date] = [...(state.checkIns[date] ?? []), record];

    if (response === "completed") {
      await this.gateway.sendMessage("Super. Sonraki goreve gec ve tekrar check-in at.");
    } else if (response === "started") {
      await this.gateway.sendMessage("Harika. 30 dk odak, sonra durum yaz.");
    } else if (response === "postponed") {
      await this.gateway.sendMessage("5 dk sonra tekrar yoklama atacağım. Hazir ol.");
    }

    this.store.write(state);
  }
}
