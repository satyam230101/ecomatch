# EcoMatch Run Guide

This guide walks you through running the EcoMatch project locally from the repository root.

## 1. Prerequisites

Make sure the following are installed:
- Docker Desktop
- Docker Compose
- Node.js 18+ and npm
- Python 3.10+
- Git

## 2. Open the project root

From PowerShell:

```powershell
cd "D:\bootcamp project  final yr\New folder\EcoMatch"
```

## 3. Start the backend services

Run:

```powershell
docker compose up --build
```

This starts the core API and agent service containers.

If you want to run them in the background:

```powershell
docker compose up --build -d
```

## 4. Start the frontend

Open a new PowerShell window and run:

```powershell
cd "D:\bootcamp project  final yr\New folder\EcoMatch\frontend"
npm install
npm run dev
```

The frontend should be available at:
- http://localhost:3000

## 5. Verify the services

Check that the following are responding:
- Frontend: http://localhost:3000
- Core API: http://localhost:3001 (or the port configured in the project)
- Agent Service: http://localhost:8000

## 6. Useful commands

Stop containers:

```powershell
docker compose down
```

View logs:

```powershell
docker compose logs -f
```

Rebuild after code changes:

```powershell
docker compose up --build
```

## 7. Troubleshooting

If ports are already in use:
- Stop other local services using the same ports, or
- Change the port mapping in the relevant Docker Compose file.

If dependencies fail to install:
- Delete node_modules and reinstall with npm install
- Rebuild the Docker containers

## 8. Notes

- The frontend is in the frontend folder.
- The backend API is in the ms1-core-api folder.
- The agent service is in the ms2-agent-service folder.
