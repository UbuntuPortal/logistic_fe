#!/bin/bash

# Help and usage
if [[ "$1" == "-h" || "$1" == "--help" ]]; then
  echo "Usage: ./push.sh"
  echo "Prompts for a commit message, then commits and pushes with format: USER: Message - Timestamp"
  echo "Options:"
  echo "  -h, --help    Show this help message"
  exit 0
fi

# Prompt for commit message
read -p "Enter commit message: " message

# Get current user
user=$(whoami)

# Get current timestamp
timestamp=$(date '+%Y-%m-%d %H:%M:%S')

# Format commit message
commit_msg="$user: $message - $timestamp"

# Run git commands
git add .
git commit -m "$commit_msg"
git push
