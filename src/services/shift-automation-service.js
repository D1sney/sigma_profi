import crypto from "node:crypto";

import { APP_BASE_URL, TELEGRAM_WEBHOOK_URL } from "../config.js";
import { normalizeText } from "../utils/text.js";
import { evaluateMessage } from "./rule-engine.js";
import { normalizeCustomMessage, normalizeTelegramUpdate } from "./normalizers.js";
import { buildShiftTable, createShiftRecord } from "./shift-table-adapter.js";

function createProcessingLog(message, decision) {
  const employeeName =
    decision.acceptedPayload?.employeeName ||
    decision.employee?.fullName ||
    null;
  const employeeId =
    decision.acceptedPayload?.employeeId ||
    decision.employee?.id ||
    null;

  return {
    id: crypto.randomUUID(),
    sourceKey: message.sourceKey,
    messageId: message.messageId,
    groupId: message.groupId,
    groupName: message.groupName || decision.group?.name || null,
    telegramChatId: message.telegramChatId,
    employeeId,
    employeeName,
    status: decision.status,
    reasonCode: decision.reasonCode,
    reason: decision.reason,
    processedAt: new Date().toISOString()
  };
}

function createManualReviewTask(message, decision) {
  return {
    id: crypto.randomUUID(),
    sourceKey: message.sourceKey,
    messageId: message.messageId,
    status: "open",
    createdAt: new Date().toISOString(),
    reasonCode: decision.reasonCode,
    reason: decision.reason,
    suggestedEmployeeId: decision.employee?.id || null,
    suggestedShiftDate: decision.shiftTiming?.shiftDate || decision.acceptedPayload?.shiftDate || null,
    candidates: decision.candidates || []
  };
}

function applyDecision(state, message, decision) {
  const storedMessage = {
    ...message,
    groupId: message.groupId || decision.group?.id || message.groupId,
    groupName: message.groupName || decision.group?.name || message.groupName,
    telegramChatId: message.telegramChatId || String(decision.group?.telegramChatId || message.telegramChatId || ""),
    processingStatus: decision.status,
    processingReasonCode: decision.reasonCode,
    processingReason: decision.reason,
    processedAt: new Date().toISOString()
  };

  state.messages.push(storedMessage);

  const log = createProcessingLog(storedMessage, decision);
  state.processingLogs.push(log);

  let manualReviewTask = null;
  let shiftRecord = null;

  if (decision.status === "accepted") {
    shiftRecord = createShiftRecord(storedMessage, decision);
    state.shiftRecords.push(shiftRecord);
  }

  if (decision.status === "manual_review") {
    manualReviewTask = createManualReviewTask(storedMessage, decision);
    state.manualReviewTasks.push(manualReviewTask);
  }

  return {
    message: storedMessage,
    decision,
    log,
    manualReviewTask,
    shiftRecord
  };
}

function createAutoDiscoveredGroup(message) {
  return {
    id: `group_auto_${String(message.telegramChatId).replace(/[^0-9]/g, "")}`,
    name: message.groupName || `Telegram group ${message.telegramChatId}`,
    telegramChatId: String(message.telegramChatId),
    objectName: message.groupName || "Не указан",
    timeZone: "Europe/Moscow",
    status: "discovered",
    source: "telegram_auto",
    enabledForProcessing: false,
    allowedEmployeeIds: [],
    shiftRule: {
      rolloverBefore: "05:00",
      allowedWindows: []
    },
    discoveredAt: new Date().toISOString()
  };
}

function ensureGroupKnown(state, message) {
  if (!message.telegramChatId || !["group", "supergroup"].includes(message.chatType || "")) {
    return null;
  }

  const existing = state.groups.find((group) => String(group.telegramChatId) === String(message.telegramChatId));

  if (existing) {
    existing.name = message.groupName || existing.name;
    existing.objectName = existing.objectName || existing.name;
    return existing;
  }

  const created = createAutoDiscoveredGroup(message);
  state.groups.push(created);
  return created;
}

