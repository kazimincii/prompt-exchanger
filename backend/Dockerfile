FROM node:20-alpine

WORKDIR /app

# Install system deps for Prisma + bcrypt
RUN apk add --no-cache openssl

COPY package*.json ./

RUN npm install --production=false

COPY . .

# Generate Prisma client and build
RUN npx prisma generate
RUN npm run build

EXPOSE 3000

CMD ["npm", "run", "start"]
