FROM node:18

WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 3000

LABEL org.opencontainers.image.source=https://github.com/Eretic431/sep

CMD npm run dev