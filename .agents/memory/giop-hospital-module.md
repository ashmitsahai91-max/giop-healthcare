---
name: GIOP Hospital Module
description: Durable patterns and gotchas from building the GIOP hospital portal — status enums, bed initialization, appointment derivation.
---

## Status enum casting in query params

Query param filters from `useState("")` are `string` but generated hooks expect specific enum types. Cast explicitly:
```ts
type AdmStatus = "admitted" | "discharged" | "transferred";
const admStatus = (statusFilter || undefined) as AdmStatus | undefined;
```

**Why:** Orval generates strict enum types from OpenAPI; string literals aren't assignable without a cast.

## Bed auto-initialization

When `getOrCreateHospitalProfile()` creates a new hospital profile, it seeds one row per ward type in `hospital_beds` with sensible defaults (general:50, icu:10, emergency:20, maternity:15, pediatric:10, surgical:20). Also idempotently fills in any missing ward types on `GET /hospital/beds`.

**Why:** Prevents crashes on first bed-management load for new hospitals.

## Hospital appointments derivation

`GET /hospital/appointments` does NOT store hospitalId on appointments. Instead it:
1. Queries `hospital_doctors` for all active doctorIds at this hospital
2. Then queries `appointments` where `doctorId = ANY(docIds)`
Returns empty array if no doctors are assigned.

**Why:** Appointments belong to doctors; hospital gets visibility via staff assignment.

## requireHospital guard

Inline helper in `routes/hospital.ts`:
```ts
function requireHospital(req, res): boolean {
  if (req.user?.role !== "hospital") { res.status(403).json({ error: "Hospital access required" }); return false; }
  return true;
}
```

## Profile auto-create pattern

`getOrCreateHospitalProfile(userId)` is called at the start of every route. It creates the profile row + bed inventory on first access, so no explicit "setup" step is needed. Idempotent.

## Cross-module notifications

Hospital actions that trigger notifications:
- Admit patient → patient notified ("Hospital Admission"), assigned doctor notified, hospital user notified
- Discharge patient → patient notified ("Discharge Notice")
- Assign new doctor to admission → doctor notified
- Emergency intake → hospital user notified (type: "sos"), patient notified if patientId linked
- Assign doctor to hospital → doctor notified ("Hospital Assignment")

## Test credentials

- Hospital: `aiims@giop.in` / `hospital123` (userId=6, AIIMS New Delhi, teaching, hospital_profiles.id=1)
- Seeded: 6 departments (Cardiology, Neurology, Orthopedics, Oncology, Emergency Medicine, Pediatrics)
- Seeded: Dr. Arjun Sharma (userId=5) assigned, Cardiology dept, Senior Consultant
- Seeded: Priya Sharma (userId=4) admitted to Cardiology ward, Bed C-101
- Seeded: 2 emergency intakes (Rahul Verma critical, Sunita Devi serious)
