import { Router, type IRouter } from "express";
import { eq, and, desc, ilike, sql, count } from "drizzle-orm";
import {
  db,
  usersTable,
  hospitalProfilesTable,
  departmentsTable,
  hospitalDoctorsTable,
  patientAdmissionsTable,
  hospitalBedsTable,
  emergencyIntakesTable,
  appointmentsTable,
  notificationsTable,
  patientProfilesTable,
  doctorProfilesTable,
} from "@workspace/db";
import { requireAuth } from "../middlewares/requireAuth";

const router: IRouter = Router();

// ─── Helpers ─────────────────────────────────────────────────────────────────

function requireHospital(req: any, res: any): boolean {
  if (req.user?.role !== "hospital") {
    res.status(403).json({ error: "Hospital access required" });
    return false;
  }
  return true;
}

const WARD_TYPES = ["general", "icu", "emergency", "maternity", "pediatric", "surgical"] as const;
const DEFAULT_BEDS = { general: 50, icu: 10, emergency: 20, maternity: 15, pediatric: 10, surgical: 20 };

async function getOrCreateHospitalProfile(userId: number) {
  const [profile] = await db
    .select()
    .from(hospitalProfilesTable)
    .where(eq(hospitalProfilesTable.userId, userId));

  if (!profile) {
    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId));
    const [created] = await db
      .insert(hospitalProfilesTable)
      .values({ userId, name: user?.name ?? "Hospital", totalBeds: 125, icuBeds: 10 })
      .returning();

    // Seed default bed inventory
    await db.insert(hospitalBedsTable).values(
      WARD_TYPES.map((w) => ({
        hospitalId: created.id,
        wardType: w,
        total: DEFAULT_BEDS[w],
        available: Math.floor(DEFAULT_BEDS[w] * 0.6),
      }))
    );
    return created;
  }
  return profile;
}

async function enrichAdmission(admission: typeof patientAdmissionsTable.$inferSelect) {
  const [patient] = await db
    .select({ name: usersTable.name, email: usersTable.email })
    .from(usersTable)
    .where(eq(usersTable.id, admission.patientId));

  const [patientProfile] = await db
    .select({ bloodType: patientProfilesTable.bloodType })
    .from(patientProfilesTable)
    .where(eq(patientProfilesTable.userId, admission.patientId));

  let doctorName: string | null = null;
  if (admission.doctorId) {
    const [doc] = await db
      .select({ name: usersTable.name })
      .from(usersTable)
      .where(eq(usersTable.id, admission.doctorId));
    doctorName = doc?.name ?? null;
  }

  return {
    ...admission,
    patientName: patient?.name ?? "Unknown",
    patientEmail: patient?.email ?? null,
    patientBloodType: patientProfile?.bloodType ?? null,
    doctorName,
  };
}

// ─── Profile ─────────────────────────────────────────────────────────────────

router.get("/hospital/profile", requireAuth, async (req, res): Promise<void> => {
  if (!requireHospital(req, res)) return;
  const userId = req.user!.userId;
  const profile = await getOrCreateHospitalProfile(userId);
  res.json(profile);
});

router.put("/hospital/profile", requireAuth, async (req, res): Promise<void> => {
  if (!requireHospital(req, res)) return;
  const userId = req.user!.userId;

  const {
    name, type, address, city, state, pincode, phone,
    emergencyContact, website, description, totalBeds, icuBeds,
  } = req.body;

  await getOrCreateHospitalProfile(userId);

  const [updated] = await db
    .update(hospitalProfilesTable)
    .set({
      ...(name !== undefined && { name }),
      ...(type !== undefined && { type }),
      ...(address !== undefined && { address }),
      ...(city !== undefined && { city }),
      ...(state !== undefined && { state }),
      ...(pincode !== undefined && { pincode }),
      ...(phone !== undefined && { phone }),
      ...(emergencyContact !== undefined && { emergencyContact }),
      ...(website !== undefined && { website }),
      ...(description !== undefined && { description }),
      ...(totalBeds !== undefined && { totalBeds }),
      ...(icuBeds !== undefined && { icuBeds }),
    })
    .where(eq(hospitalProfilesTable.userId, userId))
    .returning();

  req.log.info({ userId }, "Hospital profile updated");
  res.json(updated);
});

