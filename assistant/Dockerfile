FROM node:22-slim

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY tsconfig.json ./
COPY src ./src
COPY .env.example ./.env.example

RUN npm run build

EXPOSE 8080
CMD ["npm", "start"]
