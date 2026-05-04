# Use an official Node.js runtime as a base image
FROM node:lts


RUN mkdir /app
WORKDIR /app



# Copy package.json and pnpm-lock.yaml to the container
COPY package.json ./

# Install app dependencies using pnpm
RUN npm install
# Copy the rest of the application code to the container
COPY . .

# Build the Next.js app
RUN npm run build

# Expose the port that the app will run on
EXPOSE 3000

# Define the command to run your app
#CMD ["npm run", "start"]
CMD ["npm", "run", "start"]