// ─── Departments ──────────────────────────────────────────────────────────────

router.get("/hospital/departments", requireAuth, async (req, res): Promise<void> => {
  if (!requireHospital(req, res)) return;
  const userId = req.user!.userId;
  const profile = await getOrCreateHospitalProfile(userId);

  const departments = await db
    .select()
    .from(departmentsTable)
    .where(eq(departmentsTable.hospitalId, profile.id))
    .orderBy(departmentsTable.name);

  const enriched = await Promise.all(
    departments.map(async (d) => {
      let headDoctorName: string | null = null;
      if (d.headDoctorId) {
        const [doc] = await db.select({ name: usersTable.name }).from(usersTable).where(eq(usersTable.id, d.headDoctorId));
        headDoctorName = doc?.name ?? null;
      }
      return { ...d, headDoctorName };
    })
  );

  res.json(enriched);
});

router.post("/hospital/departments", requireAuth, async (req, res): Promise<void> => {
  if (!requireHospital(req, res)) return;
  const userId = req.user!.userId;
  const profile = await getOrCreateHospitalProfile(userId);
  const { name, description, headDoctorId, active } = req.body;

  if (!name) { res.status(400).json({ error: "name is required" }); return; }

  const [dept] = await db
    .insert(departmentsTable)
    .values({ hospitalId: profile.id, name, description: description ?? null, headDoctorId: headDoctorId ?? null, active: active ?? true })
    .returning();

  let headDoctorName: string | null = null;
  if (dept.headDoctorId) {
    const [doc] = await db.select({ name: usersTable.name }).from(usersTable).where(eq(usersTable.id, dept.headDoctorId));
    headDoctorName = doc?.name ?? null;
  }

  req.log.info({ deptId: dept.id }, "Department created");
  res.status(201).json({ ...dept, headDoctorName });
});

router.put("/hospital/departments/:id", requireAuth, async (req, res): Promise<void> => {
  if (!requireHospital(req, res)) return;
  const userId = req.user!.userId;
  const profile = await getOrCreateHospitalProfile(userId);
  const id = parseInt(req.params.id as string, 10);
  const { name, description, headDoctorId, active } = req.body;

  const [existing] = await db
    .select()
    .from(departmentsTable)
    .where(and(eq(departmentsTable.id, id), eq(departmentsTable.hospitalId, profile.id)));

  if (!existing) { res.status(404).json({ error: "Department not found" }); return; }

  const [updated] = await db
    .update(departmentsTable)
    .set({
      ...(name !== undefined && { name }),
      ...(description !== undefined && { description }),
      ...(headDoctorId !== undefined && { headDoctorId }),
      ...(active !== undefined && { active }),
    })
    .where(eq(departmentsTable.id, id))
    .returning();

  let headDoctorName: string | null = null;
  if (updated.headDoctorId) {
    const [doc] = await db.select({ name: usersTable.name }).from(usersTable).where(eq(usersTable.id, updated.headDoctorId));
    headDoctorName = doc?.name ?? null;
  }

  res.json({ ...updated, headDoctorName });
});

router.delete("/hospital/departments/:id", requireAuth, async (req, res): Promise<void> => {
  if (!requireHospital(req, res)) return;
  const userId = req.user!.userId;
  const profile = await getOrCreateHospitalProfile(userId);
  const id = parseInt(req.params.id as string, 10);

  const [existing] = await db
    .select()
    .from(departmentsTable)
    .where(and(eq(departmentsTable.id, id), eq(departmentsTable.hospitalId, profile.id)));

  if (!existing) { res.status(404).json({ error: "Department not found" }); return; }

  const [updated] = await db
    .update(departmentsTable)
    .set({ active: false })
    .where(eq(departmentsTable.id, id))
    .returning();

  res.json({ ...updated, headDoctorName: null });
});

// ─── Doctors ──────────────────────────────────────────────────────────────────

