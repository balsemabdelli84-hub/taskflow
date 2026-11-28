# TaskFlow

Application de gestion de tâches : React, Node.js/Express et PostgreSQL.

## Démarrage

    docker compose up -d

- Application : http://localhost:8088
- API : http://localhost:3001/api/tasks

## Commandes utiles

    docker compose ps
    docker compose logs -f
    docker compose down

## Configuration

Copier `.env.example` vers `.env` pour modifier les valeurs par défaut.

## Supervision

- Prometheus : http://localhost:9091
- Grafana : http://localhost:3002 (admin / admin_dev, démonstration locale)
- Logs (Dozzle) : http://localhost:8089

## CI/CD

GitHub Actions : tests, test d'intégration Docker Compose, publication sur Docker Hub.
