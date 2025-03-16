build:
	docker build . --tag ghcr.io/eretic431/web

push:
	docker push ghcr.io/eretic431/web

bp: build push

start:
	docker compose pull
	docker compose up -d