router.get("/hospital/doctors", requireAuth, async (req, res): Promise<void> => {
  if (!requireHospital(req, res)) return;
  const userId = req.user!.userId;
  const profile = await getOrCreateHospitalProfile(userId);

  const hospitalDocs = await db
    .select()
    .from(hospitalDoctorsTable)
    .where(and(eq(hospitalDoctorsTable.hospitalId, profile.id), eq(hospitalDoctorsTable.active, true)))
    .orderBy(hospitalDoctorsTable.createdAt);

  const enriched = await Promise.all(
    hospitalDocs.map(async (hd) => {
      const [doc] = await db.select({ name: usersTable.name, email: usersTable.email }).from(usersTable).where(eq(usersTable.id, hd.doctorId));
      const [docProfile] = await db.select({ specialization: doctorProfilesTable.specialization }).from(doctorProfilesTable).where(eq(doctorProfilesTable.userId, hd.doctorId));
      return {
        ...hd,
        doctorName: doc?.name ?? "Unknown",
        doctorEmail: doc?.email ?? null,
        specialization: docProfile?.specialization ?? null,
      };
    })
  );

  res.json(enriched);
});

router.post("/hospital/doctors", requireAuth, async (req, res): Promise<void> => {
  if (!requireHospital(req, res)) return;
  const userId = req.user!.userId;
  const profile = await getOrCreateHospitalProfile(userId);
  const { doctorId, department, designation } = req.body;

  if (!doctorId) { res.status(400).json({ error: "doctorId is required" }); return; }

  const [doctor] = await db
    .select()
    .from(usersTable)
    .where(and(eq(usersTable.id, doctorId), eq(usersTable.role, "doctor")));

  if (!doctor) { res.status(404).json({ error: "Doctor not found" }); return; }

  const [existing] = await db
    .select()
    .from(hospitalDoctorsTable)
    .where(and(eq(hospitalDoctorsTable.hospitalId, profile.id), eq(hospitalDoctorsTable.doctorId, doctorId)));

  let hd;
  if (existing) {
    const [reactivated] = await db
      .update(hospitalDoctorsTable)
      .set({ active: true, department: department ?? existing.department, designation: designation ?? existing.designation })
      .where(eq(hospitalDoctorsTable.id, existing.id))
      .returning();
    hd = reactivated;
  } else {
    const [created] = await db
      .insert(hospitalDoctorsTable)
      .values({ hospitalId: profile.id, doctorId, department: department ?? null, designation: designation ?? null })
      .returning();
    hd = created;
  }

  const [docProfile] = await db.select({ specialization: doctorProfilesTable.specialization }).from(doctorProfilesTable).where(eq(doctorProfilesTable.userId, doctorId));

  // Notify doctor
  await db.insert(notificationsTable).values({
    userId: doctorId,
    title: "Hospital Assignment",
    message: `You have been assigned to ${profile.name}.`,
    type: "general",
  });

  req.log.info({ hospitalId: profile.id, doctorId }, "Doctor assigned to hospital");
  res.status(201).json({
    ...hd,
    doctorName: doctor.name,
    doctorEmail: doctor.email,
    specialization: docProfile?.specialization ?? null,
  });
});

router.delete("/hospital/doctors/:id", requireAuth, async (req, res): Promise<void> => {
  if (!requireHospital(req, res)) return;
  const userId = req.user!.userId;
  const profile = await getOrCreateHospitalProfile(userId);
  const id = parseInt(req.params.id as string, 10);

  const [existing] = await db
    .select()
    .from(hospitalDoctorsTable)
    .where(and(eq(hospitalDoctorsTable.id, id), eq(hospitalDoctorsTable.hospitalId, profile.id)));

  if (!existing) { res.status(404).json({ error: "Hospital doctor record not found" }); return; }

  const [updated] = await db
    .update(hospitalDoctorsTable)
    .set({ active: false })
    .where(eq(hospitalDoctorsTable.id, id))
    .returning();

  const [doc] = await db.select({ name: usersTable.name, email: usersTable.email }).from(usersTable).where(eq(usersTable.id, existing.doctorId));
  res.json({ ...updated, doctorName: doc?.name ?? "Unknown", doctorEmail: doc?.email ?? null, specialization: null });
});

// ─── Admissions ───────────────────────────────────────────────────────────────

