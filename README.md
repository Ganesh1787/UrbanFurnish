# UrbanFurnish

UrbanFurnish is a full-stack furniture storefront with tools for the people who manage products and fulfill orders. Customers can browse furniture, add items to a cart, and view their order history. Suppliers, administrators, and delivery staff have dedicated screens for their work.

## Project highlights

| Role | What you can do |
| --- | --- |
| Customer | Browse by category, search for furniture, view product details, manage a cart, and review past orders. |
| Supplier | Add products and update existing listings. |
| Administrator | Manage suppliers and delivery staff, and review pending and delivered orders. |
| Delivery staff | Review pending and delivered orders and open their details. |

The project also includes a checkout interface, account and address management, and email-and-password sign-in.

## Architecture

| Component | Technology | Source |
| --- | --- | --- |
| Storefront and staff screens | React 17, React Router, Redux, Bootstrap | [furnicommerce-web](furnicommerce-web/) |
| REST API and business logic | Java 8, Spring Boot 2.4, Spring Data JPA, Maven | [furnicommerce-businesslogic](furnicommerce-businesslogic/) |
| Database | MySQL 8 with Flyway migrations | [Schema migrations](furnicommerce-businesslogic/db/migration/) |
| Local environment | Docker Compose | [docker-compose.yml](docker-compose.yml) |

## Run locally

### Spring Boot from your IDE

Start your local MySQL server, apply any pending [database migrations](#database-migrations), then run `com.app.Application`. The backend activates `dev` and loads [application-dev.properties](furnicommerce-businesslogic/src/main/resources/application-dev.properties), which connects to the `urbanfurnish` schema at `localhost:3306`. On Windows, check that the `MySQL80` service is running before starting the backend. If your local MySQL uses a different endpoint, set `URBANFURNISH_DEV_DB_HOST` or `URBANFURNISH_DEV_DB_PORT` in your IDE run configuration. Set `SPRING_DATASOURCE_USERNAME` and `SPRING_DATASOURCE_PASSWORD` there if your local database uses different credentials.

### Run the full stack with Docker Compose

Compose explicitly activates `docker` and loads [application-docker.properties](furnicommerce-businesslogic/src/main/resources/application-docker.properties). The backend uses `mysql:3306` on the Compose network. Port `3307` is the host-side mapping for connecting to the Compose database from outside its network.

Install Docker Desktop or Docker Engine with the Compose plugin. Start MySQL, wait for it to become healthy, and run the [database migrations](#database-migrations) from the host using port `3307`. Then build and start the application from the repository root.

```sh
docker compose up -d mysql
docker compose ps mysql
# Run Flyway with FLYWAY_URL pointing to port 3307 before starting the backend.
mvn -f furnicommerce-businesslogic/pom.xml package
docker compose up --build
```

| Service | Local address |
| --- | --- |
| Storefront | [http://localhost:3000](http://localhost:3000) |
| Backend | `http://localhost:8080` |
| MySQL | `localhost:3307` |

The Compose file initializes the `urbanfurnish` schema on a fresh MySQL volume. If an existing volume holds the old `furnicommerce` schema, back it up and restore it into a new `urbanfurnish` schema before applying Flyway migrations. For demo data, load reviewed seed records after applying the migrations. The [legacy SQL dump](furnicommerce-businesslogic/src/main/resources/sql/projectdb_dump.sql) includes table definitions and is a reference for older installations.

To stop the containers while keeping the database volume:

```sh
docker compose down
```

## Database migrations

The backend uses Hibernate's `validate` mode in both profiles. Apply [Flyway migrations](furnicommerce-businesslogic/db/migration/) as an explicit release step before starting the application. Give the migration job its own DDL-capable credentials through `FLYWAY_USER` and `FLYWAY_PASSWORD`. Give the deployed application a separate MySQL account with the data access it needs, and pass its credentials as `SPRING_DATASOURCE_USERNAME` and `SPRING_DATASOURCE_PASSWORD`.

Set `FLYWAY_URL` to the target schema. A local PowerShell example uses port `3306` for standalone MySQL or `3307` for the Compose instance.

```powershell
$env:FLYWAY_URL = 'jdbc:mysql://localhost:3306/urbanfurnish?useSSL=false&allowPublicKeyRetrieval=true'
mvn -f furnicommerce-businesslogic/pom.xml flyway:info
```

- **New database.** Provision an empty `urbanfurnish` schema and run `mvn -f furnicommerce-businesslogic/pom.xml flyway:migrate`. The migrations create the application tables, widen the credential columns, and support databases used by the legacy login code. No user records are seeded.
- **Existing database without Flyway history.** Back up the database and verify that its application tables match the version 1 schema before adopting it. Run `mvn -f furnicommerce-businesslogic/pom.xml flyway:baseline` once, then run `flyway:migrate`. Flyway records the baseline and applies the remaining migrations to the existing tables.
- **Subsequent releases.** Run `flyway:migrate` and `flyway:validate` before starting the updated backend. Keep applied migrations immutable and add a new numbered SQL file for each schema change.

## Sign-in

Use email and password. Apply the credential-column migration before deploying this version. Existing password accounts upgrade to a hash after a successful sign-in. New accounts and password changes require at least eight characters and accept up to 72 UTF-8 bytes. Accounts created solely through the old Google or SMS flow need a password reset before they can sign in. The app currently has no self-service reset screen.

Use the same hostname for the storefront and backend in development, such as `http://localhost:3000` and `http://localhost:8080`. For another storefront origin, set `URBANFURNISH_WEB_ORIGIN` on the backend. If the backend is served from another port or behind a proxy, set `REACT_APP_API_ORIGIN` when building the frontend.

## Setup guides

- [Backend implementation](furnicommerce-businesslogic/BACKEND_IMPLEMENTATION_GUIDE.md)
