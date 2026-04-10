import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";

import { createSeedState } from "../src/domain/seed.js";
import { normalizeStateShape } from "../src/domain/seed.js";
import { JsonFileStore } from "../src/storage/json-file-store.js";
import { ShiftAutomationService } from "../src/services/shift-automation-service.js";

async function createService() {
  const filePath = path.join(os.tmpdir(), `sigma-profi-${crypto.randomUUID()}.json`);
  const store = new JsonFileStore(filePath, {
    seedFactory: () => createSeedState({ includeDemoData: true })
  });
  const service = new ShiftAutomationService(store);
  await store.ensureReady();

  return {
    service,
    cleanup: () => fs.rm(filePath, { force: true })
  };
}

test("accepts an obvious shift confirmation", async () => {
  const { service, cleanup } = await createService();

  try {
    const result = await service.ingestCustomMessage({
      messageId: "msg-1",
      groupId: "group_north",
      caption: "Иванов заступил на смену",
      hasPhoto: true,
      photoIds: ["ph-1"],
      sentAt: "2026-04-10T07:30:00+03:00",
      author: {
        telegramUserId: "1111",
        displayName: "Иван Иванов"
      }
    });

    assert.equal(result.decision.status, "accepted");

    const shifts = await service.listShiftRecords();
    assert.equal(shifts.length, 1);
    assert.equal(shifts[0].employeeId, "emp_ivanov");
    assert.equal(shifts[0].shiftDate, "2026-04-10");

    const logs = await service.listLogs();
    assert.equal(logs.length, 1);
    assert.equal(logs[0].groupName, "Северный пост");
    assert.equal(logs[0].employeeName, "Иванов Иван");
  } finally {
    await cleanup();
  }
});

test("rejects duplicate message by source key", async () => {
  const { service, cleanup } = await createService();

  try {
    await service.ingestCustomMessage({
      messageId: "msg-2",
      groupId: "group_north",
      caption: "Иванов заступил",
      hasPhoto: true,
      sentAt: "2026-04-10T07:40:00+03:00",
      author: {
        telegramUserId: "1111"
      }
    });

    const duplicate = await service.ingestCustomMessage({
      messageId: "msg-2",
      groupId: "group_north",
      caption: "Иванов заступил",
      hasPhoto: true,
      sentAt: "2026-04-10T07:40:00+03:00",
      author: {
        telegramUserId: "1111"
      }
    });

    assert.equal(duplicate.decision.status, "rejected");
    assert.equal(duplicate.decision.reasonCode, "duplicate_message");
  } finally {
    await cleanup();
  }
});

test("sends ambiguous employee match to manual review", async () => {
  const { service, cleanup } = await createService();

  try {
    const result = await service.ingestCustomMessage({
      messageId: "msg-3",
      groupId: "group_north",
      caption: "Иванов и Петров заступили на смену",
      hasPhoto: true,
      sentAt: "2026-04-10T08:00:00+03:00",
      author: {
        telegramUserId: "9999"
      }
    });

    assert.equal(result.decision.status, "manual_review");
    assert.equal(result.decision.reasonCode, "employee_ambiguous");

    const tasks = await service.listManualReviewTasks();
    assert.equal(tasks.length, 1);
    assert.equal(tasks[0].status, "open");
  } finally {
    await cleanup();
  }
});

test("sends message outside allowed time window to manual review", async () => {
  const { service, cleanup } = await createService();

  try {
    const result = await service.ingestCustomMessage({
      messageId: "msg-4",
      groupId: "group_north",
      caption: "Иванов заступил",
      hasPhoto: true,
      sentAt: "2026-04-10T12:30:00+03:00",
      author: {
        telegramUserId: "1111"
      }
    });

    assert.equal(result.decision.status, "manual_review");
    assert.equal(result.decision.reasonCode, "outside_allowed_window");
  } finally {
    await cleanup();
  }
});

test("sends text-only employee signal to manual review with detailed context", async () => {
  const { service, cleanup } = await createService();

  try {
    const result = await service.ingestCustomMessage({
      messageId: "msg-4a",
      groupId: "group_north",
      text: "Иванов Иван",
      sentAt: "2026-04-10T07:15:00+03:00",
      author: {
        telegramUserId: "7777",
        username: "ivan_worker",
        displayName: "Иван Вахтовик"
      }
    });

    assert.equal(result.decision.status, "manual_review");
    assert.equal(result.decision.reasonCode, "photo_missing");

    const [task] = await service.listManualReviewTasks();
    assert.equal(task.messageShape, "text_only");
    assert.equal(task.groupName, "Северный пост");
    assert.equal(task.authorUsername, "ivan_worker");
    assert.match(task.summary, /только текст/u);
  } finally {
    await cleanup();
  }
});

