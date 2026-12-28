FROM node:24.24.0-slim

WORKDIR /e2e

COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund && npx playwright install --with-deps --only-shell chromium

COPY . .

CMD ["npm", "test"]
