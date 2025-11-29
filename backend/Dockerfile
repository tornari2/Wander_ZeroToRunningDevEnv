FROM node:20-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy source code
COPY . .

# Copy and set up entrypoint
COPY docker-entrypoint.sh /usr/local/bin/
RUN chmod +x /usr/local/bin/docker-entrypoint.sh

# Expose port
EXPOSE 4000

# Use entrypoint to generate Prisma Client before starting
ENTRYPOINT ["docker-entrypoint.sh"]
CMD ["npx", "tsx", "watch", "src/index.ts"]

