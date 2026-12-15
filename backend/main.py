from fastapi import FastAPI

app = FastAPI(
    title="GOV-SHIELD Security API",
    description="Intelligent Security Monitoring Backend",
    version="1.0.0"
)


@app.get("/")
def home():
    return {
        "system": "GOV-SHIELD",
        "backend": "Python FastAPI",
        "status": "Running"
    }


@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "service": "Security Analysis Engine",
        "module": "SQL Injection"
    }