test("manual review correction creates a shift record", async () => {
  const { service, cleanup } = await createService();

  try {
    await service.ingestCustomMessage({
      messageId: "msg-5",
      groupId: "group_north",
      caption: "Проверить вручную",
      hasPhoto: true,
      sentAt: "2026-04-10T12:45:00+03:00",
      author: {
        telegramUserId: "1111"
      }
    });

    const [task] = await service.listManualReviewTasks();

    const result = await service.resolveManualReview(task.id, {
      action: "correct",
      employeeId: "emp_ivanov",
      shiftDate: "2026-04-10",
      note: "Подтверждено оператором"
    });

    assert.equal(result.message.processingStatus, "accepted");

    const shifts = await service.listShiftRecords();
    assert.equal(shifts.length, 1);
    assert.equal(shifts[0].decisionSource, "manual_review");

    const logs = await service.listLogs();
    assert.equal(logs[0].groupName, "Северный пост");
    assert.equal(logs[0].employeeName, "Иванов Иван");
  } finally {
    await cleanup();
  }
});

test("registers employee through private telegram flow", async () => {
  const { service, cleanup } = await createService();

  try {
    const start = await service.ingestTelegramUpdate({
      message: {
        message_id: 10,
        chat: { id: 5555, type: "private" },
        from: { id: 5555, first_name: "Иван" },
        text: "/register",
        date: 1775800000
      }
    });

    assert.equal(start.mode, "registration");

    await service.ingestTelegramUpdate({
      message: {
        message_id: 11,
        chat: { id: 5555, type: "private" },
        from: { id: 5555, first_name: "Иван" },
        text: "Сергеев Сергей",
        date: 1775800001
      }
    });

    const finish = await service.ingestTelegramUpdate({
      message: {
        message_id: 12,
        chat: { id: 5555, type: "private" },
        from: { id: 5555, first_name: "Иван" },
        text: "Сергеев, Сергей",
        date: 1775800002
      }
    });

    assert.equal(finish.mode, "registration");

    const employees = await service.listEmployees();
    const employee = employees.find((item) => item.fullName === "Сергеев Сергей");
    assert.ok(employee);
    assert.ok(employee.telegramUserIds.includes("5555"));
  } finally {
    await cleanup();
  }
});

test("auto-discovers telegram group and keeps it visible in web data", async () => {
  const { service, cleanup } = await createService();

  try {
    const result = await service.ingestTelegramUpdate({
      message: {
        message_id: 20,
        chat: { id: -100555000111, type: "supergroup", title: "Новая группа" },
        from: { id: 1111, first_name: "Иван" },
        caption: "Иванов заступил на смену",
        photo: [{ file_id: "ph-x" }],
        date: 1775800100
      }
    });

    assert.equal(result.decision.status, "rejected");
    assert.equal(result.decision.reasonCode, "group_not_configured");

    const groups = await service.listGroups();
    const discovered = groups.find((group) => String(group.telegramChatId) === "-100555000111");
    assert.ok(discovered);
    assert.equal(discovered.status, "discovered");
    assert.equal(discovered.enabledForProcessing, false);
  } finally {
    await cleanup();
  }
});

test("normalizes legacy state shape for dashboard endpoints", async () => {
  const filePath = path.join(os.tmpdir(), `sigma-profi-legacy-${crypto.randomUUID()}.json`);

  try {
    await fs.writeFile(
      filePath,
      JSON.stringify({
        meta: {
          version: 1,
          createdAt: "2026-04-10T00:00:00.000Z",
          updatedAt: "2026-04-10T00:00:00.000Z"
        },
        logs: [],
        manualReview: [],
        shifts: []
      }),
      "utf8"
    );

    const service = new ShiftAutomationService(new JsonFileStore(filePath));

    const [groups, employees, logs, config] = await Promise.all([
      service.listGroups(),
      service.listEmployees(),
      service.listLogs(),
      service.getConfig()
    ]);

    assert.equal(groups.length, 0);
    assert.equal(employees.length, 0);
    assert.deepEqual(logs, []);
    assert.equal(config.groups.length, 0);
    assert.equal(config.employees.length, 0);
  } finally {
    await fs.rm(filePath, { force: true });
  }
});

test("normalizes stringified state payload from legacy postgres rows", () => {
  const normalized = normalizeStateShape(JSON.stringify({
    meta: {
      version: 1
    },
    registrationSessions: [
      {
        telegramUserId: "5555",
        status: "active",
        step: "awaiting_aliases"
      }
    ]
  }));

  assert.equal(normalized.registrationSessions.length, 1);
  assert.equal(normalized.registrationSessions[0].telegramUserId, "5555");
  assert.equal(normalized.groups.length, 0);
  assert.equal(normalized.employees.length, 0);
});
