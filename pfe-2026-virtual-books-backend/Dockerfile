# Use official Node.js 24 Alpine image
FROM node:24-alpine

# Install build tools for TypeScript and Nest CLI
RUN apk add --no-cache python3 make g++ bash

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install all dependencies including dev (needed for Nest CLI)
RUN npm install

# Copy source code
COPY . .

# Expose application port
EXPOSE 3001

# Run the app using NestJS CLI like in local
CMD ["npm", "run", "start"]
