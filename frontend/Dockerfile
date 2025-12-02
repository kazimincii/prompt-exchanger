FROM node:20-alpine

WORKDIR /app/frontend

COPY frontend/package*.json ./

RUN npm install --production=false

# Copy shared folder and install its dependencies
COPY shared /app/shared
WORKDIR /app/shared
RUN npm install

# Back to frontend
WORKDIR /app/frontend

COPY frontend .

RUN npm run build

EXPOSE 3001

CMD ["npm", "run", "start"]
