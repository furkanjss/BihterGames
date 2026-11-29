import qrcode from "qrcode-terminal";
import WhatsAppWebJs from "whatsapp-web.js";
import type { Client as WhatsAppClient, Message } from "whatsapp-web.js";
import { env } from "./config.js";

const { Client, LocalAuth } = WhatsAppWebJs;

export interface WhatsAppGateway {
  sendMessage(message: string): Promise<void>;
  onMessage(handler: (body: string) => Promise<void>): void;
  init(): Promise<void>;
}

export class WhatsAppWebGateway implements WhatsAppGateway {
  private readonly client: WhatsAppClient;
  private chatId = "";

  constructor() {
    this.client = new Client({
      authStrategy: new LocalAuth({
        dataPath: env.WA_SESSION_PATH
      }),
      puppeteer: {
        headless: env.WA_HEADLESS
      }
    });
  }

  onMessage(handler: (body: string) => Promise<void>): void {
    this.client.on("message", async (message: Message) => {
      if (message.from !== this.chatId) return;
      await handler(message.body);
    });
  }

  async init(): Promise<void> {
    this.chatId = `${env.ASSISTANT_PHONE}@c.us`;
    this.client.on("qr", (qr: string) => qrcode.generate(qr, { small: true }));
    this.client.on("ready", () => {
      // no-op log hook for production startup visibility
      console.log("WhatsApp client ready");
    });
    await this.client.initialize();
  }

  async sendMessage(message: string): Promise<void> {
    if (!this.chatId) {
      throw new Error("WhatsApp is not initialized yet.");
    }
    await this.client.sendMessage(this.chatId, message);
  }
}
