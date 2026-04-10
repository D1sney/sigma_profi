export function renderDashboardHtml() {
  return `<!doctype html>
<html lang="ru">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Sigma Profi Dashboard</title>
    <style>
      :root {
        --bg: #f6f4ef;
        --panel: #fffdf8;
        --border: #d9d3c7;
        --text: #1d1b18;
        --muted: #6b665d;
        --accent: #0f766e;
        --accent-2: #c2410c;
        --accent-3: #475569;
        --error-bg: #fff2eb;
        --error-border: #efc2ae;
        --success-bg: #ecfaf7;
        --success-border: #9fd4ca;
        --info-bg: #f2fbf9;
        --info-border: #b8d8d2;
      }
      * { box-sizing: border-box; }
      body {
        margin: 0;
        font-family: "Segoe UI", Tahoma, sans-serif;
        background: radial-gradient(circle at top left, #fff, #f2eee4 55%, #ece4d4 100%);
        color: var(--text);
      }
      .shell {
        max-width: 1360px;
        margin: 0 auto;
        padding: 24px;
      }
      .hero {
        display: grid;
        gap: 14px;
        padding: 24px;
        border: 1px solid var(--border);
        border-radius: 20px;
        background: linear-gradient(135deg, #fffcf5, #f4efe1);
        box-shadow: 0 10px 30px rgba(63, 44, 19, 0.08);
      }
      .hero h1 {
        margin: 0;
        font-size: 34px;
      }
      .hero p {
        margin: 0;
        color: var(--muted);
        max-width: 920px;
        line-height: 1.5;
      }
      .toolbar {
        display: flex;
        flex-wrap: wrap;
        gap: 12px;
        margin-top: 10px;
      }
      input, button, textarea, select {
        font: inherit;
      }
      input, textarea, select {
        width: 100%;
        padding: 10px 12px;
        border-radius: 12px;
        border: 1px solid var(--border);
        background: white;
      }
      button {
        padding: 10px 14px;
        border: none;
        border-radius: 12px;
        background: var(--accent);
        color: white;
        cursor: pointer;
      }
      button.secondary {
        background: var(--accent-2);
      }
      button.ghost {
        background: var(--accent-3);
      }
      button:disabled {
        opacity: 0.6;
        cursor: default;
      }
      .notice-region {
        position: sticky;
        top: 16px;
        z-index: 20;
        display: grid;
        gap: 10px;
        margin-top: 16px;
      }
      .notice {
        padding: 14px 16px;
        border-radius: 16px;
        border: 1px solid var(--border);
        background: #fffdf8;
        box-shadow: 0 10px 28px rgba(63, 44, 19, 0.12);
      }
      .notice.info {
        background: var(--info-bg);
        border-color: var(--info-border);
      }
      .notice.success {
        background: var(--success-bg);
        border-color: var(--success-border);
      }
      .notice.error {
        background: var(--error-bg);
        border-color: var(--error-border);
      }
      .notice-title {
        margin: 0 0 4px 0;
        font-size: 14px;
        font-weight: 700;
      }
      .notice-text {
        margin: 0;
        color: var(--muted);
        line-height: 1.45;
      }
      .grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
        gap: 16px;
        margin-top: 18px;
      }
      .card {
        background: var(--panel);
        border: 1px solid var(--border);
        border-radius: 18px;
        padding: 18px;
      }
      .card h2 {
        margin: 0 0 12px 0;
        font-size: 20px;
      }
      .metric {
        font-size: 28px;
        font-weight: 700;
      }
      .muted {
        color: var(--muted);
      }
      table {
        width: 100%;
        border-collapse: collapse;
        margin-top: 10px;
      }
      th, td {
        text-align: left;
        padding: 10px 8px;
        border-bottom: 1px solid #ece6d9;
        vertical-align: top;
      }
      th {
        font-size: 13px;
        color: var(--muted);
      }
      .section {
        margin-top: 22px;
      }
      .pill {
        display: inline-block;
        padding: 4px 8px;
        border-radius: 999px;
        background: #e8f7f4;
        color: #0b5d57;
        font-size: 12px;
      }
      .pill.warn {
        background: #fff0e3;
        color: #9a3412;
      }
      .pill.dark {
        background: #e7ecf3;
        color: #334155;
      }
      .mono {
        font-family: ui-monospace, SFMono-Regular, Consolas, monospace;
        font-size: 12px;
      }
      .status {
        white-space: pre-wrap;
        line-height: 1.45;
      }
      .stack {
        display: grid;
        gap: 8px;
      }
      .meta-block {
        display: grid;
        gap: 4px;
      }
      .meta-row {
        line-height: 1.45;
      }
      .review-actions {
        display: grid;
        gap: 10px;
        min-width: 280px;
      }
      .field-label {
        display: block;
        margin-bottom: 4px;
        font-size: 12px;
        color: var(--muted);
      }
      .action-row {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
      }
      .action-row button {
        flex: 1 1 140px;
      }
      .summary {
        font-weight: 600;
        line-height: 1.45;
      }
      .tag-row {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
      }
      .wide-pre {
        overflow-x: auto;
        background: #faf7f0;
        border-radius: 14px;
        padding: 12px;
        border: 1px solid #ece6d9;
      }
    </style>
  </head>
  <body>
    <div class="shell">
      <section class="hero">
        <h1>Sigma Profi</h1>
        <p>Панель наблюдения за системой учёта смен. Здесь можно видеть группы, сотрудников, Telegram-статус, регистрацию через личные сообщения, спорные кейсы для ручной проверки, журнал обработки и итоговую таблицу смен.</p>
        <div class="toolbar">
          <input id="adminToken" placeholder="Admin token для защищённых действий" style="min-width:320px" />
          <button id="refreshBtn">Обновить данные</button>
          <button id="setupWebhookBtn" class="secondary">Настроить Telegram webhook</button>
        </div>
      </section>

      <div id="noticeRegion" class="notice-region" aria-live="polite"></div>

      <div class="grid">
        <div class="card"><h2>Группы</h2><div class="metric" id="groupsCount">-</div><div class="muted">в системе</div></div>
        <div class="card"><h2>Сотрудники</h2><div class="metric" id="employeesCount">-</div><div class="muted">зарегистрировано</div></div>
        <div class="card"><h2>Спорные кейсы</h2><div class="metric" id="manualCount">-</div><div class="muted">открытых задач</div></div>
        <div class="card"><h2>Автоотметки</h2><div class="metric" id="shiftsCount">-</div><div class="muted">записей смен</div></div>
      </div>

      <section class="section card">
        <h2>Telegram</h2>
        <div id="telegramStatus" class="status muted">Загрузка...</div>
      </section>

      <section class="section card">
        <h2>Как добавить сотрудника</h2>
        <p class="muted">Сотрудник пишет боту в личные сообщения команду <span class="mono">/register</span>, затем отправляет ФИО и алиасы. После этого его Telegram-аккаунт привязывается к сотруднику, и бот может сопоставлять сообщения в рабочих группах.</p>
      </section>

      <section class="section card">
        <h2>Группы</h2>
        <table id="groupsTable"></table>
      </section>

      <section class="section card">
        <h2>Сотрудники</h2>
        <table id="employeesTable"></table>
      </section>

      <section class="section card">
        <h2>Сессии регистрации</h2>
        <table id="registrationsTable"></table>
      </section>

      <section class="section card">
        <h2>Ручная проверка</h2>
        <table id="manualTable"></table>
      </section>

      <section class="section card">
        <h2>Журнал обработки</h2>
        <table id="logsTable"></table>
      </section>

      <section class="section card">
        <h2>Таблица смен</h2>
        <table id="shiftsTable"></table>
      </section>
    </div>

    <script>
      const adminTokenInput = document.getElementById("adminToken");
      const noticeRegion = document.getElementById("noticeRegion");
      const savedToken = localStorage.getItem("sigmaAdminToken");
      const dashboardState = {
        employees: [],
        manual: []
      };

      if (savedToken) {
        adminTokenInput.value = savedToken;
      }

      adminTokenInput.addEventListener("change", function () {
        localStorage.setItem("sigmaAdminToken", adminTokenInput.value.trim());
      });

      function escapeHtml(value) {
        return String(value ?? "")
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;")
          .replace(/"/g, "&quot;")
          .replace(/'/g, "&#39;");
      }

      function showNotice(message, type, title) {
        const notice = document.createElement("div");
        notice.className = "notice " + (type || "info");
        notice.innerHTML =
          '<p class="notice-title">' + escapeHtml(title || "Уведомление") + "</p>" +
          '<p class="notice-text">' + escapeHtml(message) + "</p>";

        noticeRegion.prepend(notice);

        setTimeout(function () {
          notice.remove();
        }, 5000);
      }

      async function parseJsonResponse(res) {
        const payload = await res.json().catch(function () {
          return {
            message: "Сервер вернул некорректный ответ"
          };
        });

        if (!res.ok) {
          const error = new Error(payload.message || ("Request failed with status " + res.status));
          error.status = res.status;
          error.payload = payload;
          throw error;
        }

        return payload;
      }

      function formatActionError(error) {
        if (error && error.status === 403) {
          return adminTokenInput.value.trim()
            ? "Недостаточно прав для этого действия. Проверьте admin token."
            : "Для этого действия нужен admin token. Вставьте его в поле сверху и повторите.";
        }

        return (error && error.message) || "Не удалось выполнить действие";
      }

      async function getJson(url) {
        const res = await fetch(url);
        return parseJsonResponse(res);
      }

      async function postJson(url, payload) {
        const token = adminTokenInput.value.trim();
        const res = await fetch(url, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { "x-admin-token": token } : {})
          },
          body: JSON.stringify(payload || {})
        });

        return parseJsonResponse(res);
      }

      function formatDateTime(value) {
        if (!value) {
          return "—";
        }

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) {
          return String(value);
        }

        return date.toLocaleString("ru-RU", {
          dateStyle: "short",
          timeStyle: "medium"
        });
      }

      function statusPill(value) {
        const warn = value === "discovered" || value === "manual_review" || value === "open";
        const dark = value === "resolved" || value === "rejected";
        return '<span class="pill ' + (warn ? "warn" : dark ? "dark" : "") + '">' + escapeHtml(value || "unknown") + "</span>";
      }

      function renderTable(elementId, columns, rows) {
        const table = document.getElementById(elementId);
        const header = "<tr>" + columns.map(function (column) {
          return "<th>" + escapeHtml(column.label) + "</th>";
        }).join("") + "</tr>";

        const body = rows.length
          ? rows.map(function (row) {
              return "<tr>" + columns.map(function (column) {
                if (column.render) {
                  return "<td>" + column.render(row) + "</td>";
                }

                return "<td>" + escapeHtml(row[column.key] ?? "") + "</td>";
              }).join("") + "</tr>";
            }).join("")
          : '<tr><td colspan="' + columns.length + '" class="muted">Пока нет данных</td></tr>';

        table.innerHTML = "<thead>" + header + "</thead><tbody>" + body + "</tbody>";
      }

      function employeeOptionsHtml(task) {
        const priorityIds = new Set(
          [task.suggestedEmployeeId]
            .concat((task.candidates || []).map(function (candidate) { return candidate.employeeId; }))
            .filter(Boolean)
        );

        const orderedEmployees = dashboardState.employees
          .slice()
          .sort(function (left, right) {
            const leftPriority = priorityIds.has(left.id) ? 0 : 1;
            const rightPriority = priorityIds.has(right.id) ? 0 : 1;

            if (leftPriority !== rightPriority) {
              return leftPriority - rightPriority;
            }

            return String(left.fullName || "").localeCompare(String(right.fullName || ""), "ru");
          });

        const placeholder = '<option value="">Выберите сотрудника</option>';
        const options = orderedEmployees.map(function (employee) {
          const selected = employee.id === task.suggestedEmployeeId ? " selected" : "";
          return '<option value="' + escapeHtml(employee.id) + '"' + selected + ">" +
            escapeHtml(employee.fullName) +
            " (" + escapeHtml(employee.id) + ")" +
            "</option>";
        }).join("");

        return placeholder + options;
      }

      function renderTaskTags(task) {
        const tags = [];
        tags.push(task.hasPhoto ? '<span class="pill">есть фото</span>' : '<span class="pill warn">без фото</span>');

        if (task.messageShape === "photo_only") {
          tags.push('<span class="pill warn">только фото</span>');
        } else if (task.messageShape === "text_only") {
          tags.push('<span class="pill warn">только текст</span>');
        } else if (task.messageShape === "photo_with_text") {
          tags.push('<span class="pill">фото + подпись</span>');
        }

        if (task.reasonCode) {
          tags.push('<span class="pill dark">' + escapeHtml(task.reasonCode) + "</span>");
        }

        return '<div class="tag-row">' + tags.join("") + "</div>";
      }

      function renderManualResolution(task) {
        if (task.status === "open") {
          const noteId = "note-" + task.id;
          const employeeId = "employee-" + task.id;
          const shiftDateId = "shift-date-" + task.id;

          return '<div class="review-actions">' +
            '<div><label class="field-label" for="' + escapeHtml(employeeId) + '">Сотрудник</label><select id="' + escapeHtml(employeeId) + '">' + employeeOptionsHtml(task) + "</select></div>" +
            '<div><label class="field-label" for="' + escapeHtml(shiftDateId) + '">Дата смены</label><input id="' + escapeHtml(shiftDateId) + '" type="date" value="' + escapeHtml(task.suggestedShiftDate || "") + '" /></div>' +
            '<div><label class="field-label" for="' + escapeHtml(noteId) + '">Комментарий оператора</label><textarea id="' + escapeHtml(noteId) + '" rows="3" placeholder="Например: подтверждено вручную"></textarea></div>' +
            '<div class="action-row">' +
              '<button data-manual-action="approve" data-task-id="' + escapeHtml(task.id) + '">Подтвердить</button>' +
              '<button class="secondary" data-manual-action="correct" data-task-id="' + escapeHtml(task.id) + '">Исправить</button>' +
              '<button class="ghost" data-manual-action="reject" data-task-id="' + escapeHtml(task.id) + '">Отклонить</button>' +
            "</div>" +
          "</div>";
        }

        const resolutionLabel =
          task.resolution === "approve"
            ? "Подтверждено оператором"
            : task.resolution === "correct"
              ? "Исправлено оператором"
              : task.resolution === "reject"
                ? "Отклонено оператором"
                : "Решено";

        return '<div class="stack">' +
          "<div>" + statusPill(task.status) + "</div>" +
          '<div class="summary">' + escapeHtml(resolutionLabel) + "</div>" +
          '<div class="meta-block">' +
            '<div class="meta-row"><span class="muted">Сотрудник:</span> ' + escapeHtml(task.resolvedEmployeeName || task.suggestedEmployeeName || "—") + "</div>" +
            '<div class="meta-row"><span class="muted">Дата смены:</span> ' + escapeHtml(task.resolvedShiftDate || task.suggestedShiftDate || "—") + "</div>" +
            '<div class="meta-row"><span class="muted">Решено:</span> ' + escapeHtml(formatDateTime(task.resolvedAt)) + "</div>" +
          "</div>" +
          (task.note ? '<div class="meta-row"><span class="muted">Комментарий:</span> ' + escapeHtml(task.note) + "</div>" : "") +
        "</div>";
      }

      function renderManualTable(tasks) {
        renderTable("manualTable", [
          {
            label: "Ситуация",
            render: function (task) {
              return '<div class="stack">' +
                "<div>" + statusPill(task.status) + "</div>" +
                '<div class="summary">' + escapeHtml(task.summary || task.reason || "Требуется ручная проверка") + "</div>" +
                '<div class="meta-row muted">Причина: ' + escapeHtml(task.reason || "—") + "</div>" +
                '<div class="mono">task ' + escapeHtml(task.id) + " • msg " + escapeHtml(task.messageId || "—") + "</div>" +
                renderTaskTags(task) +
              "</div>";
            }
          },
          {
            label: "Контекст",
            render: function (task) {
              const authorParts = [];

              if (task.authorDisplayName) {
                authorParts.push(task.authorDisplayName);
              }

              if (task.authorUsername) {
                authorParts.push("@" + task.authorUsername);
              }

              if (task.authorTelegramUserId) {
                authorParts.push("id " + task.authorTelegramUserId);
              }

              const candidates = (task.candidates || []).length
                ? (task.candidates || []).map(function (candidate) {
                    return escapeHtml(candidate.fullName || candidate.employeeId || "—") + " (" + escapeHtml(candidate.employeeId || "—") + ")";
                  }).join("<br />")
                : "—";

              return '<div class="stack">' +
                '<div class="meta-row"><span class="muted">Группа:</span> ' + escapeHtml(task.groupName || task.telegramChatId || "—") + "</div>" +
                '<div class="meta-row"><span class="muted">Автор:</span> ' + escapeHtml(authorParts.join(" • ") || "—") + "</div>" +
                '<div class="meta-row"><span class="muted">Отправлено:</span> ' + escapeHtml(formatDateTime(task.sentAt)) + "</div>" +
                '<div class="meta-row"><span class="muted">Текст / подпись:</span> ' + escapeHtml(task.messagePreview || "нет текста") + "</div>" +
                '<div class="meta-row"><span class="muted">Кандидаты:</span><br />' + candidates + "</div>" +
              "</div>";
            }
          },
          {
            label: "Рекомендация системы",
            render: function (task) {
              return '<div class="stack">' +
                '<div class="meta-row"><span class="muted">Сотрудник:</span> ' + escapeHtml(task.suggestedEmployeeName || task.suggestedEmployeeId || "—") + "</div>" +
                '<div class="meta-row"><span class="muted">Дата смены:</span> ' + escapeHtml(task.suggestedShiftDate || "—") + "</div>" +
                '<div class="meta-row"><span class="muted">Подсказка:</span> ' + escapeHtml(task.operatorHint || "—") + "</div>" +
              "</div>";
            }
          },
          {
            label: "Решение оператора",
            render: function (task) {
              return renderManualResolution(task);
            }
          }
        ], tasks);
      }

      function getTaskControlValue(prefix, taskId) {
        const element = document.getElementById(prefix + "-" + taskId);
        return element ? element.value.trim() : "";
      }

      async function resolveManualTask(taskId, action) {
        const payload = {
          action: action
        };
        const employeeId = getTaskControlValue("employee", taskId);
        const shiftDate = getTaskControlValue("shift-date", taskId);
        const note = getTaskControlValue("note", taskId);

        if (note) {
          payload.note = note;
        }

        if (employeeId) {
          payload.employeeId = employeeId;
        }

        if (shiftDate) {
          payload.shiftDate = shiftDate;
        }

        if (action === "correct" && (!employeeId || !shiftDate)) {
          showNotice("Для исправления нужно выбрать сотрудника и дату смены.", "error", "Ручная проверка");
          return;
        }

        try {
          await postJson("/api/manual-review/" + encodeURIComponent(taskId) + "/resolve", payload);
          showNotice("Решение по спорному кейсу сохранено.", "success", "Ручная проверка");
          await refresh();
        } catch (error) {
          showNotice(formatActionError(error), "error", "Ручная проверка");
        }
      }

      async function enableGroup(groupId) {
        try {
          await postJson("/api/groups/" + encodeURIComponent(groupId) + "/configure", {
            enabledForProcessing: true
          });
          showNotice("Группа включена в обработку.", "success", "Готово");
          await refresh();
        } catch (error) {
          showNotice(formatActionError(error), "error", "Недостаточно прав");
        }
      }

      async function refresh() {
        const results = await Promise.all([
          getJson("/api/groups"),
          getJson("/api/employees"),
          getJson("/api/registration-sessions"),
          getJson("/api/manual-review"),
          getJson("/api/logs"),
          getJson("/api/shifts/table"),
          getJson("/api/telegram/status")
        ]);

        const groups = results[0];
        const employees = results[1];
        const registrations = results[2];
        const manual = results[3];
        const logs = results[4];
        const shiftsTable = results[5];
        const telegram = results[6];

        dashboardState.employees = employees;
        dashboardState.manual = manual;

        document.getElementById("groupsCount").textContent = groups.length;
        document.getElementById("employeesCount").textContent = employees.length;
        document.getElementById("manualCount").textContent = manual.filter(function (item) { return item.status === "open"; }).length;
        document.getElementById("shiftsCount").textContent = shiftsTable.rows.reduce(function (sum, row) {
          return sum + Object.values(row.marks).filter(function (value) { return value === 1; }).length;
        }, 0);

        document.getElementById("telegramStatus").innerHTML =
          '<pre class="wide-pre status">' + escapeHtml(JSON.stringify(telegram, null, 2)) + "</pre>";

        renderTable("groupsTable", [
          { label: "Название", key: "name" },
          { label: "Chat ID", key: "telegramChatId" },
          { label: "Статус", render: function (row) { return statusPill(row.status || (row.enabledForProcessing ? "active" : "discovered")); } },
          { label: "Обработка", render: function (row) { return row.enabledForProcessing ? "Включена" : "Не включена"; } },
          { label: "Объект", key: "objectName" },
          {
            label: "Действие",
            render: function (row) {
              return row.enabledForProcessing
                ? "—"
                : '<button data-enable-group="' + escapeHtml(row.id) + '">Включить</button>';
            }
          }
        ], groups);

        renderTable("employeesTable", [
          { label: "ФИО", key: "fullName" },
          { label: "Telegram IDs", render: function (row) { return escapeHtml((row.telegramUserIds || []).join(", ")); } },
          { label: "Алиасы", render: function (row) { return escapeHtml((row.aliases || []).join(", ")); } },
          { label: "Источник", key: "createdVia" }
        ], employees);

        renderTable("registrationsTable", [
          { label: "Telegram user", key: "telegramUserId" },
          { label: "Шаг", key: "step" },
          { label: "Статус", render: function (row) { return statusPill(row.status); } },
          { label: "Employee ID", key: "employeeId" }
        ], registrations);

        renderManualTable(manual);

        renderTable("logsTable", [
          { label: "Когда", render: function (row) { return escapeHtml(formatDateTime(row.processedAt)); } },
          { label: "Группа", render: function (row) { return escapeHtml(row.groupName || row.telegramChatId || "—"); } },
          { label: "Сотрудник", render: function (row) { return escapeHtml(row.employeeName || "—"); } },
          { label: "Message", key: "messageId" },
          { label: "Статус", render: function (row) { return statusPill(row.status); } },
          { label: "Причина", key: "reason" }
        ], logs.slice(0, 40));

        const shiftColumns = [{ label: "Сотрудник", key: "employeeName" }].concat(
          shiftsTable.dates.map(function (date) {
            return {
              label: date,
              render: function (row) {
                return escapeHtml(row.marks[date] || "");
              }
            };
          })
        );

        renderTable("shiftsTable", shiftColumns, shiftsTable.rows);
      }

      document.getElementById("refreshBtn").addEventListener("click", function () {
        refresh().catch(function (error) {
          showNotice(error.message, "error", "Ошибка обновления");
        });
      });

      document.getElementById("setupWebhookBtn").addEventListener("click", async function () {
        try {
          await postJson("/api/telegram/setup", {});
          showNotice("Webhook успешно проверен и настроен.", "success", "Telegram");
          await refresh();
        } catch (error) {
          showNotice(formatActionError(error), "error", "Недостаточно прав");
        }
      });

      document.addEventListener("click", function (event) {
        const enableGroupId = event.target.dataset.enableGroup;

        if (enableGroupId) {
          enableGroup(enableGroupId);
          return;
        }

        const manualAction = event.target.dataset.manualAction;
        const taskId = event.target.dataset.taskId;

        if (manualAction && taskId) {
          resolveManualTask(taskId, manualAction);
        }
      });

      refresh().catch(function (error) {
        document.getElementById("telegramStatus").textContent = "Ошибка загрузки: " + error.message;
        showNotice(error.message, "error", "Ошибка загрузки");
      });
    </script>
  </body>
</html>`;
}
