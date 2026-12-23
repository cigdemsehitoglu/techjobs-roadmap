#!/usr/bin/env bash
# Build the refresh image, import it into the k3s node with ctr, apply its daily CronJob.
# Run it after changing roadmaps, topics, taxonomy or scripts; new job data needs no deploy.
#
#   WORKER_SSH=root@<node> DEPLOY_TARGET=staging ./deploy/deploy.sh
#
# DEPLOY_TARGET=prod|staging (default prod): namespace job-hub or job-hub-dev.
# WORKER_SSH: the job-hub node, the same value job-hub's and job-hub-crawl's deploy.sh use.
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."

DEPLOY_TARGET="${DEPLOY_TARGET:-prod}"
case "${DEPLOY_TARGET}" in
  prod) NS=job-hub ;;
  staging) NS=job-hub-dev ;;
  *) echo "ERROR: DEPLOY_TARGET must be prod or staging (got: ${DEPLOY_TARGET})" >&2; exit 1 ;;
esac
: "${WORKER_SSH:?set WORKER_SSH=user@host of the job-hub node}"
export KUBECONFIG="${KUBECONFIG:-$HOME/.kube/personal-infra.yaml}"

# One tag per target, so a staging deploy never changes what prod runs.
IMAGE="techjobs-roadmap:${DEPLOY_TARGET}"
REF="docker.io/library/${IMAGE}"
SSH_OPTS=(-o ServerAliveInterval=30 -o ServerAliveCountMax=120 -o StrictHostKeyChecking=accept-new)

echo "==> docker build ${IMAGE}"
docker build --platform linux/amd64 -t "${IMAGE}" .

echo "==> import image to ${WORKER_SSH}"
docker save "${IMAGE}" | ssh "${SSH_OPTS[@]}" "${WORKER_SSH}" 'ctr -n k8s.io images import -'
# Pinned, or kubelet's image GC could drop it between runs, and there is no registry to pull it from.
# The build it replaces is removed by the prune step of job-hub's and job-hub-crawl's deploys.
ssh "${SSH_OPTS[@]}" "${WORKER_SSH}" "ctr -n k8s.io images label '${REF}' io.cri-containerd.pinned=pinned"

echo "==> apply CronJob in ${NS}"
sed -E -e "s/^([[:space:]]*namespace:) job-hub$/\1 ${NS}/" -e "s#(image: docker.io/library/techjobs-roadmap:)prod#\1${DEPLOY_TARGET}#" \
  deploy/k8s/cronjob-refresh.yaml | kubectl apply -f -

echo "==> done. Run it now:"
echo "    kubectl -n ${NS} create job --from=cronjob/techjobs-roadmap-refresh roadmap-refresh-manual-\$(date +%s)"
