import React, { useEffect, useState } from "react";
import { useGetDoctorProfile, useUpdateDoctorProfile, getGetDoctorProfileQueryKey } from "@workspace/api-client-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

type Props = { open: boolean; onOpenChange: (v: boolean) => void };

export function DoctorProfileSheet({ open, onOpenChange }: Props) {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { data: profile } = useGetDoctorProfile({ query: { queryKey: getGetDoctorProfileQueryKey(), enabled: open } });
  const updateProfile = useUpdateDoctorProfile();

  const [form, setForm] = useState({
    specialization: "",
    qualifications: "",
    licenseNumber: "",
    hospitalName: "",
    experienceYears: "",
    phone: "",
    bio: "",
    consultationFee: "",
  });

  useEffect(() => {
    if (profile) {
      setForm({
        specialization: profile.specialization ?? "",
        qualifications: profile.qualifications ?? "",
        licenseNumber: profile.licenseNumber ?? "",
        hospitalName: profile.hospitalName ?? "",
        experienceYears: profile.experienceYears?.toString() ?? "",
        phone: profile.phone ?? "",
        bio: profile.bio ?? "",
        consultationFee: profile.consultationFee ?? "",
      });
    }
  }, [profile]);

  const handleSave = () => {
    updateProfile.mutate({
      data: {
        specialization: form.specialization || undefined,
        qualifications: form.qualifications || undefined,
        licenseNumber: form.licenseNumber || undefined,
        hospitalName: form.hospitalName || undefined,
        experienceYears: form.experienceYears ? parseInt(form.experienceYears, 10) : undefined,
        phone: form.phone || undefined,
        bio: form.bio || undefined,
        consultationFee: form.consultationFee || undefined,
      }
    }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetDoctorProfileQueryKey() });
        toast({ title: "Profile updated" });
        onOpenChange(false);
      },
      onError: () => {
        toast({ title: "Failed to update profile", variant: "destructive" });
      }
    });
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Doctor Profile</SheetTitle>
          <SheetDescription>Update your professional information</SheetDescription>
        </SheetHeader>
        <div className="space-y-4 mt-6">
          <div className="space-y-2">
            <Label>Specialization</Label>
            <Input placeholder="e.g. Cardiologist" value={form.specialization}
              onChange={e => setForm({ ...form, specialization: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label>Qualifications</Label>
            <Input placeholder="e.g. MBBS, MD (Cardiology)" value={form.qualifications}
              onChange={e => setForm({ ...form, qualifications: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>License Number</Label>
              <Input placeholder="MCI-XXXXX" value={form.licenseNumber}
                onChange={e => setForm({ ...form, licenseNumber: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Experience (years)</Label>
              <Input type="number" placeholder="10" value={form.experienceYears}
                onChange={e => setForm({ ...form, experienceYears: e.target.value })} />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Hospital / Clinic</Label>
            <Input placeholder="e.g. AIIMS Delhi" value={form.hospitalName}
              onChange={e => setForm({ ...form, hospitalName: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>Phone</Label>
              <Input placeholder="+91 XXXXX XXXXX" value={form.phone}
                onChange={e => setForm({ ...form, phone: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Consultation Fee</Label>
              <Input placeholder="₹500" value={form.consultationFee}
                onChange={e => setForm({ ...form, consultationFee: e.target.value })} />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Bio</Label>
            <Textarea placeholder="Brief professional bio..." value={form.bio}
              onChange={e => setForm({ ...form, bio: e.target.value })} rows={3} />
          </div>
          <Button className="w-full" onClick={handleSave} disabled={updateProfile.isPending}>
            {updateProfile.isPending ? "Saving..." : "Save Profile"}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