router.get("/hospital/admissions", requireAuth, async (req, res): Promise<void> => {
  if (!requireHospital(req, res)) return;
  const userId = req.user!.userId;
  const profile = await getOrCreateHospitalProfile(userId);
  const { status } = req.query as { status?: string };

  const conditions: any[] = [eq(patientAdmissionsTable.hospitalId, profile.id)];
  if (status) conditions.push(eq(patientAdmissionsTable.status, status as any));

  const admissions = await db
    .select()
    .from(patientAdmissionsTable)
    .where(and(...conditions))
    .orderBy(desc(patientAdmissionsTable.createdAt));

  const enriched = await Promise.all(admissions.map(enrichAdmission));
  res.json(enriched);
});

router.post("/hospital/admissions", requireAuth, async (req, res): Promise<void> => {
  if (!requireHospital(req, res)) return;
  const userId = req.user!.userId;
  const profile = await getOrCreateHospitalProfile(userId);
  const { patientId, doctorId, ward, bedNumber, admissionReason, admissionDate, notes } = req.body;

  if (!patientId || !ward || !admissionReason || !admissionDate) {
    res.status(400).json({ error: "patientId, ward, admissionReason, admissionDate are required" });
    return;
  }

  const [patient] = await db
    .select()
    .from(usersTable)
    .where(and(eq(usersTable.id, patientId), eq(usersTable.role, "patient")));

  if (!patient) { res.status(404).json({ error: "Patient not found" }); return; }

  const [admission] = await db
    .insert(patientAdmissionsTable)
    .values({
      hospitalId: profile.id,
      patientId,
      doctorId: doctorId ?? null,
      ward,
      bedNumber: bedNumber ?? null,
      admissionReason,
      admissionDate,
      notes: notes ?? null,
      status: "admitted",
    })
    .returning();

  // Notify patient
  await db.insert(notificationsTable).values({
    userId: patientId,
    title: "Hospital Admission",
    message: `You have been admitted to ${profile.name} (Ward: ${ward}${bedNumber ? `, Bed: ${bedNumber}` : ""}).`,
    type: "general",
  });

  // Notify assigned doctor
  if (doctorId) {
    await db.insert(notificationsTable).values({
      userId: doctorId,
      title: "New Patient Admitted",
      message: `Patient ${patient.name} has been admitted to ${profile.name} under your care (Ward: ${ward}).`,
      type: "general",
    });
  }

  // Notify hospital
  await db.insert(notificationsTable).values({
    userId,
    title: "Patient Admitted",
    message: `${patient.name} admitted to ${ward} ward${bedNumber ? ` (Bed ${bedNumber})` : ""}.`,
    type: "general",
  });

  req.log.info({ admissionId: admission.id, patientId }, "Patient admitted");
  const enriched = await enrichAdmission(admission);
  res.status(201).json(enriched);
});

router.put("/hospital/admissions/:id", requireAuth, async (req, res): Promise<void> => {
  if (!requireHospital(req, res)) return;
  const userId = req.user!.userId;
  const profile = await getOrCreateHospitalProfile(userId);
  const id = parseInt(req.params.id as string, 10);
  const { doctorId, ward, bedNumber, status, dischargeDate, notes } = req.body;

  const [existing] = await db
    .select()
    .from(patientAdmissionsTable)
    .where(and(eq(patientAdmissionsTable.id, id), eq(patientAdmissionsTable.hospitalId, profile.id)));

  if (!existing) { res.status(404).json({ error: "Admission not found" }); return; }

  const [updated] = await db
    .update(patientAdmissionsTable)
    .set({
      ...(doctorId !== undefined && { doctorId }),
      ...(ward !== undefined && { ward }),
      ...(bedNumber !== undefined && { bedNumber }),
      ...(status !== undefined && { status }),
      ...(dischargeDate !== undefined && { dischargeDate }),
      ...(notes !== undefined && { notes }),
    })
    .where(eq(patientAdmissionsTable.id, id))
    .returning();

  // If discharging, notify patient
  if (status === "discharged") {
    await db.insert(notificationsTable).values({
      userId: existing.patientId,
      title: "Discharge Notice",
      message: `You have been discharged from ${profile.name}. Please follow up with your doctor as advised.`,
      type: "general",
    });
  }

  // If doctor assigned/changed, notify new doctor
  if (doctorId && doctorId !== existing.doctorId) {
    const [patient] = await db.select({ name: usersTable.name }).from(usersTable).where(eq(usersTable.id, existing.patientId));
    await db.insert(notificationsTable).values({
      userId: doctorId,
      title: "Patient Assigned",
      message: `Patient ${patient?.name ?? "Unknown"} has been assigned to you at ${profile.name}.`,
      type: "general",
    });
  }

  req.log.info({ admissionId: id, status }, "Admission updated");
  const enriched = await enrichAdmission(updated);
  res.json(enriched);
});

