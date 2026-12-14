# GTI Demo Portal

A stand-in for two pages of the GTI lab portal (**Pre Accessioning Requisitions** and **All Requisitions**)
plus a small API, so TrueMed Capture's integration can be shown to the client before we use GTI's real APIs.

**Sample data only.** This runs on Vercel and its own Supabase project without a HIPAA agreement —
never upload real requisitions or patient information.

## Flow

1. **Upload to SFTP** (Pre Accessioning page) stands in for the lab's SFTP drop: each PDF becomes one
   order with an order # (`GTB-0321500`) and accession (`B` + MMDDYY + sequence), status **Missing info**.
2. The order is completed either by hand (**Continue** → PDF beside a data-entry form) or by
   TrueMed Capture through the API.
3. A completed order leaves Pre Accessioning and shows in **All Requisitions** as
   **Pending Specimen Collection**; **Check In** moves it to **Processing**.

## API (for TrueMed Capture)

Every call sends `x-api-key: <GTI_API_KEY>`.

| Method | Path | What it does |
|---|---|---|
| GET | `/api/pre-accessioning` | Orders waiting for data entry: `{ orders: [{ orderNo, accession, status, requisitionType, fileName, addedAt, pdfUrl }] }` |
| GET | `/api/requisitions/{orderNo}/pdf` | The order's PDF |
| PUT | `/api/requisitions/{orderNo}` | Submit the extracted data (JSON, keys below). 200 → moved to Pending Specimen Collection · 400 → required field missing · 404 → no such order · 409 → already completed |
| GET | `/api/requisitions/{orderNo}` | The order's current state |

PUT body keys (required marked *): `first_name`*, `last_name`*, `dob`* (YYYY-MM-DD), `gender`, `phone`,
`address`, `physician_name`*, `physician_npi`, `facility`*, `requisition_type`, `test_type`,
`tests`* (string or array), `diagnoses` (string or array), `specimen_type`, `collection_date` (YYYY-MM-DD),
`collection_time` (HH:MM), `ins_type`, `insurance_provider`, `policy_number`. Unknown keys are ignored.

```bash
curl -H "x-api-key: $GTI_API_KEY" https://<portal>/api/pre-accessioning
curl -X PUT -H "x-api-key: $GTI_API_KEY" -H "Content-Type: application/json" \
  -d '{"first_name":"Test","last_name":"Patient","dob":"1980-01-01","physician_name":"Dr Demo","facility":"Demo Clinic","tests":["CBC w/o Diff","Lipid Panel"]}' \
  https://<portal>/api/requisitions/GTB-0321500
```

## Setup

1. Create a new Supabase project (not TrueMed Capture's) and run `supabase/schema.sql` in its SQL editor.
2. Copy `.env.example` to `.env.local` and fill it in. `GTI_API_KEY`: any long random string,
   e.g. `openssl rand -hex 32`.
3. `npm install` · `npm run dev` → http://localhost:3000 (browser asks for DEMO_USER / DEMO_PASSWORD).

## Deploy (Vercel)

Import the GitHub repo in Vercel, add the five variables from `.env.example` under
Settings → Environment Variables, and deploy. Uploads are limited to about 4MB per request on Vercel.
