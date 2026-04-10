export class TelegramBotService {
  constructor(options = {}) {
    this.token = options.token || "";
    this.webhookUrl = options.webhookUrl || "";
    this.webhookSecret = options.webhookSecret || "";
    this.ensureWebhookPromise = null;
  }

  hasCredentials() {
    return Boolean(this.token);
  }

  async callApi(method, payload = {}) {
    if (!this.hasCredentials()) {
      throw new Error("Telegram bot token is not configured");
    }

    const response = await fetch(`https://api.telegram.org/bot${this.token}/${method}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    const data = await response.json();

    if (!data.ok) {
      throw new Error(data.description || `Telegram API error on ${method}`);
    }

    return data.result;
  }

  async sendMessage(chatId, text) {
    if (!this.hasCredentials()) {
      return { skipped: true };
    }

    return this.callApi("sendMessage", {
      chat_id: chatId,
      text
    });
  }

  async getWebhookInfo() {
    if (!this.hasCredentials()) {
      return { configured: false };
    }

    return this.callApi("getWebhookInfo");
  }

  async getMe() {
    if (!this.hasCredentials()) {
      return { configured: false };
    }

    return this.callApi("getMe");
  }

  async ensureWebhook() {
    if (!this.hasCredentials() || !this.webhookUrl) {
      return { configured: false, reason: "missing_credentials_or_url" };
    }

    if (!this.ensureWebhookPromise) {
      this.ensureWebhookPromise = (async () => {
        const webhookInfo = await this.getWebhookInfo();

        if (webhookInfo?.url === this.webhookUrl) {
          return {
            configured: true,
            skipped: true,
            reason: "already_configured",
            webhookInfo
          };
        }

        return this.callApi("setWebhook", {
          url: this.webhookUrl,
          secret_token: this.webhookSecret || undefined,
          allowed_updates: ["message", "edited_message"]
        });
      })().catch((error) => {
        this.ensureWebhookPromise = null;
        throw error;
      });
    }

    return this.ensureWebhookPromise;
  }
}