function inferAliasesFromFullName(fullName) {
  const normalized = normalizeText(fullName);
  const tokens = normalized.split(" ").filter(Boolean);
  return [...new Set([normalized, ...tokens])];
}

function findEmployeeByTelegramUserId(state, telegramUserId) {
  return state.employees.find((employee) => employee.telegramUserIds?.map(String).includes(String(telegramUserId))) || null;
}

function createRegistrationReply(result) {
  return {
    ok: true,
    mode: "registration",
    ...result
  };
}

export class ShiftAutomationService {
  constructor(store, options = {}) {
    this.store = store;
    this.telegramBot = options.telegramBot || null;
  }

  async ingestCustomMessage(payload) {
    return this.processMessage(normalizeCustomMessage(payload));
  }

  async ingestTelegramUpdate(payload) {
    const normalized = normalizeTelegramUpdate(payload);

    if (normalized.chatType === "private") {
      const result = await this.handlePrivateTelegramRegistration(normalized);

      if (this.telegramBot?.hasCredentials() && result.replyText) {
        await this.telegramBot.sendMessage(normalized.telegramChatId, result.replyText);
      }

      return result;
    }

    return this.store.transact((state) => {
      ensureGroupKnown(state, normalized);
      const decision = evaluateMessage(state, normalized);
      return applyDecision(state, normalized, decision);
    });
  }

  async handlePrivateTelegramRegistration(message) {
    return this.store.transact((state) => {
      const userId = String(message.author.telegramUserId || "");
      const chatId = String(message.telegramChatId || userId);
      const text = String(message.text || "").trim();

      if (!userId) {
        throw new Error("Private Telegram registration requires telegram user id");
      }

      state.registrationSessions ||= [];
      const existingEmployee = findEmployeeByTelegramUserId(state, userId);
      let session = state.registrationSessions.find((item) => item.telegramUserId === userId && item.status === "active");

      if (text === "/status") {
        return createRegistrationReply({
          replyText: existingEmployee
            ? `Вы зарегистрированы как: ${existingEmployee.fullName}`
            : "Вы ещё не зарегистрированы. Отправьте /register, чтобы начать.",
          employee: existingEmployee
        });
      }

      if (text === "/start" || text === "/register") {
        if (existingEmployee) {
          return createRegistrationReply({
            replyText: `Вы уже зарегистрированы как ${existingEmployee.fullName}. Если нужно обновить данные, обратитесь к администратору.`,
            employee: existingEmployee
          });
        }

        if (!session) {
          session = {
            id: crypto.randomUUID(),
            telegramUserId: userId,
            chatId,
            step: "awaiting_full_name",
            status: "active",
            createdAt: new Date().toISOString()
          };
          state.registrationSessions.push(session);
        } else {
          session.step = "awaiting_full_name";
          session.draft = {};
        }

        return createRegistrationReply({
          session,
          replyText: "Регистрация сотрудника начата. Отправьте ваше ФИО одним сообщением."
        });
      }

      if (!session) {
        return createRegistrationReply({
          replyText: "Чтобы зарегистрироваться, отправьте /register в личные сообщения боту."
        });
      }

      if (session.step === "awaiting_full_name") {
        if (!text) {
          return createRegistrationReply({
            replyText: "Не удалось прочитать ФИО. Отправьте ФИО текстом одним сообщением."
          });
        }

        session.step = "awaiting_aliases";
        session.draft = {
          ...(session.draft || {}),
          fullName: text
        };

        return createRegistrationReply({
          session,
          replyText: "Теперь отправьте алиасы через запятую. Например: Иванов, Иван. Если алиасы не нужны, отправьте skip."
        });
      }

      if (session.step === "awaiting_aliases") {
        const fullName = session.draft?.fullName;

        if (!fullName) {
          session.step = "awaiting_full_name";
          return createRegistrationReply({
            session,
            replyText: "Сессия регистрации сбилась. Отправьте ФИО заново."
          });
        }

        const extraAliases =
          normalizeText(text) === "skip"
            ? []
            : text
                .split(",")
                .map((item) => normalizeText(item))
                .filter(Boolean);

        const aliases = [...new Set([...inferAliasesFromFullName(fullName), ...extraAliases])];
        let employee = state.employees.find((item) => normalizeText(item.fullName) === normalizeText(fullName));

        if (!employee) {
          employee = {
            id: `emp_${crypto.randomUUID().slice(0, 8)}`,
            fullName,
            aliases,
            telegramUserIds: [userId],
            status: "active",
            createdVia: "telegram_dm",
            createdAt: new Date().toISOString()
          };
          state.employees.push(employee);
        } else {
          employee.telegramUserIds = [...new Set([...(employee.telegramUserIds || []), userId])];
          employee.aliases = [...new Set([...(employee.aliases || []), ...aliases])];
        }

        session.status = "completed";
        session.completedAt = new Date().toISOString();
        session.employeeId = employee.id;

        return createRegistrationReply({
          employee,
          replyText: `Регистрация завершена. Вы добавлены как ${employee.fullName}. Теперь бот сможет использовать ваш Telegram-аккаунт для сопоставления в группах.`
        });
      }

      return createRegistrationReply({
        replyText: "Неизвестное состояние регистрации. Отправьте /register, чтобы начать заново."
      });
    });
  }