// ─── Beds ─────────────────────────────────────────────────────────────────────

router.get("/hospital/beds", requireAuth, async (req, res): Promise<void> => {
  if (!requireHospital(req, res)) return;
  const userId = req.user!.userId;
  const profile = await getOrCreateHospitalProfile(userId);

  let beds = await db
    .select()
    .from(hospitalBedsTable)
    .where(eq(hospitalBedsTable.hospitalId, profile.id))
    .orderBy(hospitalBedsTable.wardType);

  // Ensure all ward types exist
  const existingTypes = new Set(beds.map((b) => b.wardType));
  const missingTypes = WARD_TYPES.filter((w) => !existingTypes.has(w));
  if (missingTypes.length > 0) {
    await db.insert(hospitalBedsTable).values(
      missingTypes.map((w) => ({
        hospitalId: profile.id,
        wardType: w,
        total: DEFAULT_BEDS[w],
        available: Math.floor(DEFAULT_BEDS[w] * 0.6),
      }))
    );
    beds = await db
      .select()
      .from(hospitalBedsTable)
      .where(eq(hospitalBedsTable.hospitalId, profile.id))
      .orderBy(hospitalBedsTable.wardType);
  }

  res.json(beds);
});

router.put("/hospital/beds/:wardType", requireAuth, async (req, res): Promise<void> => {
  if (!requireHospital(req, res)) return;
  const userId = req.user!.userId;
  const profile = await getOrCreateHospitalProfile(userId);
  const { wardType } = req.params;
  const { total, available } = req.body;

  if (total === undefined || available === undefined) {
    res.status(400).json({ error: "total and available are required" });
    return;
  }

  if (available > total) {
    res.status(400).json({ error: "available cannot exceed total" });
    return;
  }

  const [existing] = await db
    .select()
    .from(hospitalBedsTable)
    .where(and(eq(hospitalBedsTable.hospitalId, profile.id), eq(hospitalBedsTable.wardType, wardType as any)));

  let bed;
  if (existing) {
    const [updated] = await db
      .update(hospitalBedsTable)
      .set({ total, available })
      .where(eq(hospitalBedsTable.id, existing.id))
      .returning();
    bed = updated;
  } else {
    const [created] = await db
      .insert(hospitalBedsTable)
      .values({ hospitalId: profile.id, wardType: wardType as any, total, available })
      .returning();
    bed = created;
  }

  res.json(bed);
});

// ─── Emergency ────────────────────────────────────────────────────────────────

router.get("/hospital/emergency", requireAuth, async (req, res): Promise<void> => {
  if (!requireHospital(req, res)) return;
  const userId = req.user!.userId;
  const profile = await getOrCreateHospitalProfile(userId);
  const { status } = req.query as { status?: string };

  const conditions: any[] = [eq(emergencyIntakesTable.hospitalId, profile.id)];
  if (status) conditions.push(eq(emergencyIntakesTable.status, status as any));

  const intakes = await db
    .select()
    .from(emergencyIntakesTable)
    .where(and(...conditions))
    .orderBy(desc(emergencyIntakesTable.createdAt));

  res.json(intakes);
});

