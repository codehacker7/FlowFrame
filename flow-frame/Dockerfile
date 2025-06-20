# Use the latest LTS version of Node.js
FROM node:20-alpine

# Set the working directory inside the container
WORKDIR /app

# Copy frontend package files
COPY client/package*.json ./client/

# Install dependencies
RUN cd client && npm install

# Copy the rest of the client app
COPY client ./client

# Set working directory to client
WORKDIR /app/client

# Expose Vite dev server port
EXPOSE 5173

# Start the Vite dev server
CMD ["npm", "run", "dev"]
