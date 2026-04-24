#!/bin/bash
echo "Welcome to Conquistador (Beta)"
echo "1. Start Development Mode"
echo "2. Start Multiplayer Server"
echo "3. Build Project"
echo "4. Preview Project"
echo "5. Exit"
read -p "Enter your choice: " choice
if [ "$choice" == "1" ]; then
    echo "Starting Development Mode..."
    npm run dev
elif [ "$choice" == "2" ]; then
    echo "Starting Multiplayer Server..."
    node server.js
elif [ "$choice" == "3" ]; then
    echo "Building Project..."
    npm run build
elif [ "$choice" == "4" ]; then
    echo "Previewing Project..."
    open index.html
else
    echo "Exiting..."
fi
