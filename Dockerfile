FROM node:22

# Copy project files
WORKDIR /canvas-api-discord-bot
COPY . .

# Install dependencies
RUN corepack enable
RUN pnpm i --frozen-lockfile

# Build project
RUN pnpm clean
RUN pnpm build

CMD pnpm start
