import { Router, type IRouter } from "express";
import { eq, and, desc } from "drizzle-orm";
import {
  db,
  usersTable,
  patientProfilesTable,
  appointmentsTable,
  prescriptionsTable,
  labReportsTable,
  medicalHistoryTable,
  notificationsTable,
  sosEventsTable,
} from "@workspace/db";
import {
  UpdatePatientProfileBody,
  BookAppointmentBody,
  ListAppointmentsQueryParams,
  TriggerSOSBody,
} from "@workspace/api-zod";
import { requireAuth } from "../middlewares/requireAuth";

const router: IRouter = Router();

// ─── Profile ────────────────────────────────────────────────────────────────

router.get("/patient/profile", requireAuth, async (req, res): Promise<void> => {
  const userId = req.user!.userId;

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId));
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  const [profile] = await db
    .select()
    .from(patientProfilesTable)
    .where(eq(patientProfilesTable.userId, userId));

  res.json({
    id: profile?.id ?? 0,
    userId,
    name: user.name,
    email: user.email,
    phone: profile?.phone ?? null,
    dateOfBirth: profile?.dateOfBirth ?? null,
    bloodType: profile?.bloodType ?? null,
    address: profile?.address ?? null,
    allergies: profile?.allergies ?? null,
    emergencyContactName: profile?.emergencyContactName ?? null,
    emergencyContactPhone: profile?.emergencyContactPhone ?? null,
  });
});

router.put("/patient/profile", requireAuth, async (req, res): Promise<void> => {
  const userId = req.user!.userId;

  const parsed = UpdatePatientProfileBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId));
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  const [existing] = await db
    .select()
    .from(patientProfilesTable)
    .where(eq(patientProfilesTable.userId, userId));

  let profile;
  if (existing) {
    [profile] = await db
      .update(patientProfilesTable)
      .set(parsed.data)
      .where(eq(patientProfilesTable.userId, userId))
      .returning();
  } else {
    [profile] = await db
      .insert(patientProfilesTable)
      .values({ userId, ...parsed.data })
      .returning();
  }

  req.log.info({ userId }, "Patient profile updated");

  res.json({
    id: profile.id,
    userId,
    name: user.name,
    email: user.email,
    phone: profile.phone ?? null,
    dateOfBirth: profile.dateOfBirth ?? null,
    bloodType: profile.bloodType ?? null,
    address: profile.address ?? null,
    allergies: profile.allergies ?? null,
    emergencyContactName: profile.emergencyContactName ?? null,
    emergencyContactPhone: profile.emergencyContactPhone ?? null,
  });
});

// ─── Appointments ────────────────────────────────────────────────────────────

router.get("/patient/appointments", requireAuth, async (req, res): Promise<void> => {
  const userId = req.user!.userId;
  const queryParsed = ListAppointmentsQueryParams.safeParse(req.query);
  const status = queryParsed.success ? queryParsed.data.status : undefined;

  const rows = status
    ? await db
        .select()
        .from(appointmentsTable)
        .where(and(eq(appointmentsTable.patientId, userId), eq(appointmentsTable.status, status)))
        .orderBy(desc(appointmentsTable.createdAt))
    : await db
        .select()
        .from(appointmentsTable)
        .where(eq(appointmentsTable.patientId, userId))
        .orderBy(desc(appointmentsTable.createdAt));

  res.json(
    rows.map((a) => ({
      id: a.id,
      patientId: a.patientId,
      doctorName: a.doctorName,
      specialty: a.specialty,
      appointmentDate: a.appointmentDate,
      appointmentTime: a.appointmentTime,
      status: a.status,
      notes: a.notes ?? null,
      createdAt: a.createdAt.toISOString(),
    })),
  );
});

router.post("/patient/appointments", requireAuth, async (req, res): Promise<void> => {
  const userId = req.user!.userId;

  const parsed = BookAppointmentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [apt] = await db
    .insert(appointmentsTable)
    .values({ patientId: userId, ...parsed.data })
    .returning();

  // Create notification for the new appointment
  await db.insert(notificationsTable).values({
    userId,
    title: "Appointment Booked",
    message: `Your appointment with ${apt.doctorName} (${apt.specialty}) on ${apt.appointmentDate} at ${apt.appointmentTime} has been booked.`,
    type: "appointment",
  });

  req.log.info({ userId, appointmentId: apt.id }, "Appointment booked");

  res.status(201).json({
    id: apt.id,
    patientId: apt.patientId,
    doctorName: apt.doctorName,
    specialty: apt.specialty,
    appointmentDate: apt.appointmentDate,
    appointmentTime: apt.appointmentTime,
    status: apt.status,
    notes: apt.notes ?? null,
    createdAt: apt.createdAt.toISOString(),
  });
});

router.delete("/patient/appointments/:id", requireAuth, async (req, res): Promise<void> => {
  const userId = req.user!.userId;
  const id = Number(req.params.id);

  if (!id || isNaN(id)) {
    res.status(400).json({ error: "Invalid appointment id" });
    return;
  }

  const [apt] = await db
    .select()
    .from(appointmentsTable)
    .where(and(eq(appointmentsTable.id, id), eq(appointmentsTable.patientId, userId)));

  if (!apt) {
    res.status(404).json({ error: "Appointment not found" });
    return;
  }

  const [updated] = await db
    .update(appointmentsTable)
    .set({ status: "cancelled" })
    .where(eq(appointmentsTable.id, id))
    .returning();

  req.log.info({ userId, appointmentId: id }, "Appointment cancelled");

  res.json({
    id: updated.id,
    patientId: updated.patientId,
    doctorName: updated.doctorName,
    specialty: updated.specialty,
    appointmentDate: updated.appointmentDate,
    appointmentTime: updated.appointmentTime,
    status: updated.status,
    notes: updated.notes ?? null,
    createdAt: updated.createdAt.toISOString(),
  });
});

