import { Router, type IRouter } from "express";
import { eq, and, desc, or, ilike, sql } from "drizzle-orm";
import {
  db,
  usersTable,
  doctorProfilesTable,
  appointmentsTable,
  prescriptionsTable,
  labReportsTable,
  medicalHistoryTable,
  notificationsTable,
  patientProfilesTable,
  referralsTable,
} from "@workspace/db";
import { requireAuth } from "../middlewares/requireAuth";

const router: IRouter = Router();

// ─── Helpers ─────────────────────────────────────────────────────────────────

function requireDoctor(req: any, res: any): boolean {
  if (req.user?.role !== "doctor") {
    res.status(403).json({ error: "Doctor access required" });
    return false;
  }
  return true;
}

async function getOrCreateDoctorProfile(userId: number) {
  const [profile] = await db
    .select()
    .from(doctorProfilesTable)
    .where(eq(doctorProfilesTable.userId, userId));
  if (!profile) {
    const [created] = await db
      .insert(doctorProfilesTable)
      .values({ userId })
      .returning();
    return created;
  }
  return profile;
}

async function buildDoctorAppointment(apt: typeof appointmentsTable.$inferSelect) {
  const [patient] = await db
    .select({ name: usersTable.name, email: usersTable.email })
    .from(usersTable)
    .where(eq(usersTable.id, apt.patientId));

  const [patientProfile] = await db
    .select({ phone: patientProfilesTable.phone })
    .from(patientProfilesTable)
    .where(eq(patientProfilesTable.userId, apt.patientId));

  return {
    ...apt,
    patientName: patient?.name ?? "Unknown",
    patientEmail: patient?.email ?? null,
    patientPhone: patientProfile?.phone ?? null,
  };
}

// ─── Profile ─────────────────────────────────────────────────────────────────

router.get("/doctor/profile", requireAuth, async (req, res): Promise<void> => {
  if (!requireDoctor(req, res)) return;
  const userId = req.user!.userId;

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId));
  if (!user) { res.status(404).json({ error: "User not found" }); return; }

  const profile = await getOrCreateDoctorProfile(userId);

  res.json({
    id: profile.id,
    userId,
    name: user.name,
    email: user.email,
    specialization: profile.specialization ?? null,
    qualifications: profile.qualifications ?? null,
    licenseNumber: profile.licenseNumber ?? null,
    hospitalName: profile.hospitalName ?? null,
    experienceYears: profile.experienceYears ?? null,
    phone: profile.phone ?? null,
    bio: profile.bio ?? null,
    consultationFee: profile.consultationFee ?? null,
    available: profile.available,
  });
});

router.put("/doctor/profile", requireAuth, async (req, res): Promise<void> => {
  if (!requireDoctor(req, res)) return;
  const userId = req.user!.userId;

  const {
    specialization, qualifications, licenseNumber, hospitalName,
    experienceYears, phone, bio, consultationFee, available,
  } = req.body;

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId));
  if (!user) { res.status(404).json({ error: "User not found" }); return; }

  const existing = await getOrCreateDoctorProfile(userId);

  const [updated] = await db
    .update(doctorProfilesTable)
    .set({
      specialization: specialization ?? existing.specialization,
      qualifications: qualifications ?? existing.qualifications,
      licenseNumber: licenseNumber ?? existing.licenseNumber,
      hospitalName: hospitalName ?? existing.hospitalName,
      experienceYears: experienceYears ?? existing.experienceYears,
      phone: phone ?? existing.phone,
      bio: bio ?? existing.bio,
      consultationFee: consultationFee ?? existing.consultationFee,
      available: available !== undefined ? available : existing.available,
    })
    .where(eq(doctorProfilesTable.userId, userId))
    .returning();

  res.json({
    id: updated.id,
    userId,
    name: user.name,
    email: user.email,
    specialization: updated.specialization ?? null,
    qualifications: updated.qualifications ?? null,
    licenseNumber: updated.licenseNumber ?? null,
    hospitalName: updated.hospitalName ?? null,
    experienceYears: updated.experienceYears ?? null,
    phone: updated.phone ?? null,
    bio: updated.bio ?? null,
    consultationFee: updated.consultationFee ?? null,
    available: updated.available,
  });
});

