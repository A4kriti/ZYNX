const fs = require("fs");

const LOG_PATH = "C:/xampp/apache/logs/access.log";
const API_URL = "http://127.0.0.1:3000/api/server-monitor";
const API_KEY = process.env.SERVER_MONITOR_KEY;

if (!API_KEY) {
    console.error("SERVER_MONITOR_KEY is missing.");
    process.exit(1);
}

if (!fs.existsSync(LOG_PATH)) {
    console.error("Apache log file not found.");
    process.exit(1);
}

// Start from the end of the existing log file
let offset = fs.statSync(LOG_PATH).size;

// Extract HTTP method and status code only
function parseLog(line) {
    const match = line.match(
        /\]\s+"([A-Z]+)\s+[^"]+"\s+(\d{3})\s/
    );

    if (!match) return null;

    return {
        method: match[1],
        status: Number(match[2]),
        ts: new Date().toISOString(),
        simulated: false
    };
}

// Send collected events to GOV-SHIELD
async function sendLogs(rows) {
    const response = await fetch(API_URL, {
        method: "POST",

        headers: {
            "Content-Type": "application/json",
            "x-ingest-key": API_KEY
        },

        body: JSON.stringify({
            source: "apache",
            asset: {
                name: "Application Server"
            },
            rows
        }),

        signal: AbortSignal.timeout(5000)
    });

    if (!response.ok) {
        throw new Error(`API returned ${response.status}`);
    }

    const result = await response.json();

    console.log("Logs forwarded successfully");
    console.log("Events received:", result.received);
    console.log("Incidents created:", result.incidentsCreated);
}

// Monitor newly added log entries
async function monitor() {
    try {
        const size = fs.statSync(LOG_PATH).size;

        if (size < offset) {
            offset = 0;
        }

        if (size > offset) {
            const length = Math.min(size - offset, 65536);
            const buffer = Buffer.alloc(length);

            const fd = fs.openSync(LOG_PATH, "r");

            let bytesRead;

            try {
                bytesRead = fs.readSync(
                    fd, buffer, 0, length, offset
                );
            } finally {
                fs.closeSync(fd);
            }

            // Process complete log lines only
            const chunk = buffer.subarray(0, bytesRead);
            const end = chunk.lastIndexOf(10);

            if (end !== -1) {
                const lines = chunk
                    .subarray(0, end + 1)
                    .toString("utf8")
                    .split("\n");

                const selected = lines
                    .slice(0, -1)
                    .slice(0, 100);

                const rows = selected
                    .map(parseLog)
                    .filter(Boolean);

                if (rows.length > 0) {
                    await sendLogs(rows);
                }

                offset += Buffer.byteLength(
                    selected.join("\n") + "\n"
                );
            }
        }
    } catch (error) {
        console.error("Monitoring error:", error.message);
    } finally {
        setTimeout(monitor, 1000);
    }
}

console.log("GOV-SHIELD Live Apache Monitor Started");
console.log("Waiting for new HTTP activity...");

monitor();
