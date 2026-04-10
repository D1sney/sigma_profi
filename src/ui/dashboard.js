export function renderDashboardHtml() {
  return `<!doctype html>
<html lang="ru">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Sigma Profi Dashboard</title>
    <style>
      @import url("https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap");
      :root {
        --panel: rgba(255, 252, 246, 0.88);
        --panel-strong: rgba(255, 251, 244, 0.96);
        --border: rgba(110, 92, 66, 0.14);
        --text: #1d1813;
        --muted: #6b6156;
        --accent: #0f766e;
        --accent-2: #c86f31;
        --accent-3: #475569;
        --error-bg: #fff2eb;
        --error-border: #efc2ae;
        --success-bg: #ecfaf7;
        --success-border: #9fd4ca;
        --info-bg: #f2fbf9;
        --info-border: #b8d8d2;
        --shadow-lg: 0 24px 60px rgba(69, 51, 28, 0.12);
        --shadow-md: 0 14px 34px rgba(69, 51, 28, 0.08);
      }
      * { box-sizing: border-box; }
      html { scroll-behavior: smooth; }
      body {
        margin: 0;
        font-family: "Manrope", "Segoe UI", sans-serif;
        background:
          radial-gradient(circle at top left, rgba(255, 255, 255, 0.84), transparent 28%),
          radial-gradient(circle at 85% 12%, rgba(15, 118, 110, 0.12), transparent 22%),
          linear-gradient(180deg, #fbf8f2 0%, #f3ecdf 58%, #eee4d6 100%);
        color: var(--text);
      }
      .shell {
        max-width: 1380px;
        margin: 0 auto;
        padding: 24px;
      }
      .hero {
        display: grid;
        gap: 18px;
        padding: 28px;
        border: 1px solid rgba(255, 255, 255, 0.6);
        border-radius: 32px;
        background:
          radial-gradient(circle at right bottom, rgba(15, 118, 110, 0.10), transparent 30%),
          linear-gradient(135deg, rgba(255, 252, 246, 0.96), rgba(244, 236, 221, 0.96));
        box-shadow: var(--shadow-lg);
      }
      .hero-top {
        display: grid;
        grid-template-columns: minmax(0, 1.3fr) minmax(320px, 0.8fr);
        gap: 20px;
        align-items: start;
      }
      .hero-copy h1 {
        margin: 14px 0 12px;
        font-size: clamp(36px, 5vw, 56px);
        line-height: 0.98;
        letter-spacing: -0.04em;
      }
      .hero-copy p {
        margin: 0;
        color: var(--muted);
        max-width: 820px;
        font-size: 16px;
        line-height: 1.7;
      }
      .eyebrow {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 8px 12px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.76);
        color: #0b5d57;
        font-size: 13px;
        font-weight: 800;
        letter-spacing: 0.03em;
        text-transform: uppercase;
      }
      .eyebrow::before {
        content: "";
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: var(--accent);
        box-shadow: 0 0 0 6px rgba(15, 118, 110, 0.08);
      }
      .hero-pills {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
        margin-top: 18px;
      }
      .hero-pill {
        padding: 10px 14px;
        border-radius: 999px;
        border: 1px solid rgba(16, 40, 36, 0.08);
        background: rgba(255, 255, 255, 0.78);
        font-size: 13px;
        font-weight: 700;
      }
      .hero-side {
        display: grid;
        gap: 12px;
        padding: 18px;
        border-radius: 24px;
        border: 1px solid rgba(16, 40, 36, 0.08);
        background: rgba(255, 255, 255, 0.72);
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.8);
      }
      .hero-side h2 {
        margin: 0;
        font-size: 15px;
      }
      .hero-side p {
        margin: 0;
        color: var(--muted);
        font-size: 14px;
        line-height: 1.6;
      }
      .toolbar {
        display: grid;
        gap: 12px;
      }
      .toolbar-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
      }
      .quick-nav {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
      }
      .quick-nav a {
        padding: 10px 14px;
        border-radius: 999px;
        border: 1px solid rgba(16, 40, 36, 0.08);
        background: rgba(255, 255, 255, 0.72);
        color: #102824;
        text-decoration: none;
        font-size: 13px;
        font-weight: 800;
      }
      input, button, textarea, select {
        font: inherit;
      }
      input, textarea, select {
        width: 100%;
        padding: 12px 14px;
        border-radius: 14px;
        border: 1px solid rgba(16, 40, 36, 0.10);
        background: rgba(255, 255, 255, 0.92);
        color: var(--text);
        transition: border-color 120ms ease, box-shadow 120ms ease;
      }
      input:focus, textarea:focus, select:focus {
        outline: none;
        border-color: rgba(15, 118, 110, 0.36);
        box-shadow: 0 0 0 4px rgba(15, 118, 110, 0.10);
      }
      button {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        padding: 12px 16px;
        border: none;
        border-radius: 14px;
        background: linear-gradient(135deg, var(--accent), #0a5d57);
        color: white;
        cursor: pointer;
        font-weight: 700;
        box-shadow: 0 14px 24px rgba(15, 118, 110, 0.16);
        transition: transform 120ms ease, opacity 120ms ease;
      }
      button:hover {
        transform: translateY(-1px);
      }
      button.secondary {
        background: linear-gradient(135deg, var(--accent-2), #af551e);
        box-shadow: 0 14px 24px rgba(200, 111, 49, 0.18);
      }
      button.ghost {
        background: linear-gradient(135deg, var(--accent-3), #364152);
        box-shadow: 0 14px 24px rgba(71, 85, 105, 0.16);
      }
      button:disabled {
        opacity: 0.6;
        cursor: default;
        transform: none;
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
        border-radius: 18px;
        border: 1px solid var(--border);
        background: rgba(255, 252, 246, 0.94);
        box-shadow: var(--shadow-md);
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
        border: 1px solid rgba(255, 255, 255, 0.55);
        border-radius: 28px;
        padding: 20px;
        box-shadow: var(--shadow-md);
      }
      .card h2 {
        margin: 0 0 12px 0;
        font-size: 24px;
        letter-spacing: -0.03em;
      }
      .metric {
        font-size: clamp(30px, 4vw, 42px);
        font-weight: 800;
        letter-spacing: -0.04em;
      }
      .muted {
        color: var(--muted);
      }
      .table-shell {
        overflow: hidden;
        border: 1px solid rgba(16, 40, 36, 0.08);
        border-radius: 22px;
        background: rgba(255, 255, 255, 0.76);
      }
      table {
        width: 100%;
        border-collapse: collapse;
      }
      th, td {
        text-align: left;
        padding: 14px 12px;
        border-bottom: 1px solid rgba(16, 40, 36, 0.07);
        vertical-align: top;
      }
      th {
        background: rgba(244, 237, 226, 0.88);
        font-size: 12px;
        color: var(--muted);
        text-transform: uppercase;
        letter-spacing: 0.05em;
        font-weight: 800;
      }
      .section {
        margin-top: 22px;
      }
      .section-head {
        display: flex;
        flex-wrap: wrap;
        align-items: end;
        justify-content: space-between;
        gap: 12px;
        margin-bottom: 14px;
      }
      .section-copy h2 {
        margin-bottom: 8px;
      }
      .section-copy p {
        margin: 0;
        color: var(--muted);
        line-height: 1.65;
      }
      .section-kicker {
        display: block;
        margin-bottom: 8px;
        color: #0b5d57;
        font-size: 12px;
        font-weight: 800;
        letter-spacing: 0.08em;
        text-transform: uppercase;
      }
      .section-note {
        color: var(--muted);
        font-size: 13px;
      }
      .pill {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 6px 10px;
        border-radius: 999px;
        background: rgba(15, 118, 110, 0.10);
        color: #0b5d57;
        font-size: 12px;
        font-weight: 800;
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
        margin: 0;
        background: linear-gradient(180deg, rgba(247, 242, 232, 0.96), rgba(255, 251, 245, 0.96));
        border-radius: 20px;
        padding: 16px;
        border: 1px solid rgba(16, 40, 36, 0.08);
      }
      .dashboard-grid {
        display: grid;
        grid-template-columns: minmax(0, 1.45fr) minmax(360px, 0.95fr);
        gap: 22px;
        align-items: start;
      }
      .dashboard-main,
      .dashboard-side {
        display: grid;
        gap: 22px;
      }
      .overview-grid {
        display: grid;
        grid-template-columns: repeat(12, minmax(0, 1fr));
        gap: 16px;
      }
      .metric-card {
        grid-column: span 3;
      }
      .spotlight-card {
        grid-column: span 8;
      }
      .signal-card {
        grid-column: span 4;
      }
      .split-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 22px;
      }
      .stack-grid {
        display: grid;
        gap: 22px;
      }
      .manual-board {
        display: grid;
        gap: 16px;
      }
      .manual-empty {
        padding: 28px;
        border: 1px dashed rgba(16, 40, 36, 0.16);
        border-radius: 22px;
        background: rgba(255, 255, 255, 0.62);
        color: var(--muted);
        text-align: center;
      }
      .manual-card {
        display: grid;
        grid-template-columns: minmax(0, 1.25fr) minmax(280px, 0.75fr);
        gap: 16px;
        padding: 18px;
        border-radius: 24px;
        border: 1px solid rgba(16, 40, 36, 0.08);
        background: linear-gradient(180deg, rgba(255, 255, 255, 0.88), rgba(249, 244, 236, 0.96));
      }
      .manual-card.resolved {
        background: linear-gradient(180deg, rgba(248, 246, 242, 0.88), rgba(241, 237, 231, 0.96));
      }
      .manual-main,
      .manual-side {
        display: grid;
        gap: 12px;
      }
      .manual-head {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        align-items: center;
      }
      .manual-title {
        margin: 0;
        font-size: 20px;
        line-height: 1.35;
        letter-spacing: -0.02em;
      }
      .manual-subtitle {
        margin: 0;
        color: var(--muted);
        line-height: 1.6;
      }
      .manual-meta-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 12px;
      }
      .manual-meta {
        padding: 14px;
        border-radius: 18px;
        background: rgba(255, 255, 255, 0.74);
        border: 1px solid rgba(16, 40, 36, 0.07);
      }
      .manual-meta strong {
        display: block;
        margin-bottom: 8px;
        font-size: 12px;
        letter-spacing: 0.06em;
        text-transform: uppercase;
        color: var(--muted);
      }
      .manual-resolved {
        padding: 16px;
        border-radius: 20px;
        border: 1px solid rgba(16, 40, 36, 0.08);
        background: rgba(255, 255, 255, 0.72);
      }
      .sticky-card {
        position: sticky;
        top: 18px;
      }
      @media (max-width: 1080px) {
        .dashboard-grid,
        .hero-top {
          grid-template-columns: 1fr;
        }
        .split-grid,
        .manual-card,
        .manual-meta-grid {
          grid-template-columns: 1fr;
        }
        .metric-card,
        .spotlight-card,
        .signal-card {
          grid-column: span 12;
        }
        .sticky-card {
          position: static;
        }
      }
      @media (max-width: 720px) {
        .shell {
          padding: 16px 14px 28px;
        }
        .hero, .card {
          padding: 18px;
          border-radius: 24px;
        }
        .toolbar-actions, .quick-nav, .action-row {
          flex-direction: column;
        }
        .overview-grid {
          grid-template-columns: 1fr;
        }
      }
    </style>
  </head>
  <body>
    <div class="shell">
      <section class="hero">
        <div class="hero-top">
          <div class="hero-copy">
            <span class="eyebrow">Sigma Profi Operator Console</span>
            <h1>Смена под контролем, спорные кейсы под рукой.</h1>
            <p>Единая операторская панель для Telegram-групп, регистрации сотрудников, автоматической отметки выхода на смену и ручной обработки всех спорных ситуаций. Интерфейс собран так, чтобы оператору было легко быстро понять контекст и принять решение.</p>
            <div class="hero-pills">
              <span class="hero-pill">Автоматическая обработка сообщений</span>
              <span class="hero-pill">Живой журнал решений</span>
              <span class="hero-pill">Очередь ручной проверки</span>
            </div>
          </div>
          <div class="hero-side">
            <h2>Защищённые действия оператора</h2>
            <p>Здесь хранится admin token для включения групп, настройки webhook и ручного подтверждения спорных записей.</p>
            <div class="toolbar">
              <input id="adminToken" placeholder="Admin token для защищённых действий" />
              <div class="toolbar-actions">
                <button id="refreshBtn">Обновить данные</button>
                <button id="setupWebhookBtn" class="secondary">Настроить Telegram webhook</button>
              </div>
            </div>
          </div>
        </div>
        <nav class="quick-nav">
          <a href="#telegramSection">Telegram</a>
          <a href="#manualSection">Ручная проверка</a>
          <a href="#groupsSection">Группы</a>
          <a href="#employeesSection">Сотрудники</a>
          <a href="#logsSection">Журнал</a>
          <a href="#shiftsSection">Таблица смен</a>
        </nav>
      </section>

      <div id="noticeRegion" class="notice-region" aria-live="polite"></div>
      <div class="dashboard-grid">
        <div class="dashboard-main">
          <div class="overview-grid">
            <div class="card metric-card"><h2>Группы</h2><div class="metric" id="groupsCount">-</div><div class="muted">рабочих чатов в системе</div></div>
            <div class="card metric-card"><h2>Сотрудники</h2><div class="metric" id="employeesCount">-</div><div class="muted">зарегистрированных профилей</div></div>
            <div class="card metric-card"><h2>Manual Review</h2><div class="metric" id="manualCount">-</div><div class="muted">кейсов ждут оператора</div></div>
            <div class="card metric-card"><h2>Автоотметки</h2><div class="metric" id="shiftsCount">-</div><div class="muted">принятых отметок по сменам</div></div>
          </div>

          <section id="manualSection" class="card spotlight-card">
            <div class="section-head">
              <div class="section-copy">
                <span class="section-kicker">Manual Review</span>
                <h2>Очередь спорных ситуаций</h2>
                <p>Главный операторский контур. Вместо длинной технической таблицы здесь собрана карточная очередь с понятным контекстом, рекомендацией системы и быстрыми действиями.</p>
              </div>
              <div class="section-note">Открытые кейсы всегда выше уже решённых.</div>
            </div>
            <div id="manualBoard" class="manual-board"></div>
          </section>

          <div class="split-grid">
            <section id="logsSection" class="card">
              <div class="section-head">
                <div class="section-copy">
                  <span class="section-kicker">Processing Log</span>
                  <h2>Журнал обработки</h2>
                  <p>Каждое сообщение получает финальный статус: принято, отклонено или передано на ручную проверку.</p>
                </div>
              </div>
              <div class="table-shell">
                <table id="logsTable"></table>
              </div>
            </section>

            <section id="shiftsSection" class="card">
              <div class="section-head">
                <div class="section-copy">
                  <span class="section-kicker">Shift Table</span>
                  <h2>Таблица смен</h2>
                  <p>Итоговая витрина по принятым отметкам после автоматической обработки или ручного подтверждения.</p>
                </div>
              </div>
              <div class="table-shell">
                <table id="shiftsTable"></table>
              </div>
            </section>
          </div>

          <div class="split-grid">
            <section id="groupsSection" class="card">
              <div class="section-head">
                <div class="section-copy">
                  <span class="section-kicker">Groups</span>
                  <h2>Подключённые группы</h2>
                  <p>Новые Telegram-группы появляются автоматически после первого сообщения боту. Для начала обработки их можно включить отсюда.</p>
                </div>
              </div>
              <div class="table-shell">
                <table id="groupsTable"></table>
              </div>
            </section>

            <section id="employeesSection" class="card">
              <div class="section-head">
                <div class="section-copy">
                  <span class="section-kicker">Employees</span>
                  <h2>Сотрудники</h2>
                  <p>База сотрудников, Telegram-привязки и алиасы, по которым система ищет совпадения в подписи и тексте сообщения.</p>
                </div>
              </div>
              <div class="table-shell">
                <table id="employeesTable"></table>
              </div>
            </section>
          </div>
        </div>

        <div class="dashboard-side">
          <section id="telegramSection" class="card sticky-card">
            <div class="section-head">
              <div class="section-copy">
                <span class="section-kicker">Telegram</span>
                <h2>Статус подключения</h2>
                <p>Быстрый способ понять, подключён ли бот, какой webhook ожидается и что реально отвечает Telegram.</p>
              </div>
            </div>
            <div id="telegramStatus" class="status muted">Загрузка...</div>
          </section>

          <section class="card signal-card">
            <div class="section-head">
              <div class="section-copy">
                <span class="section-kicker">Регистрация</span>
                <h2>Как добавить сотрудника</h2>
                <p>Сотрудник пишет боту в личные сообщения команду <span class="mono">/register</span>, затем отправляет ФИО и алиасы. После этого его Telegram-аккаунт привязывается к карточке сотрудника.</p>
              </div>
            </div>
          </section>

          <section class="card">
            <div class="section-head">
              <div class="section-copy">
                <span class="section-kicker">Registration Flow</span>
                <h2>Сессии регистрации</h2>
                <p>Технический журнал личных сообщений с ботом, через которые сотрудники проходят привязку к системе.</p>
              </div>
            </div>
            <div class="table-shell">
              <table id="registrationsTable"></table>
            </div>
          </section>
        </div>
      </div>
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

      function renderManualBoard(tasks) {
        const board = document.getElementById("manualBoard");

        if (!tasks.length) {
          board.innerHTML = '<div class="manual-empty">Сейчас спорных кейсов нет. Новые задачи ручной проверки появятся здесь автоматически.</div>';
          return;
        }

        board.innerHTML = tasks.map(function (task) {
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

          const resolutionBlock = task.status === "open"
            ? renderManualResolution(task)
            : '<div class="manual-resolved">' + renderManualResolution(task) + "</div>";

          return '<article class="manual-card ' + (task.status === "open" ? "open" : "resolved") + '">' +
            '<div class="manual-main">' +
              '<div class="manual-head">' +
                statusPill(task.status) +
                '<span class="mono">task ' + escapeHtml(task.id) + '</span>' +
                '<span class="mono">msg ' + escapeHtml(task.messageId || "—") + '</span>' +
              "</div>" +
              '<h3 class="manual-title">' + escapeHtml(task.summary || task.reason || "Требуется ручная проверка") + '</h3>' +
              '<p class="manual-subtitle">' + escapeHtml(task.reason || "—") + '</p>' +
              renderTaskTags(task) +
              '<div class="manual-meta-grid">' +
                '<div class="manual-meta"><strong>Контекст</strong><div class="meta-row"><span class="muted">Группа:</span> ' + escapeHtml(task.groupName || task.telegramChatId || "—") + '</div><div class="meta-row"><span class="muted">Автор:</span> ' + escapeHtml(authorParts.join(" • ") || "—") + '</div><div class="meta-row"><span class="muted">Отправлено:</span> ' + escapeHtml(formatDateTime(task.sentAt)) + '</div></div>' +
                '<div class="manual-meta"><strong>Сообщение</strong><div class="meta-row">' + escapeHtml(task.messagePreview || "нет текста") + '</div></div>' +
                '<div class="manual-meta"><strong>Предположение системы</strong><div class="meta-row"><span class="muted">Сотрудник:</span> ' + escapeHtml(task.suggestedEmployeeName || task.suggestedEmployeeId || "—") + '</div><div class="meta-row"><span class="muted">Дата смены:</span> ' + escapeHtml(task.suggestedShiftDate || "—") + '</div><div class="meta-row"><span class="muted">Подсказка:</span> ' + escapeHtml(task.operatorHint || "—") + '</div></div>' +
                '<div class="manual-meta"><strong>Кандидаты</strong><div class="meta-row">' + candidates + '</div></div>' +
              '</div>' +
            '</div>' +
            '<div class="manual-side">' + resolutionBlock + '</div>' +
          '</article>';
        }).join("");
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

        renderManualBoard(manual);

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

