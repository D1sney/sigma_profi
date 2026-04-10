import test from "node:test";
import assert from "node:assert/strict";

import { TelegramBotService } from "../src/services/telegram-bot-service.js";

test("skips setWebhook when webhook is already configured", async () => {
  const service = new TelegramBotService({
    token: "token",
    webhookUrl: "https://sigmaprofi.vercel.app/api/telegram/webhook"
  });

  let setWebhookCalls = 0;

  service.getWebhookInfo = async () => ({
    url: "https://sigmaprofi.vercel.app/api/telegram/webhook"
  });

  service.callApi = async (method) => {
    if (method === "setWebhook") {
      setWebhookCalls += 1;
    }

    return { ok: true };
  };

  const result = await service.ensureWebhook();

  assert.equal(setWebhookCalls, 0);
  assert.equal(result.reason, "already_configured");
  assert.equal(result.skipped, true);
});

test("calls setWebhook when webhook URL differs", async () => {
  const service = new TelegramBotService({
    token: "token",
    webhookUrl: "https://sigmaprofi.vercel.app/api/telegram/webhook",
    webhookSecret: "secret"
  });

  let setWebhookPayload = null;

  service.getWebhookInfo = async () => ({
    url: "https://old.example.com/webhook"
  });

  service.callApi = async (method, payload) => {
    if (method === "setWebhook") {
      setWebhookPayload = payload;
      return { ok: true };
    }

    return {};
  };

  const result = await service.ensureWebhook();

  assert.deepEqual(setWebhookPayload, {
    url: "https://sigmaprofi.vercel.app/api/telegram/webhook",
    secret_token: "secret",
    allowed_updates: ["message", "edited_message"]
  });
  assert.deepEqual(result, { ok: true });
});
