FROM node:22-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts
COPY repetidor.js ./
USER node
ENV PORT=8787
EXPOSE 8787
CMD ["node", "--max-old-space-size=48", "repetidor.js"]
