# Qué es: comandos para construir y levantar solo la interfaz.
# Por qué: el front tiene su propio compose y depende de la red del backend.
# Lo uso en la raíz de CDATTG-WEB-FRONT, después de levantar CDATTG-WEB-BACK.
# @author Cristian Deysdayr Jiménez

COMPOSE_LOCAL := docker compose -f docker-compose.yml -f docker-compose.local.yml

.PHONY: docker-up docker-down docker-local-up docker-local-down help

docker-up:
	docker compose up -d --build

docker-down:
	docker compose down

docker-local-up:
	$(COMPOSE_LOCAL) up -d --build

docker-local-down:
	$(COMPOSE_LOCAL) down

help:
	@echo "  make docker-up         - Interfaz de producción en :9080"
	@echo "  make docker-local-up   - Interfaz local en :9082, API por /api"
	@echo "  make docker-down       - Detener la interfaz"
