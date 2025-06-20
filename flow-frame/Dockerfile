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

<<<<<<< HEAD
# Expose the port your app runs on inside the container
EXPOSE 5173
=======
# Set working directory to client
WORKDIR /app/client
>>>>>>> 8c1d7ba11e7714a8d476b043018afb9d4f253228

# Expose Vite dev server port
EXPOSE 5173

# Start the Vite dev server
CMD ["npm", "run", "dev"]
