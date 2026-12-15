#!/bin/bash
# Sur sites-vitrines, en root, depuis l'archive de la CI déjà vérifiée par l'agent vitrines-deploy.
# Usage : bash install.sh <SHA>
# Remplace le conteneur cv-infra par la nouvelle image, avec les mêmes réglages, et revient à l'ancienne en cas d'échec.
set -euo pipefail
umask 077
test "$(hostname -s)" = sites-vitrines
exec 9>/run/cv-site.lock
flock -n 9
sha=${1:?SHA Git}
[[ $sha =~ ^[a-f0-9]{40}$ ]]
sha256sum -c SHA256SUMS
name=cv-infra
image=cv:$sha
docker load -i web.tar.gz
test "$(docker image inspect -f '{{.Architecture}} {{index .Config.Labels "org.opencontainers.image.revision"}}' "$image")" = "amd64 $sha"
test "$(docker network inspect -f '{{.Internal}} {{(index .IPAM.Config 0).Subnet}}' "$name")" = 'true 172.30.195.0/28'

run_site() {
  docker run -d --name "$name" --restart unless-stopped --network "$name" --ip 172.30.195.2 \
    --read-only --tmpfs /tmp:rw,nosuid,nodev,size=64m \
    --tmpfs /app/.next/cache:rw,nosuid,nodev,size=64m,mode=1777 \
    --cap-drop=ALL --security-opt no-new-privileges --log-opt max-size=3m --log-opt max-file=2 \
    --health-cmd "wget -q -O /dev/null http://127.0.0.1:3000/fr || exit 1" \
    --health-interval 30s --health-timeout 5s --health-start-period 30s --health-retries 3 "$1"
}
healthy() {
  for _ in $(seq 1 60); do
    if [ "$(docker inspect -f '{{.State.Health.Status}}' "$name" 2>/dev/null)" = healthy ] &&
       curl -fsS --max-time 5 -o /dev/null http://10.73.50.10:3201/fr; then
      return 0
    fi
    sleep 2
  done
  return 1
}

old=$(docker inspect -f '{{.Image}}' "$name")
docker tag "$old" cv:previous
docker rm -f "$name"
rollback() {
  trap - ERR
  echo 'Échec de la nouvelle version, retour à la précédente' >&2
  docker rm -f "$name" || true
  run_site cv:previous
  healthy
  exit 1
}
trap rollback ERR
run_site "$image"
healthy
trap - ERR
for image_ref in $(docker image ls --format '{{.Repository}}:{{.Tag}}' cv); do
  case "$image_ref" in "$image"|cv:previous) ;; *) docker rmi "$image_ref" >/dev/null || true ;; esac
done
echo "CV $sha en ligne"
