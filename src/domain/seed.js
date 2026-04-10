function createDemoGroups() {
  return [
    {
      id: "group_north",
      name: "\u0421\u0435\u0432\u0435\u0440\u043d\u044b\u0439 \u043f\u043e\u0441\u0442",
      telegramChatId: "-1001234567890",
      objectName: "\u041f\u043e\u0441\u0442 \u0421\u0435\u0432\u0435\u0440",
      timeZone: "Europe/Moscow",
      status: "active",
      source: "seed",
      enabledForProcessing: true,
      allowedEmployeeIds: ["emp_ivanov", "emp_petrov"],
      shiftRule: {
        rolloverBefore: "05:00",
        allowedWindows: [
          { start: "06:00", end: "10:00" },
          { start: "18:00", end: "22:00" }
        ]
      }
    },
    {
      id: "group_south",
      name: "\u042e\u0436\u043d\u044b\u0439 \u043f\u043e\u0441\u0442",
      telegramChatId: "-1009876543210",
      objectName: "\u041f\u043e\u0441\u0442 \u042e\u0433",
      timeZone: "Europe/Moscow",
      status: "active",
      source: "seed",
      enabledForProcessing: true,
      allowedEmployeeIds: ["emp_sidorov", "emp_smirnov"],
      shiftRule: {
        rolloverBefore: "05:00",
        allowedWindows: [
          { start: "07:00", end: "11:00" },
          { start: "19:00", end: "23:00" }
        ]
      }
    }
  ];
}

function createDemoEmployees(now) {
  return [
    {
      id: "emp_ivanov",
      fullName: "\u0418\u0432\u0430\u043d\u043e\u0432 \u0418\u0432\u0430\u043d",
      aliases: ["\u0438\u0432\u0430\u043d\u043e\u0432", "\u0438\u0432\u0430\u043d", "ivanov"],
      telegramUserIds: ["1111"],
      status: "active",
      createdVia: "seed",
      createdAt: now
    },
    {
      id: "emp_petrov",
      fullName: "\u041f\u0435\u0442\u0440\u043e\u0432 \u041f\u0435\u0442\u0440",
      aliases: ["\u043f\u0435\u0442\u0440\u043e\u0432", "\u043f\u0435\u0442\u0440", "petrov"],
      telegramUserIds: ["2222"],
      status: "active",
      createdVia: "seed",
      createdAt: now
    },
    {
      id: "emp_sidorov",
      fullName: "\u0421\u0438\u0434\u043e\u0440\u043e\u0432 \u0421\u0438\u0434\u043e\u0440",
      aliases: ["\u0441\u0438\u0434\u043e\u0440\u043e\u0432", "\u0441\u0438\u0434\u043e\u0440", "sidorov"],
      telegramUserIds: ["3333"],
      status: "active",
      createdVia: "seed",
      createdAt: now
    },
    {
      id: "emp_smirnov",
      fullName: "\u0421\u043c\u0438\u0440\u043d\u043e\u0432 \u0421\u0435\u043c\u0435\u043d",
      aliases: ["\u0441\u043c\u0438\u0440\u043d\u043e\u0432", "\u0441\u0435\u043c\u0435\u043d", "smirnov"],
      telegramUserIds: ["4444"],
      status: "active",
      createdVia: "seed",
      createdAt: now
    }
  ];
}

export function createSeedState(options = {}) {
  const now = new Date().toISOString();
  const includeDemoData = Boolean(options.includeDemoData);

  return {
    meta: {
      version: 1,
      createdAt: now,
      updatedAt: now
    },
    groups: includeDemoData ? createDemoGroups() : [],
    employees: includeDemoData ? createDemoEmployees(now) : [],
    messages: [],
    processingLogs: [],
    manualReviewTasks: [],
    shiftRecords: [],
    registrationSessions: []
  };
}

function pickArray(value, fallback) {
  return Array.isArray(value) ? value : fallback;
}

function normalizeSourceState(state) {
  if (typeof state === "string") {
    try {
      const parsed = JSON.parse(state);
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch {
      return {};
    }
  }

  return state && typeof state === "object" ? state : {};
}

export function normalizeStateShape(state) {
  const seed = createSeedState();
  const source = normalizeSourceState(state);

  return {
    ...source,
    meta: {
      ...seed.meta,
      ...(source.meta || {}),
      version: Math.max(Number(source.meta?.version || 0), 2)
    },
    groups: pickArray(source.groups, seed.groups),
    employees: pickArray(source.employees, seed.employees),
    messages: pickArray(source.messages, []),
    processingLogs: pickArray(source.processingLogs, pickArray(source.logs, [])),
    manualReviewTasks: pickArray(source.manualReviewTasks, pickArray(source.manualReview, [])),
    shiftRecords: pickArray(source.shiftRecords, pickArray(source.shifts, [])),
    registrationSessions: pickArray(source.registrationSessions, [])
  };
}
