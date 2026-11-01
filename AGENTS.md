# AGENTS.md — Proyecto "Hola" (Spring Boot + PostgreSQL)

## 1. Propósito del proyecto
Aplicación web de demostración/learning-project construida con Spring Boot: gestiona registros de clientes ("Customers") con un CRUD sencillo y un panel de administración (dashboard, usuarios, customers). Sirve como banco de pruebas para integrar Thymeleaf, JPA/PostgreSQL y despliegue con Docker/Render.

## 2. Tech Stack
- **Lenguaje:** Java 11
- **Framework:** Spring Boot 2.7.18 (parent de Maven) — NOTA: versión 2.x, usa `javax.*` (NO `jakarta.*`)
- **Módulos Spring:** `spring-boot-starter-web`, `spring-boot-starter-data-jpa`, `spring-boot-starter-thymeleaf`, `spring-boot-devtools` (hot reload)
- **Base de datos:** PostgreSQL 15 (`org.postgresql:postgresql:42.6.0`), Hibernate dialect `PostgreSQLDialect`, `ddl-auto=update` (el schema lo genera Hibernate, no hay migraciones/Flyway)
- **Frontend:** Thymeleaf + HTML con clases Tailwind CSS (CDN) e iconos Font Awesome — no hay bundler ni node_modules
- **Infra/deploy:** Docker (build multi-etapa Maven→JRE 11), docker-compose (servicios `db` y `app`), Render (producción, base de datos `rankfurt-postgres.render.com`)
- **Build:** Maven (`pom.xml`), sin wrapper (`./mvnw` no existe)
- **Secretos:** `.env` en raíz (gitignored). Claves: `SPRING_DATASOURCE_URL/USERNAME/PASSWORD`, `POSTGRES_USER/PASSWORD/DB`. Nunca hardcodear ni commitear estos valores.

## 3. Estructura de directorios
```
├── AGENTS.md                  # Este archivo (contexto para IAs)
├── pom.xml                    # Definición Maven
├── application.properties     # ⚠ Está en la RAÍZ, no en src/main/resources
├── Dockerfile                 # Build multi-etapa: maven:3.9-eclipse-temurin-11 → eclipse-temurin:11-jre
├── docker-compose.yml         # Servicios: db (postgres:15-alpine, vol. postgres_data) y app (:8080)
├── .env                       # Variables de entorno (gitignored)
├── src/main/java/com/example/hola/   # Todo el código Java (un único paquete)
│   ├── HolaApplication.java           # Clase principal @SpringBootApplication
│   ├── HelloController.java           # GET / → templates/index.html
│   ├── UserController.java            # GET /usuarios → HTML crudo (@ResponseBody)
│   ├── TextoController.java           # GET /texto → API REST "Hola Mundo"
│   ├── RegistroController.java        # GET/POST /registros (CRUD público)
│   ├── AdminController.java           # /admin/dashboard, /admin/usuarios, /admin/customers (+ POST save)
│   ├── Registro.java                  # @Entity → tabla "Customers" (id, nombre, email, avatar)
│   ├── PruebaConexion.java            # @Entity → tabla "prueba_conexion" (prueba de conexión a DB)
│   ├── RegistroRepository.java        # JpaRepository<Registro, Long>
│   └── PruebaRepository.java          # JpaRepository<PruebaConexion, Long>
├── src/main/resources/templates/
│   ├── index.html / registros.html    # Páginas públicas
│   └── admin/                         # Panel admin: dashboard, usuarios, customers
│       └── fragments/sidebar.html     # Fragmento Thymeleaf reutilizable (th:replace)
└── target/                            # Build de Maven (gitignored, no editar)
```
No existe `src/test` (cero tests actualmente).

