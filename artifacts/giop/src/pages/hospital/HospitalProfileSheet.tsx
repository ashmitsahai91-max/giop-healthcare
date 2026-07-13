import React, { useState, useEffect } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import {
  useGetHospitalProfile,
  useUpdateHospitalProfile,
  getGetHospitalProfileQueryKey,
} from "@workspace/api-client-react";

const HOSPITAL_TYPES = ["general", "specialty", "clinic", "teaching", "community"] as const;

export function HospitalProfileSheet({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { toast } = useToast();
  const qc = useQueryClient();

  const { data: profile } = useGetHospitalProfile({
    query: { queryKey: getGetHospitalProfileQueryKey(), enabled: open },
  });

  const [name, setName] = useState("");
  const [type, setType] = useState<string>("general");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [pincode, setPincode] = useState("");
  const [phone, setPhone] = useState("");
  const [emergencyContact, setEmergencyContact] = useState("");
  const [website, setWebsite] = useState("");
  const [description, setDescription] = useState("");
  const [totalBeds, setTotalBeds] = useState("");
  const [icuBeds, setIcuBeds] = useState("");

  useEffect(() => {
    if (profile) {
      setName(profile.name ?? "");
      setType(profile.type ?? "general");
      setAddress(profile.address ?? "");
      setCity(profile.city ?? "");
      setState(profile.state ?? "");
      setPincode(profile.pincode ?? "");
      setPhone(profile.phone ?? "");
      setEmergencyContact(profile.emergencyContact ?? "");
      setWebsite(profile.website ?? "");
      setDescription(profile.description ?? "");
      setTotalBeds(String(profile.totalBeds ?? 0));
      setIcuBeds(String(profile.icuBeds ?? 0));
    }
  }, [profile]);

  const update = useUpdateHospitalProfile({
    mutation: {
      onSuccess: () => {
        toast({ title: "Profile updated" });
        qc.invalidateQueries({ queryKey: getGetHospitalProfileQueryKey() });
        onOpenChange(false);
      },
      onError: () => toast({ title: "Failed to update profile", variant: "destructive" }),
    },
  });

  const handleSave = () => {
    update.mutate({
      data: {
        name: name || undefined,
        type: (type as any) || undefined,
        address: address || undefined,
        city: city || undefined,
        state: state || undefined,
        pincode: pincode || undefined,
        phone: phone || undefined,
        emergencyContact: emergencyContact || undefined,
        website: website || undefined,
        description: description || undefined,
        totalBeds: totalBeds ? parseInt(totalBeds, 10) : undefined,
        icuBeds: icuBeds ? parseInt(icuBeds, 10) : undefined,
      },
    });
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="overflow-y-auto w-full sm:max-w-lg">
        <SheetHeader>
          <SheetTitle>Hospital Profile</SheetTitle>
        </SheetHeader>
        <div className="space-y-4 pt-4 pb-8">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2 space-y-2">
              <Label>Hospital Name</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. AIIMS New Delhi" />
            </div>
            <div className="space-y-2">
              <Label>Type</Label>
              <Select value={type} onValueChange={setType}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {HOSPITAL_TYPES.map((t) => (
                    <SelectItem key={t} value={t} className="capitalize">{t.charAt(0).toUpperCase() + t.slice(1)}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Phone</Label>
              <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="011-XXXX-XXXX" />
            </div>
            <div className="col-span-2 space-y-2">
              <Label>Address</Label>
              <Input value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Street address" />
            </div>
            <div className="space-y-2">
              <Label>City</Label>
              <Input value={city} onChange={(e) => setCity(e.target.value)} placeholder="e.g. New Delhi" />
            </div>
            <div className="space-y-2">
              <Label>State</Label>
              <Input value={state} onChange={(e) => setState(e.target.value)} placeholder="e.g. Delhi" />
            </div>
            <div className="space-y-2">
              <Label>Pincode</Label>
              <Input value={pincode} onChange={(e) => setPincode(e.target.value)} placeholder="110001" />
            </div>
            <div className="space-y-2">
              <Label>Emergency Contact</Label>
              <Input value={emergencyContact} onChange={(e) => setEmergencyContact(e.target.value)} placeholder="Emergency phone" />
            </div>
            <div className="space-y-2">
              <Label>Total Beds</Label>
              <Input type="number" value={totalBeds} onChange={(e) => setTotalBeds(e.target.value)} min="0" />
            </div>
            <div className="space-y-2">
              <Label>ICU Beds</Label>
              <Input type="number" value={icuBeds} onChange={(e) => setIcuBeds(e.target.value)} min="0" />
            </div>
            <div className="col-span-2 space-y-2">
              <Label>Website</Label>
              <Input value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="https://hospital.in" />
            </div>
            <div className="col-span-2 space-y-2">
              <Label>Description</Label>
              <Textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Brief description of the hospital" rows={3} />
            </div>
          </div>
          <div className="flex gap-2 pt-2">
            <Button onClick={handleSave} disabled={update.isPending} className="flex-1 bg-teal-600 hover:bg-teal-700">
              {update.isPending ? "Saving…" : "Save Profile"}
            </Button>
            <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
