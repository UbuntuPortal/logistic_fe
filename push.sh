#!/bin/bash

if [[ "$1" == "-h" || "$1" == "--help" ]]; then
  echo "Usage: ./push.sh"
  echo "Prompts for a commit message, then commits and pushes with format: USER: Message - Timestamp"
  echo "Options:"
  echo "  -h, --help    Show this help message"
  exit 0
fi

read -p "Enter commit message: " message


user=$(whoami)


timestamp=$(date '+%Y-%m-%d %H:%M:%S')

commit_msg="$user: $message - $timestamp"


git add .
git commit -m "$commit_msg"
git push
