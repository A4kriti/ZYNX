export function detectSQLInjection(event) {
  const detected =
    event.source === "ModSecurity" &&
    event.category === "SQL Injection";

  return {
    detected,
    threat: detected ? "Suspected SQL Injection" : null,
    severity: detected ? "High" : "Informational",
    riskScore: detected ? 80 : 0,
    status: detected ? "Pending Review" : "Normal",
    responseMode: "Dry Run"
  };
}