// ─── Prescriptions ───────────────────────────────────────────────────────────

router.get("/patient/prescriptions", requireAuth, async (req, res): Promise<void> => {
  const userId = req.user!.userId;

  const rows = await db
    .select()
    .from(prescriptionsTable)
    .where(eq(prescriptionsTable.patientId, userId))
    .orderBy(desc(prescriptionsTable.createdAt));

  res.json(
    rows.map((p) => ({
      id: p.id,
      patientId: p.patientId,
      doctorName: p.doctorName,
      medication: p.medication,
      dosage: p.dosage,
      frequency: p.frequency,
      startDate: p.startDate,
      endDate: p.endDate ?? null,
      status: p.status,
      notes: p.notes ?? null,
      createdAt: p.createdAt.toISOString(),
    })),
  );
});

// ─── Lab Reports ─────────────────────────────────────────────────────────────

router.get("/patient/lab-reports", requireAuth, async (req, res): Promise<void> => {
  const userId = req.user!.userId;

  const rows = await db
    .select()
    .from(labReportsTable)
    .where(eq(labReportsTable.patientId, userId))
    .orderBy(desc(labReportsTable.createdAt));

  res.json(
    rows.map((r) => ({
      id: r.id,
      patientId: r.patientId,
      testName: r.testName,
      orderedBy: r.orderedBy,
      reportDate: r.reportDate,
      status: r.status,
      result: r.result ?? null,
      referenceRange: r.referenceRange ?? null,
      notes: r.notes ?? null,
      createdAt: r.createdAt.toISOString(),
    })),
  );
});

// ─── Medical History ──────────────────────────────────────────────────────────

router.get("/patient/medical-history", requireAuth, async (req, res): Promise<void> => {
  const userId = req.user!.userId;

  const rows = await db
    .select()
    .from(medicalHistoryTable)
    .where(eq(medicalHistoryTable.patientId, userId))
    .orderBy(desc(medicalHistoryTable.createdAt));

  res.json(
    rows.map((m) => ({
      id: m.id,
      patientId: m.patientId,
      condition: m.condition,
      diagnosisDate: m.diagnosisDate,
      treatment: m.treatment ?? null,
      doctorName: m.doctorName ?? null,
      status: m.status,
      notes: m.notes ?? null,
      createdAt: m.createdAt.toISOString(),
    })),
  );
});

// ─── Notifications ────────────────────────────────────────────────────────────

router.get("/patient/notifications", requireAuth, async (req, res): Promise<void> => {
  const userId = req.user!.userId;

  const rows = await db
    .select()
    .from(notificationsTable)
    .where(eq(notificationsTable.userId, userId))
    .orderBy(desc(notificationsTable.createdAt));

  res.json(
    rows.map((n) => ({
      id: n.id,
      userId: n.userId,
      title: n.title,
      message: n.message,
      type: n.type,
      isRead: n.isRead,
      createdAt: n.createdAt.toISOString(),
    })),
  );
});

router.patch("/patient/notifications/read-all", requireAuth, async (req, res): Promise<void> => {
  const userId = req.user!.userId;

  const updated = await db
    .update(notificationsTable)
    .set({ isRead: true })
    .where(and(eq(notificationsTable.userId, userId), eq(notificationsTable.isRead, false)))
    .returning();

  res.json({ updated: updated.length });
});

router.patch("/patient/notifications/:id/read", requireAuth, async (req, res): Promise<void> => {
  const userId = req.user!.userId;
  const id = Number(req.params.id);

  if (!id || isNaN(id)) {
    res.status(400).json({ error: "Invalid notification id" });
    return;
  }

  const [notification] = await db
    .select()
    .from(notificationsTable)
    .where(and(eq(notificationsTable.id, id), eq(notificationsTable.userId, userId)));

  if (!notification) {
    res.status(404).json({ error: "Notification not found" });
    return;
  }

  const [updated] = await db
    .update(notificationsTable)
    .set({ isRead: true })
    .where(eq(notificationsTable.id, id))
    .returning();

  res.json({
    id: updated.id,
    userId: updated.userId,
    title: updated.title,
    message: updated.message,
    type: updated.type,
    isRead: updated.isRead,
    createdAt: updated.createdAt.toISOString(),
  });
});

// ─── Emergency SOS ────────────────────────────────────────────────────────────

router.post("/patient/sos", requireAuth, async (req, res): Promise<void> => {
  const userId = req.user!.userId;

  const parsed = TriggerSOSBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [event] = await db
    .insert(sosEventsTable)
    .values({ patientId: userId, ...parsed.data })
    .returning();

  // Create a notification for the SOS
  await db.insert(notificationsTable).values({
    userId,
    title: "🚨 Emergency SOS Triggered",
    message: "Your emergency SOS alert has been sent. Help is on the way.",
    type: "sos",
  });

  req.log.warn({ userId, sosId: event.id }, "Emergency SOS triggered");

  res.status(201).json({
    id: event.id,
    patientId: event.patientId,
    latitude: event.latitude ?? null,
    longitude: event.longitude ?? null,
    message: event.message ?? null,
    status: event.status,
    createdAt: event.createdAt.toISOString(),
  });
});

export default router;
