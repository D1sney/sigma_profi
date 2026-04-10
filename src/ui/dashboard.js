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
        max-width: 1280px;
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
        max-width: 900px;
        line-height: 1.5;
      }
      .toolbar {
        display: flex;
        flex-wrap: wrap;
        gap: 12px;
        margin-top: 10px;
      }
      input, button, textarea {
        font: inherit;
      }
      input, textarea {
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
      .mono {
        font-family: ui-monospace, SFMono-Regular, Consolas, monospace;
        font-size: 12px;
      }
      .status {
        white-space: pre-wrap;
        line-height: 1.45;
      }
    </style>
  </head>
  <body>
    <div class="shell">
      <section class="hero">
        <h1>Sigma Profi</h1>
        <p>Панель наблюдения за системой учёта смен. Здесь можно увидеть группы, сотрудников, статус Telegram-бота, регистрацию через личные сообщения, журнал обработки и итоговые отметки по сменам.</p>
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
        <p class="muted">Сотрудник пишет боту в личные сообщения команду <span class="mono">/register</span>, затем отправляет ФИО и алиасы. После этого его Telegram-аккаунт привязывается к сотруднику, и бот сможет сопоставлять его сообщения в рабочих группах.</p>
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
        <h2>Открытые manual review</h2>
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
      if (savedToken) adminTokenInput.value = savedToken;

      adminTokenInput.addEventListener("change", () => {
        localStorage.setItem("sigmaAdminToken", adminTokenInput.value.trim());
      });

      function showNotice(message, type = "info", title = "Уведомление") {
        const notice = document.createElement("div");
        notice.className = "notice " + type;
        notice.innerHTML =
          '<p class="notice-title">' + title + '</p>' +
          '<p class="notice-text">' + message + '</p>';

        noticeRegion.prepend(notice);

        setTimeout(() => {
          notice.remove();
        }, 5000);
      }

      async function parseJsonResponse(res) {
        const payload = await res.json().catch(() => ({
          message: "Сервер вернул некорректный ответ"
        }));

        if (!res.ok) {
          const error = new Error(payload.message || ("Request failed with status " + res.status));
          error.status = res.status;
          error.payload = payload;
          throw error;
        }

        return payload;
      }

      function formatActionError(error) {
        if (error?.status === 403) {
          return adminTokenInput.value.trim()
            ? "Недостаточно прав для этого действия. Проверьте admin token."
            : "Для этого действия нужен admin token. Вставьте его в поле сверху и повторите.";
        }

        return error?.message || "Не удалось выполнить действие";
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

      async function enableGroup(groupId) {
        try {
          await postJson("/api/groups/" + groupId + "/configure", {
            enabledForProcessing: true
          });
          showNotice("Группа включена в обработку.", "success", "Готово");
          await refresh();
        } catch (error) {
          showNotice(formatActionError(error), "error", "Недостаточно прав");
        }
      }

      function renderTable(elementId, columns, rows) {
        const table = document.getElementById(elementId);
        const header = "<tr>" + columns.map((column) => "<th>" + column.label + "</th>").join("") + "</tr>";
        const body = rows.length
          ? rows.map((row) => "<tr>" + columns.map((column) => "<td>" + (column.render ? column.render(row) : (row[column.key] ?? "")) + "</td>").join("") + "</tr>").join("")
          : '<tr><td colspan="' + columns.length + '" class="muted">Пока нет данных</td></tr>';
        table.innerHTML = "<thead>" + header + "</thead><tbody>" + body + "</tbody>";
      }

      function statusPill(value) {
        const warn = value === "discovered" || value === "manual_review" || value === "open";
        return '<span class="pill ' + (warn ? "warn" : "") + '">' + value + "</span>";
      }

      async function refresh() {
        const [groups, employees, registrations, manual, logs, shiftsTable, telegram] = await Promise.all([
          getJson("/api/groups"),
          getJson("/api/employees"),
          getJson("/api/registration-sessions"),
          getJson("/api/manual-review"),
          getJson("/api/logs"),
          getJson("/api/shifts/table"),
          getJson("/api/telegram/status")
        ]);

        document.getElementById("groupsCount").textContent = groups.length;
        document.getElementById("employeesCount").textContent = employees.length;
        document.getElementById("manualCount").textContent = manual.filter((item) => item.status === "open").length;
        document.getElementById("shiftsCount").textContent = shiftsTable.rows.reduce((sum, row) => sum + Object.values(row.marks).filter((v) => v === 1).length, 0);

        document.getElementById("telegramStatus").textContent = JSON.stringify(telegram, null, 2);

        renderTable("groupsTable", [
          { label: "Название", key: "name" },
          { label: "Chat ID", key: "telegramChatId" },
          { label: "Статус", render: (row) => statusPill(row.status || (row.enabledForProcessing ? "active" : "discovered")) },
          { label: "Обработка", render: (row) => row.enabledForProcessing ? "Включена" : "Не включена" },
          { label: "Объект", key: "objectName" },
          { label: "Действие", render: (row) => row.enabledForProcessing ? "—" : '<button onclick="enableGroup(\\'' + row.id + '\\')">Включить</button>' }
        ], groups);

        renderTable("employeesTable", [
          { label: "ФИО", key: "fullName" },
          { label: "Telegram IDs", render: (row) => (row.telegramUserIds || []).join(", ") },
          { label: "Алиасы", render: (row) => (row.aliases || []).join(", ") },
          { label: "Источник", key: "createdVia" }
        ], employees);

        renderTable("registrationsTable", [
          { label: "Telegram user", key: "telegramUserId" },
          { label: "Шаг", key: "step" },
          { label: "Статус", render: (row) => statusPill(row.status) },
          { label: "Employee ID", key: "employeeId" }
        ], registrations);

        renderTable("manualTable", [
          { label: "Message ID", key: "messageId" },
          { label: "Статус", render: (row) => statusPill(row.status) },
          { label: "Причина", key: "reason" },
          { label: "Suggested employee", key: "suggestedEmployeeId" },
          { label: "Suggested shift", key: "suggestedShiftDate" }
        ], manual);

        renderTable("logsTable", [
          { label: "Когда", key: "processedAt" },
          { label: "Группа", render: (row) => row.groupName || row.telegramChatId || "—" },
          { label: "Сотрудник", render: (row) => row.employeeName || "—" },
          { label: "Message", key: "messageId" },
          { label: "Статус", render: (row) => statusPill(row.status) },
          { label: "Причина", key: "reason" }
        ], logs.slice(0, 30));

        const shiftColumns = [{ label: "Сотрудник", key: "employeeName" }, ...shiftsTable.dates.map((date) => ({ label: date, render: (row) => row.marks[date] || "" }))];
        renderTable("shiftsTable", shiftColumns, shiftsTable.rows);
      }

      document.getElementById("refreshBtn").addEventListener("click", () => {
        refresh().catch((error) => {
          showNotice(error.message, "error", "Ошибка обновления");
        });
      });

      document.getElementById("setupWebhookBtn").addEventListener("click", async () => {
        try {
          await postJson("/api/telegram/setup", {});
          showNotice("Webhook успешно проверен и настроен.", "success", "Telegram");
          await refresh();
        } catch (error) {
          showNotice(formatActionError(error), "error", "Недостаточно прав");
        }
      });

      window.enableGroup = enableGroup;

      refresh().catch((error) => {
        document.getElementById("telegramStatus").textContent = "Ошибка загрузки: " + error.message;
        showNotice(error.message, "error", "Ошибка загрузки");
      });
    </script>
  </body>
</html>`;
}
