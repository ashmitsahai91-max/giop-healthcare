---
name: GIOP Doctor Module
description: Durable patterns and gotchas from building the GIOP doctor portal — auth, query keys, DB schema conventions.
---

## TanStack Query v5 patterns (Orval-generated hooks)

- Mutation body always wrapped: `mutate({ data: body })`, void mutations use `mutate(undefined)`
- queryKey must be passed explicitly: `useGetX({ query: { queryKey: getGetXQueryKey(), enabled: ... } })`
- For parameterized queries: `useSearchPatients(params, { query: { queryKey: getSearchPatientsQueryKey(params), enabled: ... } })`
- Import all hooks and key helpers from `@workspace/api-client-react` barrel — never from `src/generated/api.schemas`

## JWT payload shape

`JwtPayload` has `{ userId, email, role }` — no `name` field. To get user name in routes, query the DB: `db.select().from(usersTable).where(eq(usersTable.id, userId))`.

## Route param typing

Express `req.params.id` is typed as `string | string[]` — always cast: `parseInt(req.params.id as string, 10)`.

## DB FK pattern for doctorId

`doctorId` is a nullable FK on `appointments`, `prescriptions`, `lab_reports`, `medical_history` tables — allows patient self-service without doctor assignment. Doctor endpoints filter by `doctorId = userId`.

**Why:** Patients can book appointments (no doctor assigned yet); doctors later claim/see appointments via their userId.

## requireDoctor guard

Inline helper in `routes/doctor.ts`:
```ts
function requireDoctor(req, res): boolean {
  if (req.user?.role !== "doctor") { res.status(403).json({ error: "Doctor access required" }); return false; }
  return true;
}
```

## Seeding approach

- Register user via `POST /api/auth/register` (easiest)
- Set profile via `PUT /api/doctor/profile` with Bearer token
- Insert appointments/prescriptions/lab_reports/notifications with doctorId via direct psql (the API doesn't have endpoints for doctors to seed their own assignment data)

## Test credentials

- Doctor: `arjun@giop.in` / `doctor123` (userId=5, Dr. Arjun Sharma, Cardiology, AIIMS, doctorProfileId=1)
- Patient: `priya@giop.in` / `patient123` (userId=4, Priya Sharma)
