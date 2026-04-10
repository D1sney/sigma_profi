import {
  APP_BASE_URL,
  TELEGRAM_AUTO_SETUP_WEBHOOK,
  TELEGRAM_BOT_TOKEN,
  TELEGRAM_WEBHOOK_SECRET,
  TELEGRAM_WEBHOOK_URL
} from "./config.js";
import { ShiftAutomationService } from "./services/shift-automation-service.js";
import { TelegramBotService } from "./services/telegram-bot-service.js";
import { createStore } from "./storage/create-store.js";

const store = createStore();
const telegramBot = new TelegramBotService({
  token: TELEGRAM_BOT_TOKEN,
  webhookUrl: TELEGRAM_WEBHOOK_URL || `${APP_BASE_URL}/api/telegram/webhook`,
  webhookSecret: TELEGRAM_WEBHOOK_SECRET
});
const service = new ShiftAutomationService(store, {
  telegramBot
});

if (TELEGRAM_AUTO_SETUP_WEBHOOK && telegramBot.hasCredentials()) {
  telegramBot.ensureWebhook().catch((error) => {
    process.stderr.write(`Telegram webhook setup failed: ${error.message}\n`);
  });
}

export { store, service, telegramBot };
