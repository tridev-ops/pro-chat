import "dotenv/config";
import { createServer } from "node:http";
import next from "next";
import { initializeSocketServer } from "./server/socket/index.ts";

const dev = !process.argv.includes("--production");
const hostname = process.env.HOST ?? "localhost";
const port = Number(process.env.PORT ?? 3000);

const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

await app.prepare();

const server = createServer((req, res) => {
  void handle(req, res);
});

initializeSocketServer(server);

server.listen(port, hostname, () => {
  console.log(`Next.js + Socket.IO listening at http://${hostname}:${port}`);
});
