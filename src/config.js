import "dotenv/config";
import path from "node:path";

function cleanEnv(value, fallback = "") {
  return String(value ?? fallback).trim();
}

export const DEFAULT_PORT = Number(process.env.PORT || 3000);
const defaultDataFile = process.env.VERCEL
  ? path.join("/tmp", "store.runtime.json")
  : path.join(process.cwd(), "data", "store.runtime.json");

export const DATA_FILE = cleanEnv(process.env.DATA_FILE, defaultDataFile);
export const DATABASE_URL = cleanEnv(process.env.DATABASE_URL);
export const APP_BASE_URL = cleanEnv(process.env.APP_BASE_URL, "https://sigmaprofi.vercel.app");
export const ADMIN_TOKEN = cleanEnv(process.env.ADMIN_TOKEN);
export const TELEGRAM_BOT_TOKEN = cleanEnv(process.env.TELEGRAM_BOT_TOKEN);
export const TELEGRAM_WEBHOOK_SECRET = cleanEnv(process.env.TELEGRAM_WEBHOOK_SECRET);
export const TELEGRAM_WEBHOOK_URL = cleanEnv(process.env.TELEGRAM_WEBHOOK_URL, `${APP_BASE_URL}/api/telegram/webhook`);
export const TELEGRAM_AUTO_SETUP_WEBHOOK = cleanEnv(process.env.TELEGRAM_AUTO_SETUP_WEBHOOK, "false") === "true";