## 4. Convenciones de código y estilo
- **Patrón arquitectónico:** MVC clásico de Spring (Controller → Repository → Entity). NO hay capas de servicio/dto; la lógica vive directamente en controllers. Todo en un solo paquete `com.example.hola` (sin organización por features ni Clean Architecture).
- **Inyección de dependencias:** `@Autowired` en campos (estilo explícito, no constructor injection).
- **Controllers:** `@Controller` + Thymeleaf (nombre del return = ruta del template, ej. `"admin/customers"` → `templates/admin/customers.html`). `@RestController` solo en `TextoController` para respuestas puras.
- **POST siempre redirige:** patrón Post/Redirect/Get — `return "redirect:/ruta"` tras `repository.save()`.
- **Datos de formulario:** `@ModelAttribute` + `th:object`/`th:field` en Thymeleaf; los objetos vacíos se añaden al `Model` en el GET correspondiente (obligatorio para que el form funcione).
- **Manejo de errores:** NO existe — no hay `@ControllerAdvice`, `try/catch` ni validación (`@Valid`). Las excepciones las maneja el handler por defecto de Spring Boot.
- **Configuración:** `application.properties` en la raíz usa placeholders `${SPRING_DATASOURCE_*}` resueltos desde `.env`. ⚠ Al estar fuera de `src/main/resources`, **no se empaqueta en el jar**: en Docker la conexión funciona solo porque las env vars `SPRING_DATASOURCE_URL/USERNAME/PASSWORD` se mapean por relaxed binding de Spring Boot. Si se mueve el archivo, no rompe nada pero conviene revisar el despliegue.
- **Linters/formatters:** ninguno configurado (sin Checkstyle, Spotless, Google Java Format ni CI). Seguir el estilo existente: 4 espaces, llaves K&R, comentarios en español.
- **Idioma:** comentarios y UI en español (algunas etiquetas de UI en inglés por plantillas Tailwind pre-hechas).

## 5. Comandos clave
```bash
# Desarrollo local con hot reload (puerto 8080 libre: docker compose stop app)
set -a; source .env; set +a      # carga credenciales de .env (URL apunta a postgres_db, solo válida en Docker)

Para el arranque local y la configuración del .env, consulta la sección correspondiente del README.md
export SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/mi_base_datos  # override para correr en nativo
mvn spring-boot:run              # HTML: cambios visibles al guardar + refrescar navegador (thymeleaf.cache=false)
mvn compile                      # (en OTRA terminal) tras editar .java; devtools reinicia la app solo (~5-15s)

# Solo PostgreSQL local
docker compose up -d db

# Stack completo (db + app en contenedores)
mvn clean package -DskipTests    # Necesario: docker-compose monta ./target/hola-0.0.1-SNAPSHOT.jar
docker compose up --build

# Build / tests
mvn clean package                # Build con tests (hoy no hay tests que ejecutar)
mvn test                         # Ejecutar tests (src/test no existe todavía)

# Verificación tras cambios
mvn compile                      # Compilar rápido sin empaquetar
```

**Gotchas operativas:**
- En Docker NO hay hot reload (se sirve el jar montado desde `target/`); en local sí: HTML con `thymeleaf.cache=false` y Java vía devtools (`mvn compile` en otra terminal).
- Variables `SPRING_DATASOURCE_*` exportadas en el shell anulan el `.env` al hacer `docker compose up`: si valen `localhost` el contenedor entra en crash-loop (deben ser `postgres_db`). No exportarlas globalmente en el shell.
- El `docker-compose.yml` monta el jar compilado desde `target/`, así que hay que correr `mvn package` antes de `docker compose up app` y recrear el contenedor (`up -d --force-recreate app`), porque `restart` no recoge el jar nuevo.
- Al modificar templates Thymeleaf no hace falta reiniciar (caché desactivada); al modificar Java, devtools hace restart automático.
- Cambios en entidades (`Registro`, `PruebaConexion`) se aplican al schema con `ddl-auto=update` — cuidado en producción, puede alterar tablas.

## 6. Frontend (React + Vite)
- Carpeta `frontend/` (hermana de `src/`), Vite + React + Tailwind + React Router.
- Dev: `cd frontend && npm install && npm run dev` (puerto 5173, proxy `/api` → `http://localhost:8080`).
- Build prod: `cd frontend && npm ci && npm run build && rm -rf ../src/main/resources/static/* && cp -r dist/* ../src/main/resources/static/` luego `mvn clean package -DskipTests`.
- API REST bajo `/api/*` (controllers `@RestController`), protegida con JWT (`/api/auth/login`, Bearer token).
- Thymeleaf sigue funcionando en sus rutas actuales; React consume `/api/*`.