// ─── Appointments ─────────────────────────────────────────────────────────────

router.get("/doctor/appointments", requireAuth, async (req, res): Promise<void> => {
  if (!requireDoctor(req, res)) return;
  const userId = req.user!.userId;
  const { status, date } = req.query as { status?: string; date?: string };

  const conditions: any[] = [eq(appointmentsTable.doctorId, userId)];

  if (status) {
    conditions.push(eq(appointmentsTable.status, status as any));
  }

  if (date === "today") {
    const today = new Date().toISOString().split("T")[0];
    conditions.push(eq(appointmentsTable.appointmentDate, today));
  } else if (date) {
    conditions.push(eq(appointmentsTable.appointmentDate, date));
  }

  const appointments = await db
    .select()
    .from(appointmentsTable)
    .where(and(...conditions))
    .orderBy(desc(appointmentsTable.appointmentDate), appointmentsTable.appointmentTime);

  const enriched = await Promise.all(appointments.map(buildDoctorAppointment));
  res.json(enriched);
});

router.put("/doctor/appointments/:id/status", requireAuth, async (req, res): Promise<void> => {
  if (!requireDoctor(req, res)) return;
  const userId = req.user!.userId;
  const id = parseInt(req.params.id as string, 10);
  const { status, notes } = req.body;

  if (!status) { res.status(400).json({ error: "status is required" }); return; }

  const [existing] = await db
    .select()
    .from(appointmentsTable)
    .where(and(eq(appointmentsTable.id, id), eq(appointmentsTable.doctorId, userId)));

  if (!existing) { res.status(404).json({ error: "Appointment not found" }); return; }

  const [updated] = await db
    .update(appointmentsTable)
    .set({ status: status as any, notes: notes ?? existing.notes })
    .where(eq(appointmentsTable.id, id))
    .returning();

  const [doctorUser] = await db.select().from(usersTable).where(eq(usersTable.id, userId));

  // Send notification to patient
  await db.insert(notificationsTable).values({
    userId: updated.patientId,
    title: `Appointment ${status}`,
    message: `Your appointment on ${updated.appointmentDate} at ${updated.appointmentTime} has been ${status} by Dr. ${doctorUser?.name ?? "Doctor"}.`,
    type: "appointment",
  });

  const enriched = await buildDoctorAppointment(updated);
  req.log.info({ appointmentId: id, status }, "Appointment status updated");
  res.json(enriched);
});

// ─── Patients ─────────────────────────────────────────────────────────────────

router.get("/doctor/patients", requireAuth, async (req, res): Promise<void> => {
  if (!requireDoctor(req, res)) return;
  const { search } = req.query as { search?: string };

  const conditions: any[] = [eq(usersTable.role, "patient")];

  if (search) {
    const numSearch = parseInt(search, 10);
    if (!isNaN(numSearch)) {
      conditions.push(eq(usersTable.id, numSearch));
    } else {
      conditions.push(ilike(usersTable.name, `%${search}%`));
    }
  }

  const patients = await db
    .select({
      id: usersTable.id,
      name: usersTable.name,
      email: usersTable.email,
    })
    .from(usersTable)
    .where(and(...conditions))
    .orderBy(usersTable.name)
    .limit(50);

  const enriched = await Promise.all(
    patients.map(async (p) => {
      const [profile] = await db
        .select()
        .from(patientProfilesTable)
        .where(eq(patientProfilesTable.userId, p.id));
      return {
        id: p.id,
        name: p.name,
        email: p.email,
        phone: profile?.phone ?? null,
        bloodType: profile?.bloodType ?? null,
        dateOfBirth: profile?.dateOfBirth ?? null,
      };
    })
  );

  res.json(enriched);
});

