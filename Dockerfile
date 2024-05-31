FROM node:22

# Copy project files
WORKDIR /bot
COPY . .

# Install dependencies
RUN corepack enable
RUN pnpm i --frozen-lockfile

# Build project
RUN rm -rf dist
RUN pnpm exec tsc

CMD node dist/main.js
