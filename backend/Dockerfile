FROM node:22-alpine AS builder

WORKDIR /app

COPY package*.json ./

RUN npm install

ARG APP_VERSION

COPY . .

RUN npm run build

RUN chmod +x entrypoint.sh

EXPOSE 3000

ENTRYPOINT ["/app/entrypoint.sh"]

CMD [ "npm", "run", "dev"]