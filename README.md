# Hola — Spring Boot + PostgreSQL

## Arranque local

### 1. Requisitos
- Java 11, Maven
- PostgreSQL local o `docker compose up -d db`

### 2. Configuración del `.env`
El archivo `.env` está en la raíz (gitignored). Spring lo importa con
`spring.config.import=optional:file:.env[.properties]` (ruta relativa → lanzar desde la raíz).

Variables mínimas:
```
SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/mi_base_datos
SPRING_DATASOURCE_USERNAME=...
SPRING_DATASOURCE_PASSWORD=...
```

> El `.env` del repo apunta a `postgres_db` (host Docker). Para correr en nativo,
> sobrescribe la URL a `localhost`. Las variables exportadas en el shell **anulan** el `.env`.

### 3. Lanzar
```bash
# BD local
docker compose up -d db

# App (HTTPS 8443)
set -a; source .env; set +a
export SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/mi_base_datos
mvn spring-boot:run
```

Frontend (opcional): `cd frontend && npm install && npm run dev` (https://localhost:5173, proxy `/api` → https://localhost:8443).

### 4. Docker completo
```bash
mvn clean package -DskipTests
docker compose up --build
```
