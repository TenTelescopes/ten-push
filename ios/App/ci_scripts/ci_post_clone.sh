#!/bin/sh
# Xcode Cloud runs this right after it clones the repo. The iPhone project gets Capacitor and its plugins from
# node_modules (see ios/App/CapApp-SPM/Package.swift), and the web app from ios/App/App/public; both are left out
# of the repo, so they are rebuilt here the same way `npm run ios:sync` does on the Mac.
set -e
export HOMEBREW_NO_INSTALL_CLEANUP=TRUE
export HOMEBREW_NO_AUTO_UPDATE=1
brew install node
cd "$CI_PRIMARY_REPOSITORY_PATH"
npm ci
npm run ios:sync
