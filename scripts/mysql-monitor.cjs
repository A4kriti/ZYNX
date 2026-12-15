const fs = require("node:fs");
const path = require("node:path");

// Database log paths
const LOG_PATH =
  "C:/xampp/mysql/data/mysql_error.log";

const OUTPUT_PATH =
  "C:/xampp/govshield-private/logs/database-events.jsonl";

// Check database log
if (!fs.existsSync(LOG_PATH)) {
  console.error("MariaDB error log not found.");
  process.exit(1);
}

// Create output directory
fs.mkdirSync(path.dirname(OUTPUT_PATH), {
  recursive: true
});

// Start reading new log entries
let offset = fs.statSync(LOG_PATH).size;
let remaining = "";

// Classify database events
function classifyEvent(line) {
  let category;
  let severity;

  if (/\[ERROR\]/i.test(line)) {
    category = "Database Error";
    severity = "medium";

  } else if (/\[Warning\]/i.test(line)) {
    category = "Database Warning";
    severity = "low";

  } else if (/Starting MariaDB/i.test(line)) {
    category = "Database Startup";
    severity = "info";

  } else if (/Shutdown complete/i.test(line)) {
    category = "Database Shutdown";
    severity = "info";

  } else {
    return null;
  }

  return {
    timestamp: new Date().toISOString(),
    source: "mariadb",
    asset: "Government Database Server",
    category,
    severity,
    simulated: false
  };
}

// Monitor database logs
function monitor() {
  try {
    const size = fs.statSync(LOG_PATH).size;

    if (size < offset) {
      offset = 0;
      remaining = "";
    }

    if (size > offset) {
      const length = Math.min(size - offset, 65536);
      const buffer = Buffer.alloc(length);
      const fd = fs.openSync(LOG_PATH, "r");

      let bytesRead;

      try {
        bytesRead = fs.readSync(
          fd,
          buffer,
          0,
          length,
          offset
        );
      } finally {
        fs.closeSync(fd);
      }

      offset += bytesRead;

      const content =
        remaining +
        buffer.subarray(0, bytesRead).toString("utf8");

      const lines = content.split(/\r?\n/);

      remaining = lines.pop();

      for (const line of lines) {
        const event = classifyEvent(line);

        if (event) {
          fs.appendFileSync(
            OUTPUT_PATH,
            JSON.stringify(event) + "\n",
            "utf8"
          );

          console.log("==========================");
          console.log("Database event detected");
          console.log("Category:", event.category);
          console.log("Severity:", event.severity);
          console.log("Timestamp:", event.timestamp);
          console.log("==========================");
        }
      }
    }

  } catch (error) {
    console.error("Monitoring error:", error.message);
  }
}

// Start monitoring
console.log("==============================");
console.log("GOV-SHIELD MariaDB Monitor");
console.log("Status: Running");
console.log("Source: MariaDB Error Log");
console.log("Waiting for database events...");
console.log("==============================");

setInterval(monitor, 1000);
