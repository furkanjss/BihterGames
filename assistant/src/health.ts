import http from "node:http";
import { env } from "./config.js";

export function startHealthServer(): void {
  const server = http.createServer((_req, res) => {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ ok: true, service: "assistant" }));
  });

  server.listen(env.HEALTH_PORT, () => {
    console.log(`Health server listening on ${env.HEALTH_PORT}`);
  });
}
