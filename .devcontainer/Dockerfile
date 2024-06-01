FROM node:22

ENV LANG=C.UTF-8
ENV LANGUAGE=en_US:en
ENV LC_ALL=C.UTF-8

RUN apt-get update
RUN apt-get -y upgrade

# OMZ
RUN apt-get -y install \
  curl \
  git \
  zsh

RUN chsh -s /bin/zsh

ENV OMZ_URL=https://raw.github.com/ohmyzsh/ohmyzsh/master/tools/install.sh
RUN curl -fsSL "$OMZ_URL" | sh

## OMZ - Autoupdate
ENV AUTOUPDATE_REPO=https://github.com/tamcore/autoupdate-oh-my-zsh-plugins.git
RUN git clone "$AUTOUPDATE_REPO" ~/.oh-my-zsh/custom/plugins/autoupdate

## OMZ - Autosuggestions
ENV ZSH_AUTOSUGGEST_REPO=https://github.com/zsh-users/zsh-autosuggestions.git
RUN git clone "$ZSH_AUTOSUGGEST_REPO" ~/.oh-my-zsh/custom/plugins/zsh-autosuggestions

## OMZ - Syntax highlighting
ENV ZSH_SYNTAX_HIGHLIGHTING_REPO=https://github.com/zsh-users/zsh-syntax-highlighting.git
RUN git clone "$ZSH_SYNTAX_HIGHLIGHTING_REPO" ~/.oh-my-zsh/custom/plugins/zsh-syntax-highlighting

## OMZ - Enable plugins
RUN sed -i \
  's/plugins=(\(.*\))/plugins=(\1 autoupdate zsh-autosuggestions zsh-syntax-highlighting)/' \
  ~/.zshrc

# # python3.12
# RUN apt-get -y install software-properties-common
# RUN add-apt-repository ppa:deadsnakes/ppa
# RUN apt-get update
# RUN DEBIAN_FRONTEND=noninteractive apt-get -y install python3.12

# nodejs
# RUN curl -fsSL https://deb.nodesource.com/setup_current.x | bash -
# RUN apt-get -y install nodejs
# RUN npm -g i npm
RUN corepack enable
RUN corepack install -g pnpm

# deno
RUN curl -fsSL https://deno.land/install.sh | sh
RUN echo 'export DENO_INSTALL=~/.deno' >>~/.zshrc
RUN echo 'PATH+=:~/.deno/bin' >>~/.zshrc

# bun
RUN curl -fsSL https://bun.sh/install | bash

RUN apt-get autoremove
RUN apt-get clean
RUN apt-get autoclean
RUN apt-get -f install
