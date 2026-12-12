#!/bin/bash
set -euo pipefail

# Get current date.
curdate=`date +'%m-%d-%Y'`

# Build the site and the docker image.
docker build --pull -t bitcoincash .

# Tag and push to Docker Hub.
docker tag bitcoincash zquestz/bitcoincash:latest
docker tag bitcoincash zquestz/bitcoincash:$curdate
docker push zquestz/bitcoincash:latest
docker push zquestz/bitcoincash:$curdate

# Restart kubernetes deployment and wait until the new pods are ready.
kubectl rollout restart deployment/bitcoincash
kubectl rollout status deployment/bitcoincash
