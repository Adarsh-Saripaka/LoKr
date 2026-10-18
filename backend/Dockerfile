FROM node:20-alpine

WORKDIR /app

# Install build tools required for compiling the native argon2 module
RUN apk add --no-cache python3 make g++

COPY package*.json ./

RUN npm install

COPY . .

ENV PORT=5000 \
    DB_HOST=db \
    DB_PORT=5432 \
    DB_NAME=lokr

EXPOSE 5000

CMD ["node", "src/server.js"]
