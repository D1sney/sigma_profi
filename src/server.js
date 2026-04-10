import http from "node:http";

import { DEFAULT_PORT } from "./config.js";
import app from "./app.js";

const server = http.createServer(app);

server.listen(DEFAULT_PORT, () => {
  process.stdout.write(`Sigma Profi MVP listening on http://localhost:${DEFAULT_PORT}\n`);
});
