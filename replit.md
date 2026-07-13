# GIOP Healthcare

A unified Indian healthcare full-stack platform connecting patients, doctors, hospitals, labs, pharmacies, and ambulances.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string, `SESSION_SECRET` — JWT signing secret

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite (artifact: `giop`, previewPath: `/`)
- API: Express 5 (artifact: `api-server`, port 8080, previewPath: `/api`)
- DB: PostgreSQL + Drizzle ORM
- Auth: JWT with bcrypt (SESSION_SECRET env var)
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/db/src/schema/` — Drizzle DB schema (source of truth for all tables)
- `lib/api-spec/openapi.yaml` — OpenAPI spec (source of truth for API contract)
- `lib/api-client-react/src/generated/` — Generated React Query hooks (do not edit)
- `artifacts/api-server/src/routes/` — Express route handlers
- `artifacts/giop/src/pages/patient/` — Patient portal React pages
- `artifacts/giop/src/pages/doctor/` — Doctor portal React pages
- `artifacts/giop/src/pages/hospital/` — Hospital portal React pages
- `artifacts/giop/src/components/dashboards.tsx` — PatientDashboard + DoctorDashboard + HospitalDashboard (sidebar shells)

## DB Tables

| Table | Description |
|---|---|
| users | All users (role: patient/doctor/hospital/lab/pharmacy/ambulance/admin) |
| patient_profiles | Patient medical details (blood type, allergies, DOB, emergency contact) |
| doctor_profiles | Doctor professional details (specialization, license, hospital, fee) |
| appointments | Appointments (patientId, doctorId nullable, status enum) |
| prescriptions | Prescriptions (patientId, doctorId nullable, medication/dosage/frequency) |
| lab_reports | Lab test orders and results (patientId, doctorId nullable) |
| medical_history | Medical history records (patientId, doctorId nullable) |
| notifications | System notifications for all users (userId, isRead) |
| sos_events | Emergency SOS triggers (patientId, lat/lng, status) |
| referrals | Doctor referrals (doctorId, patientId, referredToName, type, status) |
| hospital_profiles | Hospital info (name, type, address, beds, ICU beds) |
| departments | Hospital departments (name, head doctor, active) |
| hospital_doctors | Doctors assigned to hospital (doctorId, hospitalId, department, designation) |
| patient_admissions | Admitted patients (patientId, hospitalId, doctorId, ward, bed, status) |
| hospital_beds | Bed inventory by ward type (general/icu/emergency/maternity/pediatric/surgical) |
| emergency_intakes | Emergency patient intake (name, age, type, severity, status) |

## Architecture decisions

- JWT auth stored in localStorage, passed as Bearer token — SESSION_SECRET env must be set
- doctorId is nullable FK on appointments/prescriptions/lab_reports/medical_history — allows patient self-service without doctor assignment
- OpenAPI spec is contract-first: always update `openapi.yaml` → run codegen → then implement routes and hooks
- Doctor notifications are sent automatically when doctor performs actions (prescribe, order test, update appointment)
- Patient search (`/api/doctor/patients`) uses ilike for name matching + exact match for numeric IDs
- Hospital beds are auto-initialized per ward type when hospital profile is first created
- Hospital appointments are derived from doctors assigned to the hospital (via hospital_doctors table)

## Product

**Patient Portal** (priya@giop.in / patient123):
- Overview dashboard with health summary
- Appointment booking and management
- Prescription and lab report history
- Medical history and emergency SOS

**Doctor Portal** (arjun@giop.in / doctor123):
- Overview with today's schedule
- Appointment management (confirm/complete/cancel with patient notifications)
- Patient search and full medical records view
- Write prescriptions and order lab tests for patients
- Patient referrals (doctor/hospital)
- Notifications with badge count

**Hospital Portal** (aiims@giop.in / hospital123):
- Analytics overview (beds, occupancy, admissions, emergencies today)
- Department management (create, edit, deactivate)
- Doctor management (assign/remove doctors to hospital)
- Patient admissions (admit, discharge, assign doctor, filter by status)
- Bed management (per-ward occupancy with visual progress bars)
- Emergency intake (register, triage, progress status: waiting → in_treatment → admitted → discharged)
- Appointments view (all appointments for hospital doctors)
- Notifications (patient admission/discharge, emergency alerts, doctor assignment)

## Test Credentials

- Patient: `priya@giop.in` / `patient123` (userId=4, Priya Sharma)
- Doctor: `arjun@giop.in` / `doctor123` (userId=5, Dr. Arjun Sharma, Cardiology, AIIMS)
- Hospital: `aiims@giop.in` / `hospital123` (userId=6, AIIMS New Delhi, teaching hospital)

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- Mutation pattern: `mutate({ data: body })` or `mutate(undefined)` for void mutations
- queryKey must be passed explicitly in TanStack Query v5: `useGetX({ query: { queryKey: getGetXQueryKey() } })`
- Import generated types from `@workspace/api-client-react` barrel, NOT from `src/generated/api.schemas`
- `pnpm run typecheck` (not `build`) to verify — `build` fails from bash due to missing PORT/BASE_PATH env
- `pnpm approve-builds` needed for native addon packages (e.g. bcrypt) after adding to catalog
- Doctor appointments list only shows appointments where `doctorId = userId` — seed data must set this column
- Status filter params are typed as enums — cast with `as Type | undefined` when coming from useState strings
- Hospital appointments are fetched from doctors in hospital_doctors table; empty if no doctors assigned

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
