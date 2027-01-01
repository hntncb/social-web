FROM node:22-alpine AS builder

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY . .

RUN npm run build

RUN chmod +x entrypoint.sh

EXPOSE 3000

ARG APP_VERSION=dev

ENV APP_VERSION=$APP_VERSION

ENTRYPOINT ["/app/entrypoint.sh"]

CMD [ "npm", "run", "dev"]