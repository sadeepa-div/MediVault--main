FROM node:24-bookworm-slim AS client-build
WORKDIR /app/client
COPY client/package*.json ./
RUN npm ci
COPY client/ ./
RUN npm run build

FROM node:24-bookworm-slim AS runtime
ENV NODE_ENV=production
WORKDIR /app/server
COPY server/package*.json ./
RUN npm ci --omit=dev \
    && install -d -o node -g node uploads
COPY server/src/ ./src/
COPY --from=client-build /app/client/dist/ /app/client/dist/
USER node
EXPOSE 5000
CMD ["node", "src/index.js"]
