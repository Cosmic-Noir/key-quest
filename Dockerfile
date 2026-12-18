FROM node:22-bullseye AS node

# Use Ruby 3.1.3 as the base image
FROM ruby:3.1.3

# Label with the version number
LABEL version="0.1.0"

# Copy Node.js and npm from the official Node image.
COPY --from=node /usr/local/bin/node /usr/local/bin/node
COPY --from=node /usr/local/lib/node_modules /usr/local/lib/node_modules
RUN ln -s ../lib/node_modules/npm/bin/npm-cli.js /usr/local/bin/npm && \
  ln -s ../lib/node_modules/npm/bin/npx-cli.js /usr/local/bin/npx

# Set the working directory inside the container
WORKDIR /key_quest

# Copy the Gemfile and Gemfile.lock
COPY Gemfile Gemfile.lock /key_quest/

# Install Ruby dependencies
RUN bundle install

# Copy the JavaScript dependency manifests.
COPY package.json package-lock.json /key_quest/

# Install the exact locked JavaScript dependency tree.
RUN npm ci

# Copy the entire project into the working directory inside the container
COPY . /key_quest/

# Expose port 3000 to the host
EXPOSE 3000
