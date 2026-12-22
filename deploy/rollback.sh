#!/bin/bash
set -e
cd /opt/shared/projects/restroos
PREVIOUS=$(cat previous_version.txt)
[ -z "$PREVIOUS" ] && echo "No previous version found." && exit 1
echo "Rolling back Restroos to: $PREVIOUS"
echo "$PREVIOUS" > current_version.txt
sed -i "s/^VERSION=.*/VERSION=$PREVIOUS/" .env
docker compose pull
docker compose up -d --force-recreate
