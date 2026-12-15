const fs = require("node:fs");


// Configuration

const LOG_PATH =
  "C:/xampp/govshield-private/logs/security.jsonl";


const API_URL =
  "http://127.0.0.1:3000/api/server-monitor";


const API_KEY =
  process.env.SERVER_MONITOR_KEY;


// Validate API key

if (!API_KEY) {

  console.error(
    "SERVER_MONITOR_KEY is missing"
  );

  process.exit(1);

}


// Verify security log file

if (!fs.existsSync(LOG_PATH)) {

  console.error(
    "PHP security log file not found"
  );

  process.exit(1);

}


// Start monitoring new events

let offset = fs.statSync(LOG_PATH).size;


// Validate collected event

function validEvent(event) {

  if (!event || typeof event !== "object") {
    return false;
  }

  const validCategory =

    (
      event.category === "Invalid Input" &&
      event.severity === "low"
    ) ||

    (
      event.category === "Suspected SQL Injection" &&
      ["low", "medium"].includes(event.severity)
    );

  return (

    event.source === "php" &&

    event.asset === "Application Server" &&

    event.status === "Rejected" &&

    validCategory &&

    typeof event.simulated === "boolean" &&

    typeof event.timestamp === "string" &&

    Number.isFinite(
      Date.parse(event.timestamp)
    )

  );
}


// Forward event to GOV-SHIELD

async function sendEvent(event) {

  // Forward only necessary metadata

  const safeEvent = {

    timestamp: event.timestamp,

    source: event.source,

    asset: event.asset,

    category: event.category,

    severity: event.severity,

    status: event.status,

    simulated: event.simulated

  };


  const response = await fetch(API_URL, {

    method: "POST",

    headers: {

      "Content-Type": "application/json",

      "x-ingest-key": API_KEY

    },

    body: JSON.stringify({

      source: "php",

      asset: {

        name: "Application Server"

      },

      rows: [safeEvent]

    }),

    signal: AbortSignal.timeout(5000)

  });


  if (!response.ok) {

    throw new Error(

      `API returned HTTP ${response.status}`

    );

  }


  const result = await response.json();


  console.log("-------------------------");

  console.log("Security event forwarded");

  console.log("Source: PHP");

  console.log("Category:", event.category);

  console.log("Severity:", event.severity);

  console.log("Status:", event.status);

  console.log(
    "Incidents created:",
    result.incidentsCreated
  );

  console.log("-------------------------");

}


// Continuously monitor log file

async function monitor() {

  try {

    const size = fs.statSync(LOG_PATH).size;


    // Handle file truncation

    if (size < offset) {

      offset = 0;

    }


    // Read newly added events

    if (size > offset) {

      const length = Math.min(

        size - offset,

        65536

      );


      const buffer = Buffer.alloc(length);


      const fd = fs.openSync(

        LOG_PATH,

        "r"

      );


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


      const chunk = buffer.subarray(

        0,

        bytesRead

      );


      let start = 0;


      // Read complete JSONL lines

      for (let i = 0; i < chunk.length; i++) {

        if (chunk[i] !== 10) continue;


        const line = chunk

          .subarray(start, i)

          .toString("utf8")

          .trim();


        let event;


        try {

          event = JSON.parse(line);

        } catch {

          console.warn(

            "Malformed security event skipped"

          );

        }


        if (validEvent(event)) {

          await sendEvent(event);

        } else {

          console.warn(

            "Invalid security event skipped"

          );

        }


        // Advance after successful processing

        offset += i - start + 1;

        start = i + 1;

      }

    }

  } catch (error) {

    console.error(

      "Monitoring error:",

      error.message

    );

  } finally {

    setTimeout(monitor, 1000);

  }

}


// Start monitoring

console.log("==============================");

console.log("GOV-SHIELD SQLi Monitor");

console.log("Status: Running");

console.log("Source: PHP Security Logs");

console.log("Waiting for new security events...");

console.log("==============================");


monitor();
