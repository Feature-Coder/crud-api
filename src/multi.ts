import cluster from "node:cluster";
import http from "node:http";
import { cpus } from "node:os";
import * as dotenv from "dotenv";
import { productDb } from "./database/product.db.js";

dotenv.config();

const PORT = Number(process.env.PORT) || 4000;
const numCPUs = Math.max(1, cpus().length - 1);

if (cluster.isPrimary) {
	const workerPorts: number[] = [];

	for (let i = 0; i < numCPUs; i++) {
		const workerPort = PORT + 1 + i;
		const worker = cluster.fork({ WORKER_PORT: workerPort });
		workerPorts.push(workerPort);

		worker.on("message", (msg) => {
			if (
				msg &&
				typeof msg === "object" &&
				"type" in msg &&
				msg.type === "db_request"
			) {
				productDb._handleIPC(msg, worker);
			}
		});
	}

	let currentWorker = 0;

	const server = http.createServer((req, res) => {
		const targetPort = workerPorts[currentWorker];
		
		console.log(
			`[LB] 🔀 Forwarding ${req.method} ${req.url} to Worker on port ${targetPort}`,
		);
		
		currentWorker = (currentWorker + 1) % workerPorts.length;

		const options = {
			hostname: "127.0.0.1",
			port: targetPort,
			path: req.url,
			method: req.method,
			headers: req.headers,
		};

		const proxyReq = http.request(options, (proxyRes) => {
			res.writeHead(proxyRes.statusCode || 500, proxyRes.headers);
			proxyRes.pipe(res, { end: true });
		});

		proxyReq.on("error", () => {
			res.writeHead(502);
			res.end(JSON.stringify({ message: "Bad Gateway" }));
		});

		if (req.method === "POST" || req.method === "PUT") {
			req.pipe(proxyReq, { end: true });
		} else {
			proxyReq.end();
		}
	});

	server.listen(PORT, () => {
		console.log(`[Load Balancer] Listening on port ${PORT}`);
	});
} else {
	import("./app.js").then(({ buildApp }) => {
		const workerPort = Number(process.env.WORKER_PORT);
		if (!workerPort) {
			process.exit(1);
		}

		buildApp().then((app) => {
			app.listen({ port: workerPort, host: "127.0.0.1" }, (err) => {
				if (err) {
					process.exit(1);
				}
				console.log(`[Worker ${process.pid}] Listening at ${workerPort}`);
			});
		});
	});
}
