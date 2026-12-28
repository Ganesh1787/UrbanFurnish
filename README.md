# UrbanFurnish setup

## Prerequisites

- Java 17 and Maven 3
- Node.js and npm
- MySQL 8 for local development, or Docker Desktop with Docker Compose

## Database setup

Use the `urbanfurnish` schema. Create an empty schema for a new standalone MySQL installation. Docker Compose creates the schema when it initializes a fresh MySQL volume.

Set `FLYWAY_URL`, `FLYWAY_USER`, and `FLYWAY_PASSWORD` in your terminal. Use a MySQL account authorized to run migrations. Choose the JDBC URL for your environment.

| Environment | Flyway JDBC URL from the host |
| --- | --- |
| Standalone MySQL | `jdbc:mysql://localhost:3306/urbanfurnish` |
| Docker Compose MySQL | `jdbc:mysql://localhost:3307/urbanfurnish` |

From the repository root, apply and validate the migrations.

```sh
mvn -f furnicommerce-businesslogic/pom.xml flyway:migrate flyway:validate
```

For an existing database without Flyway history, back it up and verify it matches the [baseline schema](furnicommerce-businesslogic/db/migration/V1__baseline_schema.sql). Run `mvn -f furnicommerce-businesslogic/pom.xml flyway:baseline` once before applying migrations. If an existing Compose volume still uses the previous schema name, restore its data into `urbanfurnish` before baselining.

## Run locally

Start MySQL on port `3306` and complete the database setup. On Windows, a standalone installation may use the `MySQL80` service. The backend uses the `dev` profile by default.

Set `SPRING_DATASOURCE_USERNAME` and `SPRING_DATASOURCE_PASSWORD` in your backend terminal or IDE run configuration. Set `URBANFURNISH_DEV_DB_HOST` or `URBANFURNISH_DEV_DB_PORT` if MySQL uses a different address.

```sh
mvn -f furnicommerce-businesslogic/pom.xml spring-boot:run
```

In a second terminal, install the frontend dependencies and start the storefront.

```sh
npm --prefix furnicommerce-web install
npm --prefix furnicommerce-web start
```

Open the [storefront](http://localhost:3000). The backend listens on `http://localhost:8080`.

## Run with Docker Compose

Start MySQL and check that its service is healthy.

```sh
docker compose up -d mysql
docker compose ps mysql
```

Run the [database setup](#database-setup) using the Compose JDBC URL on port `3307`. Then package the backend and start the stack.

```sh
mvn -f furnicommerce-businesslogic/pom.xml package
docker compose up --build
```

The [storefront](http://localhost:3000) and backend use the same host ports as local development. Compose selects the `docker` profile, which connects to MySQL at `mysql:3306` inside the Compose network.

## Tests and frontend build

Run these commands from the repository root after installing the frontend dependencies.

```sh
mvn -f furnicommerce-businesslogic/pom.xml test
npm --prefix furnicommerce-web test -- --watchAll=false --runInBand
npm --prefix furnicommerce-web run build
```