  async processMessage(message) {
    return this.store.transact((state) => {
      const decision = evaluateMessage(state, message);
      return applyDecision(state, message, decision);
    });
  }

  async listMessages() {
    const state = await this.store.snapshot();
    return state.messages;
  }

  async listLogs() {
    const state = await this.store.snapshot();
    return [...state.processingLogs].sort((left, right) => right.processedAt.localeCompare(left.processedAt));
  }

  async listManualReviewTasks() {
    const state = await this.store.snapshot();
    return state.manualReviewTasks;
  }

  async listShiftRecords() {
    const state = await this.store.snapshot();
    return state.shiftRecords;
  }

  async listGroups() {
    const state = await this.store.snapshot();
    return state.groups;
  }

  async listEmployees() {
    const state = await this.store.snapshot();
    return state.employees;
  }

  async listRegistrationSessions() {
    const state = await this.store.snapshot();
    return state.registrationSessions || [];
  }

  async getShiftTable() {
    const state = await this.store.snapshot();
    return buildShiftTable(state);
  }

  async getConfig() {
    const state = await this.store.snapshot();
    return {
      appBaseUrl: APP_BASE_URL,
      telegramWebhookUrl: TELEGRAM_WEBHOOK_URL,
      groups: state.groups,
      employees: state.employees
    };
  }

  async getTelegramStatus() {
    const botConfigured = Boolean(this.telegramBot?.hasCredentials());

    if (!botConfigured) {
      return {
        configured: false,
        appBaseUrl: APP_BASE_URL,
        expectedWebhookUrl: TELEGRAM_WEBHOOK_URL
      };
    }

    const [me, webhookInfo] = await Promise.all([this.telegramBot.getMe(), this.telegramBot.getWebhookInfo()]);

    return {
      configured: true,
      appBaseUrl: APP_BASE_URL,
      expectedWebhookUrl: TELEGRAM_WEBHOOK_URL,
      me,
      webhookInfo
    };
  }

  async setupTelegramWebhook() {
    if (!this.telegramBot) {
      throw new Error("Telegram bot service is not configured");
    }

    const result = await this.telegramBot.ensureWebhook();
    const webhookInfo = await this.telegramBot.getWebhookInfo();

    return {
      result,
      webhookInfo
    };
  }