router.get("/doctor/patients/:id", requireAuth, async (req, res): Promise<void> => {
  if (!requireDoctor(req, res)) return;
  const patientId = parseInt(req.params.id as string, 10);

  const [patient] = await db
    .select()
    .from(usersTable)
    .where(and(eq(usersTable.id, patientId), eq(usersTable.role, "patient")));

  if (!patient) { res.status(404).json({ error: "Patient not found" }); return; }

  const [profile] = await db
    .select()
    .from(patientProfilesTable)
    .where(eq(patientProfilesTable.userId, patientId));

  const appointments = await db
    .select()
    .from(appointmentsTable)
    .where(eq(appointmentsTable.patientId, patientId))
    .orderBy(desc(appointmentsTable.createdAt));

  const prescriptions = await db
    .select()
    .from(prescriptionsTable)
    .where(eq(prescriptionsTable.patientId, patientId))
    .orderBy(desc(prescriptionsTable.createdAt));

  const labReports = await db
    .select()
    .from(labReportsTable)
    .where(eq(labReportsTable.patientId, patientId))
    .orderBy(desc(labReportsTable.createdAt));

  const medicalHistory = await db
    .select()
    .from(medicalHistoryTable)
    .where(eq(medicalHistoryTable.patientId, patientId))
    .orderBy(desc(medicalHistoryTable.createdAt));

  res.json({
    patient: {
      id: patient.id,
      name: patient.name,
      email: patient.email,
      phone: profile?.phone ?? null,
      bloodType: profile?.bloodType ?? null,
      dateOfBirth: profile?.dateOfBirth ?? null,
    },
    appointments,
    prescriptions,
    labReports,
    medicalHistory,
  });
});

// ─── Prescriptions ────────────────────────────────────────────────────────────

router.post("/doctor/prescriptions", requireAuth, async (req, res): Promise<void> => {
  if (!requireDoctor(req, res)) return;
  const userId = req.user!.userId;
  const { patientId, medication, dosage, frequency, startDate, endDate, notes } = req.body;

  if (!patientId || !medication || !dosage || !frequency || !startDate) {
    res.status(400).json({ error: "patientId, medication, dosage, frequency, startDate are required" });
    return;
  }

  const [patient] = await db
    .select()
    .from(usersTable)
    .where(and(eq(usersTable.id, patientId), eq(usersTable.role, "patient")));

  if (!patient) { res.status(404).json({ error: "Patient not found" }); return; }

  const [doctorUser] = await db.select().from(usersTable).where(eq(usersTable.id, userId));

  const [prescription] = await db
    .insert(prescriptionsTable)
    .values({
      patientId,
      doctorId: userId,
      doctorName: doctorUser?.name ?? "Doctor",
      medication,
      dosage,
      frequency,
      startDate,
      endDate: endDate ?? null,
      notes: notes ?? null,
      status: "active",
    })
    .returning();

  // Notify patient
  await db.insert(notificationsTable).values({
    userId: patientId,
    title: "New Prescription",
    message: `Dr. ${doctorUser?.name} prescribed ${medication} (${dosage}, ${frequency}).`,
    type: "prescription",
  });

  req.log.info({ prescriptionId: prescription.id, patientId }, "Prescription created by doctor");
  res.status(201).json(prescription);
});

// ─── Lab Tests ────────────────────────────────────────────────────────────────

router.post("/doctor/lab-tests", requireAuth, async (req, res): Promise<void> => {
  if (!requireDoctor(req, res)) return;
  const userId = req.user!.userId;
  const { patientId, testName, notes } = req.body;

  if (!patientId || !testName) {
    res.status(400).json({ error: "patientId and testName are required" });
    return;
  }

  const [patient] = await db
    .select()
    .from(usersTable)
    .where(and(eq(usersTable.id, patientId), eq(usersTable.role, "patient")));

  if (!patient) { res.status(404).json({ error: "Patient not found" }); return; }

  const [doctorUser] = await db.select().from(usersTable).where(eq(usersTable.id, userId));

  const today = new Date().toISOString().split("T")[0];

  const [labReport] = await db
    .insert(labReportsTable)
    .values({
      patientId,
      doctorId: userId,
      testName,
      orderedBy: doctorUser?.name ?? "Doctor",
      reportDate: today,
      status: "pending",
      notes: notes ?? null,
    })
    .returning();

  // Notify patient
  await db.insert(notificationsTable).values({
    userId: patientId,
    title: "Lab Test Ordered",
    message: `Dr. ${doctorUser?.name} has ordered a ${testName} test for you.`,
    type: "lab_report",
  });

  req.log.info({ labReportId: labReport.id, patientId, testName }, "Lab test ordered by doctor");
  res.status(201).json(labReport);
});

