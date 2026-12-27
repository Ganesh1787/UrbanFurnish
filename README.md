# UrbanFurnish

UrbanFurnish is a full-stack furniture storefront with tools for the people who manage products and fulfill orders. Customers can browse furniture, add items to a cart, and view their order history. Suppliers, administrators, and delivery staff have dedicated screens for their work.

## Project highlights

| Role | What you can do |
| --- | --- |
| Customer | Browse by category, search for furniture, view product details, manage a cart, and review past orders. |
| Supplier | Add products and update existing listings. |
| Administrator | Manage suppliers and delivery staff, and review pending and delivered orders. |
| Delivery staff | Review pending and delivered orders and open their details. |

The project also includes a checkout interface, account and address management, and code for Google sign-in and one-time passwords. See the setup guides below for authentication configuration.

## Architecture

| Component | Technology | Source |
| --- | --- | --- |
| Storefront and staff screens | React 17, React Router, Redux, Bootstrap | [furnicommerce-web](furnicommerce-web/) |
| REST API and business logic | Java 8, Spring Boot 2.4, Spring Data JPA, Maven | [furnicommerce-businesslogic](furnicommerce-businesslogic/) |
| Database | MySQL 8 in the Compose setup | [SQL scripts](furnicommerce-businesslogic/src/main/resources/sql/) |
| Local environment | Docker Compose | [docker-compose.yml](docker-compose.yml) |

## Run locally

Install Docker Desktop or Docker Engine with the Compose plugin. From the repository root, run:

```sh
docker compose up --build
```

| Service | Local address |
| --- | --- |
| Storefront | [http://localhost:3000](http://localhost:3000) |
| Backend | `http://localhost:8080` |
| MySQL | `localhost:3307` |

The Compose file starts MySQL with a persistent volume. It does not automatically import the SQL dump. If you need existing catalog or account data for a demo, review the [SQL scripts](furnicommerce-businesslogic/src/main/resources/sql/) before importing them into your local database.

To stop the containers while keeping the database volume:

```sh
docker compose down
```

## Setup guides

- [Login setup](furnicommerce-web/LOGIN_SETUP_GUIDE.md)
- [Google OAuth and OTP](furnicommerce-web/README_OAUTH.md)
- [Backend implementation](furnicommerce-businesslogic/BACKEND_IMPLEMENTATION_GUIDE.md)