  async configureGroup(groupId, payload) {
    return this.store.transact((state) => {
      const group = state.groups.find((item) => item.id === groupId);

      if (!group) {
        throw new Error("Group not found");
      }

      if (payload?.objectName) {
        group.objectName = payload.objectName;
      }

      if (payload?.name) {
        group.name = payload.name;
      }

      if (payload?.timeZone) {
        group.timeZone = payload.timeZone;
      }

      if (Array.isArray(payload?.allowedEmployeeIds)) {
        group.allowedEmployeeIds = payload.allowedEmployeeIds;
      }

      if (payload?.shiftRule) {
        group.shiftRule = payload.shiftRule;
      }

      if (typeof payload?.enabledForProcessing === "boolean") {
        if (payload.enabledForProcessing && !Array.isArray(payload?.allowedEmployeeIds) && (!group.allowedEmployeeIds || group.allowedEmployeeIds.length === 0)) {
          group.allowedEmployeeIds = state.employees.map((employee) => employee.id);
        }

        group.enabledForProcessing = payload.enabledForProcessing;
        group.status = payload.enabledForProcessing ? "active" : group.status;
      }

      group.updatedAt = new Date().toISOString();

      return group;
    });
  }

  async reseed() {
    return this.store.reseed();
  }

  async resolveManualReview(taskId, payload) {
    return this.store.transact((state) => {
      const task = state.manualReviewTasks.find((item) => item.id === taskId);

      if (!task) {
        throw new Error("Manual review task not found");
      }

      if (task.status !== "open") {
        throw new Error("Manual review task already resolved");
      }

      const message = state.messages.find((item) => item.sourceKey === task.sourceKey);

      if (!message) {
        throw new Error("Source message not found");
      }

      const action = payload?.action;

      if (!["approve", "correct", "reject"].includes(action)) {
        throw new Error("Unsupported action");
      }

      task.status = "resolved";
      task.resolvedAt = new Date().toISOString();
      task.resolution = action;
      task.note = payload?.note || null;

      let shiftRecord = null;

      if (action === "reject") {
        message.processingStatus = "rejected";
        message.processingReasonCode = "manual_reject";
        message.processingReason = payload?.note || "Отклонено оператором";
      } else {
        const employeeId = payload?.employeeId || task.suggestedEmployeeId;
        const shiftDate = payload?.shiftDate || task.suggestedShiftDate;
        const employee = state.employees.find((item) => item.id === employeeId);
        const group =
          state.groups.find((item) => item.id === message.groupId) ||
          state.groups.find((item) => String(item.telegramChatId) === String(message.telegramChatId));

        if (!employee) {
          throw new Error("Employee not found for manual review resolution");
        }

        if (!shiftDate) {
          throw new Error("shiftDate is required for manual review resolution");
        }

        const duplicateShift = state.shiftRecords.find((record) => record.employeeId === employee.id && record.shiftDate === shiftDate);

        if (duplicateShift) {
          throw new Error("Duplicate shift detected during manual review resolution");
        }

        const decision = {
          acceptedPayload: {
            groupId: group?.id || message.groupId,
            groupName: group?.name || message.groupName || "Не указана",
            objectName: group?.objectName || message.groupName || "Не указан",
            employeeId: employee.id,
            employeeName: employee.fullName,
            shiftDate,
            basis: action === "approve" ? "manual_approve" : "manual_correct"
          }
        };

        shiftRecord = createShiftRecord(message, decision, {
          employeeId: employee.id,
          employeeName: employee.fullName,
          shiftDate,
          decisionSource: "manual_review",
          basis: action === "approve" ? "manual_approve" : "manual_correct"
        });

        state.shiftRecords.push(shiftRecord);
        message.processingStatus = "accepted";
        message.processingReasonCode = action === "approve" ? "manual_approve" : "manual_correct";
        message.processingReason = payload?.note || "Подтверждено оператором";
      }

      state.processingLogs.push({
        id: crypto.randomUUID(),
        sourceKey: message.sourceKey,
        messageId: message.messageId,
        groupId: message.groupId,
        telegramChatId: message.telegramChatId,
        status: message.processingStatus,
        reasonCode: message.processingReasonCode,
        reason: message.processingReason,
        processedAt: new Date().toISOString()
      });

      return {
        task,
        message,
        shiftRecord
      };
    });
  }
}