// ─── Referrals ────────────────────────────────────────────────────────────────

router.get("/doctor/referrals", requireAuth, async (req, res): Promise<void> => {
  if (!requireDoctor(req, res)) return;
  const userId = req.user!.userId;

  const referrals = await db
    .select()
    .from(referralsTable)
    .where(eq(referralsTable.doctorId, userId))
    .orderBy(desc(referralsTable.createdAt));

  const enriched = await Promise.all(
    referrals.map(async (r) => {
      const [patient] = await db
        .select({ name: usersTable.name })
        .from(usersTable)
        .where(eq(usersTable.id, r.patientId));
      return { ...r, patientName: patient?.name ?? "Unknown" };
    })
  );

  res.json(enriched);
});

router.post("/doctor/referrals", requireAuth, async (req, res): Promise<void> => {
  if (!requireDoctor(req, res)) return;
  const userId = req.user!.userId;
  const { patientId, referredToName, referralType, reason, notes } = req.body;

  if (!patientId || !referredToName || !referralType || !reason) {
    res.status(400).json({ error: "patientId, referredToName, referralType, reason are required" });
    return;
  }

  const [patient] = await db
    .select()
    .from(usersTable)
    .where(and(eq(usersTable.id, patientId), eq(usersTable.role, "patient")));

  if (!patient) { res.status(404).json({ error: "Patient not found" }); return; }

  const [doctorUser] = await db.select().from(usersTable).where(eq(usersTable.id, userId));

  const [referral] = await db
    .insert(referralsTable)
    .values({
      doctorId: userId,
      patientId,
      referredToName,
      referralType: referralType as any,
      reason,
      notes: notes ?? null,
      status: "pending",
    })
    .returning();

  // Notify patient
  await db.insert(notificationsTable).values({
    userId: patientId,
    title: "Referral Created",
    message: `Dr. ${doctorUser?.name} has referred you to ${referredToName} (${referralType}).`,
    type: "general",
  });

  req.log.info({ referralId: referral.id, patientId }, "Referral created");
  res.status(201).json({ ...referral, patientName: patient.name });
});

// ─── Notifications ────────────────────────────────────────────────────────────

router.get("/doctor/notifications", requireAuth, async (req, res): Promise<void> => {
  if (!requireDoctor(req, res)) return;
  const userId = req.user!.userId;

  const notifications = await db
    .select()
    .from(notificationsTable)
    .where(eq(notificationsTable.userId, userId))
    .orderBy(desc(notificationsTable.createdAt));

  res.json(notifications);
});

router.patch("/doctor/notifications/read-all", requireAuth, async (req, res): Promise<void> => {
  if (!requireDoctor(req, res)) return;
  const userId = req.user!.userId;

  const result = await db
    .update(notificationsTable)
    .set({ isRead: true })
    .where(and(eq(notificationsTable.userId, userId), eq(notificationsTable.isRead, false)));

  res.json({ updated: result.rowCount ?? 0 });
});

router.patch("/doctor/notifications/:id/read", requireAuth, async (req, res): Promise<void> => {
  if (!requireDoctor(req, res)) return;
  const userId = req.user!.userId;
  const id = parseInt(req.params.id as string, 10);

  const [notif] = await db
    .update(notificationsTable)
    .set({ isRead: true })
    .where(and(eq(notificationsTable.id, id), eq(notificationsTable.userId, userId)))
    .returning();

  if (!notif) { res.status(404).json({ error: "Notification not found" }); return; }
  res.json(notif);
});

export default router;
