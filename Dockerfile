# The generated HTML, JavaScript and HEX are identical on both target platforms.
FROM --platform=$BUILDPLATFORM node:24-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --ignore-scripts --no-audit --no-fund
COPY *.mjs build.sh ./
COPY web web
RUN sh build.sh
FROM nginx:alpine
COPY --from=builder /app/dist/ /usr/share/nginx/html/
EXPOSE 80
