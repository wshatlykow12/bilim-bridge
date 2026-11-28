#!/usr/bin/env bash
# Bilim Bridge — tek seferlik kurulum (Google Cloud Shell'de çalıştırılır).
# 1) GitHub'daki wshatlykow12/bilim-bridge deposu, ANAHTAR SAKLAMADAN (Workload Identity) Firebase'e yayın yapabilsin.
#    Yetki yalnızca bu depoya ve yalnızca yayın (Hosting + Firestore kuralları) için verilir.
# 2) Siteyi ilk kez bilim-bridge.firebaseapp.com adresine yayınlar.
set -euo pipefail
P=bilim-bridge
R=wshatlykow12/bilim-bridge
SA=gh-deploy@$P.iam.gserviceaccount.com
echo "▶ Proje: $P"
gcloud config set project $P >/dev/null
N=$(gcloud projects describe $P --format='value(projectNumber)')
echo "▶ Servisler açılıyor…"
gcloud services enable iam.googleapis.com iamcredentials.googleapis.com sts.googleapis.com cloudresourcemanager.googleapis.com \
  firebase.googleapis.com firebasehosting.googleapis.com firebaserules.googleapis.com firestore.googleapis.com >/dev/null
echo "▶ GitHub kimlik havuzu…"
gcloud iam workload-identity-pools describe github --location=global >/dev/null 2>&1 || \
  gcloud iam workload-identity-pools create github --location=global --display-name="GitHub" >/dev/null
gcloud iam workload-identity-pools providers describe github --location=global --workload-identity-pool=github >/dev/null 2>&1 || \
  gcloud iam workload-identity-pools providers create-oidc github --location=global --workload-identity-pool=github \
    --display-name="GitHub Actions" --issuer-uri="https://token.actions.githubusercontent.com" \
    --attribute-mapping="google.subject=assertion.sub,attribute.repository=assertion.repository" \
    --attribute-condition="assertion.repository=='$R'" >/dev/null
echo "▶ Yayın hesabı…"
gcloud iam service-accounts describe $SA >/dev/null 2>&1 || gcloud iam service-accounts create gh-deploy --display-name="GitHub yayın (Bilim Bridge)" >/dev/null
# yeni hesap Google'ın her yerinde birkaç saniye içinde görünür: hazır olana kadar tekrar dene
retry() { for i in 1 2 3 4 5 6 7 8 9 10 11 12; do "$@" >/dev/null 2>&1 && return 0; echo "  … bekleniyor ($i)"; sleep 10; done; "$@"; }
for r in roles/firebasehosting.admin roles/firebaserules.admin roles/firebase.viewer roles/serviceusage.serviceUsageConsumer; do
  retry gcloud projects add-iam-policy-binding $P --member="serviceAccount:$SA" --role=$r --condition=None
done
retry gcloud iam service-accounts add-iam-policy-binding $SA --role=roles/iam.workloadIdentityUser \
  --member="principalSet://iam.googleapis.com/projects/$N/locations/global/workloadIdentityPools/github/attribute.repository/$R"
echo "  ✓ yetkiler verildi"
echo "▶ İlk yayın…"
rm -rf ~/bb-deploy && git clone -q --depth 1 https://github.com/$R ~/bb-deploy && cd ~/bb-deploy
firebase deploy --only hosting,firestore:rules --project $P --non-interactive
echo ""
echo "✅ BİTTİ — site: https://$P.firebaseapp.com"
