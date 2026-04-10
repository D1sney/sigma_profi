import crypto from "node:crypto";

export function createShiftRecord(message, decision, options = {}) {
  return {
    id: crypto.randomUUID(),
    employeeId: options.employeeId || decision.acceptedPayload.employeeId,
    employeeName: options.employeeName || decision.acceptedPayload.employeeName,
    groupId: decision.acceptedPayload.groupId,
    groupName: decision.acceptedPayload.groupName,
    objectName: decision.acceptedPayload.objectName,
    shiftDate: options.shiftDate || decision.acceptedPayload.shiftDate,
    value: 1,
    sourceMessageId: message.messageId,
    sourceKey: message.sourceKey,
    sentAt: message.sentAt,
    caption: message.caption,
    originLink: message.originLink,
    createdAt: new Date().toISOString(),
    decisionSource: options.decisionSource || "system",
    basis: options.basis || decision.acceptedPayload.basis
  };
}

export function buildShiftTable(state) {
  const dates = [...new Set(state.shiftRecords.map((record) => record.shiftDate))].sort();
  const rows = state.employees.map((employee) => {
    const marks = Object.fromEntries(dates.map((date) => [date, 0]));

    for (const record of state.shiftRecords.filter((item) => item.employeeId === employee.id)) {
      marks[record.shiftDate] = record.value;
    }

    return {
      employeeId: employee.id,
      employeeName: employee.fullName,
      marks
    };
  });

  return {
    dates,
    rows
  };
}
