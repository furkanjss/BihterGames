import { AssistantService } from "./assistant.js";
import { env } from "./config.js";
import { startSchedulers } from "./scheduler.js";
import { startHealthServer } from "./health.js";
import { JsonStateStore } from "./store.js";
import { WhatsAppWebGateway } from "./whatsapp.js";

async function main(): Promise<void> {
  const store = new JsonStateStore("data/state.json");
  const initial = store.read();
  initial.settings.name = env.ASSISTANT_NAME;
  initial.settings.phoneNumber = env.ASSISTANT_PHONE;
  initial.settings.timezone = env.ASSISTANT_TIMEZONE;
  initial.settings.wakeUpReminderHour = env.PLAN_HOUR;
  initial.settings.eveningReportHour = env.EVENING_REPORT_HOUR;
  store.write(initial);

  const gateway = new WhatsAppWebGateway();
  const service = new AssistantService(store, gateway);
  gateway.onMessage((body) => service.onIncomingMessage(body));

  await gateway.init();
  startSchedulers(store, gateway);
  startHealthServer();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
