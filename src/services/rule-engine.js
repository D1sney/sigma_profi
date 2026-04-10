import { resolveShiftTiming } from "../utils/time.js";
import { textContainsAlias } from "../utils/text.js";

function findGroup(state, message) {
  if (message.groupId) {
    const group = state.groups.find((item) => item.id === message.groupId);

    if (group) {
      return group;
    }
  }

  if (message.telegramChatId) {
    return state.groups.find((item) => String(item.telegramChatId) === String(message.telegramChatId)) || null;
  }

  return null;
}

function resolveEmployee(state, group, message) {
  const allowedIds = new Set(group.allowedEmployeeIds || []);
  const employees = state.employees.filter((employee) => allowedIds.has(employee.id));
  const telegramMatches = [];
  const captionMatches = [];

  for (const employee of employees) {
    if (message.author.telegramUserId && employee.telegramUserIds?.map(String).includes(String(message.author.telegramUserId))) {
      telegramMatches.push(employee);
    }

    if (employee.aliases?.some((alias) => textContainsAlias(message.caption, alias))) {
      captionMatches.push(employee);
    }
  }

  const combinedIds = new Set([...telegramMatches, ...captionMatches].map((employee) => employee.id));
  const combinedMatches = employees.filter((employee) => combinedIds.has(employee.id));

  if (telegramMatches.length === 1 && (captionMatches.length === 0 || captionMatches.some((employee) => employee.id === telegramMatches[0].id))) {
    return {
      status: "resolved",
      employee: telegramMatches[0],
      basis: "telegram_user"
    };
  }

  if (telegramMatches.length === 0 && captionMatches.length === 1) {
    return {
      status: "resolved",
      employee: captionMatches[0],
      basis: "caption_alias"
    };
  }

  if (combinedMatches.length === 0) {
    return {
      status: "manual_review",
      reasonCode: "employee_not_found",
      reason: "Сотрудник не определён однозначно"
    };
  }

  return {
    status: "manual_review",
    reasonCode: "employee_ambiguous",
    reason: "Найдено несколько кандидатов на сотрудника",
    candidates: combinedMatches.map((employee) => ({
      employeeId: employee.id,
      fullName: employee.fullName
    }))
  };
}

function findExistingShift(state, acceptedPayload) {
  return state.shiftRecords.find((record) => {
    return (
      record.employeeId === acceptedPayload.employeeId &&
      record.shiftDate === acceptedPayload.shiftDate &&
      record.objectName === acceptedPayload.objectName
    );
  }) || null;
}

export function evaluateMessage(state, message) {
  const duplicateMessage = state.messages.find((item) => item.sourceKey === message.sourceKey);

  if (duplicateMessage) {
    return {
      status: "rejected",
      reasonCode: "duplicate_message",
      reason: "Сообщение с таким sourceKey уже обрабатывалось"
    };
  }

  const group = findGroup(state, message);

  if (!group) {
    return {
      status: "rejected",
      reasonCode: "unknown_group",
      reason: "Группа не подключена к системе"
    };
  }

  if (group.enabledForProcessing === false) {
    return {
      status: "rejected",
      reasonCode: "group_not_configured",
      reason: "Группа обнаружена, но ещё не настроена для обработки"
    };
  }

  if (!message.hasPhoto) {
    return {
      status: "rejected",
      reasonCode: "photo_required",
      reason: "Сообщение не содержит фотографии"
    };
  }

  const employeeResult = resolveEmployee(state, group, message);

  if (employeeResult.status !== "resolved") {
    return {
      status: "manual_review",
      reasonCode: employeeResult.reasonCode,
      reason: employeeResult.reason,
      group,
      candidates: employeeResult.candidates || []
    };
  }

  const shiftTiming = resolveShiftTiming(message.sentAt, group.shiftRule || {}, group.timeZone || "Europe/Moscow");

  if (!shiftTiming.withinAllowedWindow) {
    return {
      status: "manual_review",
      reasonCode: "outside_allowed_window",
      reason: "Сообщение попало вне допустимого временного окна",
      group,
      employee: employeeResult.employee,
      shiftTiming
    };
  }

  const acceptedPayload = {
    groupId: group.id,
    groupName: group.name,
    objectName: group.objectName || group.name,
    employeeId: employeeResult.employee.id,
    employeeName: employeeResult.employee.fullName,
    shiftDate: shiftTiming.shiftDate,
    shiftTiming,
    basis: employeeResult.basis
  };

  const existingShift = findExistingShift(state, acceptedPayload);

  if (existingShift) {
    return {
      status: "rejected",
      reasonCode: "duplicate_shift",
      reason: "По сотруднику и дате уже есть подтверждённая отметка",
      existingShift
    };
  }

  return {
    status: "accepted",
    reasonCode: "accepted",
    reason: "Сообщение подтверждает выход на смену",
    group,
    employee: employeeResult.employee,
    acceptedPayload
  };
}
