FROM node:22

WORKDIR /bot
COPY . .

RUN corepack enable
RUN corepack install -g pnpm

RUN pnpm i
RUN pnpm exec tsc

CMD node dist/main.js
