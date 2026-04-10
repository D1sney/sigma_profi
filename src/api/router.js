import { ADMIN_TOKEN } from "../config.js";
import { readJsonBody, sendJson } from "../utils/http.js";
import { renderDashboardHtml } from "../ui/dashboard.js";

function sendHtml(response, statusCode, html) {
  response.writeHead(statusCode, {
    "Content-Type": "text/html; charset=utf-8"
  });
  response.end(html);
}

function adminError(message, statusCode = 403) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function requireAdmin(request) {
  if (!ADMIN_TOKEN) {
    return;
  }

  const token = request.headers["x-admin-token"];

  if (token !== ADMIN_TOKEN) {
    throw adminError("Admin token is required");
  }
}

export function createRouter(service) {
  return async function router(request, response) {
    const url = new URL(request.url, "http://localhost");
    const { pathname } = url;

    try {
      if (request.method === "GET" && pathname === "/") {
        sendJson(response, 200, {
          ok: true,
          service: "sigma-profi-shift-automation",
          endpoints: [
            "/ui",
            "/health",
            "/api/config",
            "/api/groups",
            "/api/employees",
            "/api/messages",
            "/api/logs",
            "/api/manual-review",
            "/api/registration-sessions",
            "/api/shifts",
            "/api/shifts/table",
            "/api/messages/ingest",
            "/api/telegram/webhook",
            "/api/telegram/status"
          ]
        });
        return;
      }

      if (request.method === "GET" && pathname === "/ui") {
        sendHtml(response, 200, renderDashboardHtml());
        return;
      }

      if (request.method === "GET" && pathname === "/health") {
        sendJson(response, 200, { ok: true, service: "sigma-profi-shift-automation" });
        return;
      }

      if (request.method === "GET" && pathname === "/api/config") {
        sendJson(response, 200, await service.getConfig());
        return;
      }

      if (request.method === "GET" && pathname === "/api/groups") {
        sendJson(response, 200, await service.listGroups());
        return;
      }

      if (request.method === "GET" && pathname === "/api/employees") {
        sendJson(response, 200, await service.listEmployees());
        return;
      }

      if (request.method === "GET" && pathname === "/api/registration-sessions") {
        sendJson(response, 200, await service.listRegistrationSessions());
        return;
      }

      if (request.method === "GET" && pathname === "/api/messages") {
        sendJson(response, 200, await service.listMessages());
        return;
      }

      if (request.method === "GET" && pathname === "/api/logs") {
        sendJson(response, 200, await service.listLogs());
        return;
      }

      if (request.method === "GET" && pathname === "/api/manual-review") {
        sendJson(response, 200, await service.listManualReviewTasks());
        return;
      }

      if (request.method === "GET" && pathname === "/api/shifts") {
        sendJson(response, 200, await service.listShiftRecords());
        return;
      }

      if (request.method === "GET" && pathname === "/api/shifts/table") {
        sendJson(response, 200, await service.getShiftTable());
        return;
      }

      if (request.method === "GET" && pathname === "/api/telegram/status") {
        sendJson(response, 200, await service.getTelegramStatus());
        return;
      }

      if (request.method === "POST" && pathname === "/api/messages/ingest") {
        sendJson(response, 201, await service.ingestCustomMessage(await readJsonBody(request)));
        return;
      }

      if (request.method === "POST" && pathname === "/api/telegram/webhook") {
        sendJson(response, 201, await service.ingestTelegramUpdate(await readJsonBody(request)));
        return;
      }

      if (request.method === "POST" && pathname === "/api/telegram/setup") {
        requireAdmin(request);
        sendJson(response, 200, await service.setupTelegramWebhook());
        return;
      }

      if (request.method === "POST" && pathname === "/api/admin/reseed") {
        requireAdmin(request);
        sendJson(response, 200, await service.reseed());
        return;
      }

      const manualReviewMatch = pathname.match(/^\/api\/manual-review\/([^/]+)\/resolve$/u);

      if (request.method === "POST" && manualReviewMatch) {
        requireAdmin(request);
        sendJson(response, 200, await service.resolveManualReview(manualReviewMatch[1], await readJsonBody(request)));
        return;
      }

      const groupConfigureMatch = pathname.match(/^\/api\/groups\/([^/]+)\/configure$/u);

      if (request.method === "POST" && groupConfigureMatch) {
        requireAdmin(request);
        sendJson(response, 200, await service.configureGroup(groupConfigureMatch[1], await readJsonBody(request)));
        return;
      }

      sendJson(response, 404, {
        error: "not_found",
        message: "Route not found"
      });
    } catch (error) {
      sendJson(response, error?.statusCode || 400, {
        error: error?.statusCode === 403 ? "forbidden" : "bad_request",
        message: error instanceof Error ? error.message : "Unknown error"
      });
    }
  };
}
