import { randomUUID } from "node:crypto";

export function analyseSecurityEvent(event) {
  if (event?.simulated !== true) {
    throw new Error("Only simulated events are supported");
  }

  const isSQLi =
    event.category === "SQL Injection" &&
    event.securityAlert === true;

  return {
    id: randomUUID(),
    server: "PHP-Test-Server",
    source: "Synthetic Test",
    category: isSQLi ? "SQL Injection" : "Normal Activity",
    detected: isSQLi,
    riskScore: isSQLi ? 80 : 0,
    severity: isSQLi ? "High" : "Informational",
    status: isSQLi ? "Pending Review" : "Normal",
    responseMode: "Dry Run",
    simulated: true,
    timestamp: new Date().toISOString()
  };
}