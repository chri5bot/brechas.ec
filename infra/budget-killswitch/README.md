# brechas.ec Budget Kill-Switch

Private Cloud Run webhook subscribed to the `budget-killswitch` Pub/Sub topic on GCP project `phrasal-gift-6tpdm`.

## How it works

1. The GCP Billing Budget (`brechas.ec $5 monthly guard`) publishes spend updates to Pub/Sub topic `projects/phrasal-gift-6tpdm/topics/budget-killswitch`.
2. Pub/Sub pushes authenticated OIDC requests to the private `budget-killswitch` Cloud Run service (`--no-allow-unauthenticated`).
3. Below `$5.00`, the webhook logs current spend and returns `200 OK` without touching `brechas.ec`.
4. At or above `$5.00` (`costAmount >= 5` or `alertThresholdExceeded >= 1.0`), it removes `allUsers` from `roles/run.invoker` on `brechas-ec` so Google's edge blocks external traffic at `$0` compute cost without breaking domain mappings, TLS certificates, or Firestore data.

## Re-enabling `brechas.ec` after a trigger

```bash
gcloud run services add-iam-policy-binding brechas-ec \
  --project=phrasal-gift-6tpdm \
  --region=us-east1 \
  --member=allUsers \
  --role=roles/run.invoker
```
