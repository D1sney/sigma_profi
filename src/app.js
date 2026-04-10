import { createRouter } from "./api/router.js";
import { service } from "./bootstrap.js";

export function createApp(service) {
  return createRouter(service);
}

const app = createApp(service);

export default app;