router.post("/hospital/emergency", requireAuth, async (req, res): Promise<void> => {
  if (!requireHospital(req, res)) return;
  const userId = req.user!.userId;
  const profile = await getOrCreateHospitalProfile(userId);
  const { patientId, patientName, patientAge, patientPhone, emergencyType, severity, triageNotes } = req.body;

  if (!patientName || !emergencyType || !severity) {
    res.status(400).json({ error: "patientName, emergencyType, severity are required" });
    return;
  }

  const [intake] = await db
    .insert(emergencyIntakesTable)
    .values({
      hospitalId: profile.id,
      patientId: patientId ?? null,
      patientName,
      patientAge: patientAge ?? null,
      patientPhone: patientPhone ?? null,
      emergencyType,
      severity: severity as any,
      triageNotes: triageNotes ?? null,
      status: "waiting",
    })
    .returning();

  // Notify hospital user
  await db.insert(notificationsTable).values({
    userId,
    title: `🚨 Emergency Intake — ${severity.toUpperCase()}`,
    message: `Patient "${patientName}" admitted to emergency (${emergencyType}). Severity: ${severity}.`,
    type: "sos",
  });

  // Notify registered patient if linked
  if (patientId) {
    await db.insert(notificationsTable).values({
      userId: patientId,
      title: "Emergency Registration",
      message: `You have been registered as an emergency patient at ${profile.name}.`,
      type: "general",
    });
  }

  req.log.info({ intakeId: intake.id, severity }, "Emergency intake registered");
  res.status(201).json(intake);
});

router.put("/hospital/emergency/:id", requireAuth, async (req, res): Promise<void> => {
  if (!requireHospital(req, res)) return;
  const userId = req.user!.userId;
  const profile = await getOrCreateHospitalProfile(userId);
  const id = parseInt(req.params.id as string, 10);
  const { status, triageNotes } = req.body;

  if (!status) { res.status(400).json({ error: "status is required" }); return; }

  const [existing] = await db
    .select()
    .from(emergencyIntakesTable)
    .where(and(eq(emergencyIntakesTable.id, id), eq(emergencyIntakesTable.hospitalId, profile.id)));

  if (!existing) { res.status(404).json({ error: "Emergency intake not found" }); return; }

  const [updated] = await db
    .update(emergencyIntakesTable)
    .set({
      status: status as any,
      ...(triageNotes !== undefined && { triageNotes }),
    })
    .where(eq(emergencyIntakesTable.id, id))
    .returning();

  res.json(updated);
});

// ─── Appointments ─────────────────────────────────────────────────────────────

router.get("/hospital/appointments", requireAuth, async (req, res): Promise<void> => {
  if (!requireHospital(req, res)) return;
  const userId = req.user!.userId;
  const profile = await getOrCreateHospitalProfile(userId);
  const { status, date } = req.query as { status?: string; date?: string };

  // Get all doctors at this hospital
  const hospitalDocIds = await db
    .select({ doctorId: hospitalDoctorsTable.doctorId })
    .from(hospitalDoctorsTable)
    .where(and(eq(hospitalDoctorsTable.hospitalId, profile.id), eq(hospitalDoctorsTable.active, true)));

  if (hospitalDocIds.length === 0) {
    res.json([]);
    return;
  }

  const docIds = hospitalDocIds.map((h) => h.doctorId);

  const apts = await db
    .select()
    .from(appointmentsTable)
    .where(
      and(
        sql`${appointmentsTable.doctorId} = ANY(${sql.raw(`ARRAY[${docIds.join(",")}]::int[]`)})`,
        ...(status ? [eq(appointmentsTable.status, status as any)] : []),
        ...(date === "today" ? [eq(appointmentsTable.appointmentDate, new Date().toISOString().split("T")[0])] : []),
        ...(date && date !== "today" ? [eq(appointmentsTable.appointmentDate, date)] : []),
      )
    )
    .orderBy(desc(appointmentsTable.appointmentDate), appointmentsTable.appointmentTime);

  const enriched = await Promise.all(
    apts.map(async (apt) => {
      const [patient] = await db.select({ name: usersTable.name }).from(usersTable).where(eq(usersTable.id, apt.patientId));
      return { ...apt, patientName: patient?.name ?? "Unknown" };
    })
  );

  res.json(enriched);
});

// ─── Analytics ────────────────────────────────────────────────────────────────

