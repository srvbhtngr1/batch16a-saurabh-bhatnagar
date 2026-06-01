# Use official Node.js LTS image
FROM node:18-alpine

# Set working directory inside the container
WORKDIR /app

# Copy dependency manifest first (layer caching)
COPY package*.json ./

# Install production dependencies
RUN npm install --omit=dev

# Copy application source
COPY . .

# Expose the service port
EXPOSE 3000

# Start the service
CMD ["node", "index.js"]
