#!/bin/bash

echo "Hexo Admin CLI Installation Script"
echo "----------------------------------"

# Check for Node.js and npm
if command -v node >/dev/null 2>&1; then
    echo "Node.js is already installed."
else
    echo "Node.js is not installed. Please install Node.js (LTS version recommended) from https://nodejs.org/en/download/ or using your system's package manager."
    echo "For example, on macOS with Homebrew: brew install node"
    echo "On Ubuntu/Debian: sudo apt install nodejs npm"
    exit 1
fi

if command -v npm >/dev/null 2>&1; then
    echo "npm is already installed."
else
    echo "npm is not installed. Please install it alongside Node.js."
    exit 1
fi

echo "Installing project dependencies..."
npm install

if [ $? -eq 0 ]; then
    echo "Dependencies installed successfully."
    echo ""
    echo "Installation complete!"
    echo "To start the Hexo Admin CLI, navigate to this directory in your terminal and run:"
    echo "npm run dev"
    echo ""
    echo "The admin panel will typically be accessible at http://localhost:3000"
else
    echo "Error: Failed to install dependencies. Please check the error messages above."
    exit 1
fi