router.get("/hospital/analytics", requireAuth, async (req, res): Promise<void> => {
  if (!requireHospital(req, res)) return;
  const userId = req.user!.userId;
  const profile = await getOrCreateHospitalProfile(userId);

  const today = new Date().toISOString().split("T")[0];

  const [currentAdmissionsRow] = await db
    .select({ count: count() })
    .from(patientAdmissionsTable)
    .where(and(eq(patientAdmissionsTable.hospitalId, profile.id), eq(patientAdmissionsTable.status, "admitted")));

  const [totalAdmissionsRow] = await db
    .select({ count: count() })
    .from(patientAdmissionsTable)
    .where(eq(patientAdmissionsTable.hospitalId, profile.id));

  const [totalDoctorsRow] = await db
    .select({ count: count() })
    .from(hospitalDoctorsTable)
    .where(and(eq(hospitalDoctorsTable.hospitalId, profile.id), eq(hospitalDoctorsTable.active, true)));

  const [totalDepartmentsRow] = await db
    .select({ count: count() })
    .from(departmentsTable)
    .where(and(eq(departmentsTable.hospitalId, profile.id), eq(departmentsTable.active, true)));

  const hospitalDocIds = await db
    .select({ doctorId: hospitalDoctorsTable.doctorId })
    .from(hospitalDoctorsTable)
    .where(and(eq(hospitalDoctorsTable.hospitalId, profile.id), eq(hospitalDoctorsTable.active, true)));

  const docIds = hospitalDocIds.map((h) => h.doctorId);

  let appointmentsToday = 0;
  if (docIds.length > 0) {
    const [aptRow] = await db
      .select({ count: count() })
      .from(appointmentsTable)
      .where(
        and(
          sql`${appointmentsTable.doctorId} = ANY(${sql.raw(`ARRAY[${docIds.join(",")}]::int[]`)})`,
          eq(appointmentsTable.appointmentDate, today)
        )
      );
    appointmentsToday = Number(aptRow?.count ?? 0);
  }

  const [emergTodayRow] = await db
    .select({ count: count() })
    .from(emergencyIntakesTable)
    .where(
      and(
        eq(emergencyIntakesTable.hospitalId, profile.id),
        sql`DATE(${emergencyIntakesTable.createdAt}) = ${today}::date`
      )
    );

  const beds = await db
    .select()
    .from(hospitalBedsTable)
    .where(eq(hospitalBedsTable.hospitalId, profile.id));

  const totalBeds = beds.reduce((s, b) => s + b.total, 0) || profile.totalBeds;
  const availableBeds = beds.reduce((s, b) => s + b.available, 0);
  const icuBed = beds.find((b) => b.wardType === "icu");
  const totalIcuBeds = icuBed?.total ?? profile.icuBeds;
  const availableIcuBeds = icuBed?.available ?? 0;

  res.json({
    totalBeds,
    availableBeds,
    totalIcuBeds,
    availableIcuBeds,
    currentAdmissions: Number(currentAdmissionsRow?.count ?? 0),
    totalDoctors: Number(totalDoctorsRow?.count ?? 0),
    totalDepartments: Number(totalDepartmentsRow?.count ?? 0),
    appointmentsToday,
    emergenciesToday: Number(emergTodayRow?.count ?? 0),
    totalAdmissionsAllTime: Number(totalAdmissionsRow?.count ?? 0),
  });
});

// ─── Notifications ────────────────────────────────────────────────────────────

router.get("/hospital/notifications", requireAuth, async (req, res): Promise<void> => {
  if (!requireHospital(req, res)) return;
  const userId = req.user!.userId;

  const notifications = await db
    .select()
    .from(notificationsTable)
    .where(eq(notificationsTable.userId, userId))
    .orderBy(desc(notificationsTable.createdAt));

  res.json(notifications);
});

router.patch("/hospital/notifications/read-all", requireAuth, async (req, res): Promise<void> => {
  if (!requireHospital(req, res)) return;
  const userId = req.user!.userId;

  const result = await db
    .update(notificationsTable)
    .set({ isRead: true })
    .where(and(eq(notificationsTable.userId, userId), eq(notificationsTable.isRead, false)));

  res.json({ updated: result.rowCount ?? 0 });
});

router.patch("/hospital/notifications/:id/read", requireAuth, async (req, res): Promise<void> => {
  if (!requireHospital(req, res)) return;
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
