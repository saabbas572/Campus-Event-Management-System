FROM node:18

WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 3000

LABEL org.opencontainers.image.source=https://github.com/Eretic431/sep

ENV MONGODB_URI=mongodb+srv://abdulbasit:a2ROGCvmzpAOJxu3@cluster0.z9wlx.mongodb.net/project
ENV NEXT_PUBLIC_API_URL=http://94.26.236.221
ENV JWT_SECRET=secret
ENV GMAIL_USER=ariful00892@gmail.com
ENV GMAIL_PASS="yiuh sagk rndf bjxe"

RUN npm run build
CMD npm run start