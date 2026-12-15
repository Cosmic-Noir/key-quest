FROM node:18-bullseye AS node

# Use Ruby 3.1.3 as the base image
FROM ruby:3.1.3

# Label with the version number
LABEL version="0.1.0"

# Copy Node.js 18.x and Yarn from the official Node image.
COPY --from=node /usr/local/bin/node /usr/local/bin/node
COPY --from=node /opt/yarn-v1.22.22 /opt/yarn-v1.22.22
RUN ln -s /opt/yarn-v1.22.22/bin/yarn /usr/local/bin/yarn && \
  ln -s /opt/yarn-v1.22.22/bin/yarnpkg /usr/local/bin/yarnpkg

# Set the working directory inside the container
WORKDIR /key_quest

# Copy the Gemfile and Gemfile.lock
COPY Gemfile Gemfile.lock /key_quest/

# Install Ruby dependencies
RUN bundle install

# Copy package.json and yarn.lock
COPY package.json yarn.lock /key_quest/

# Install JavaScript dependencies using Yarn
RUN yarn install

# Copy the entire project into the working directory inside the container
COPY . /key_quest/

# Expose port 3000 to the host
EXPOSE 3000
