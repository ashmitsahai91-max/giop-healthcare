import React, { useEffect, useState } from "react";
import { useGetPatientProfile, useUpdatePatientProfile, getGetPatientProfileQueryKey, getGetPatientProfileQueryOptions } from "@workspace/api-client-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

interface ProfileSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ProfileSheet({ open, onOpenChange }: ProfileSheetProps) {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { data: profile } = useGetPatientProfile({ query: { queryKey: getGetPatientProfileQueryKey(), enabled: open } });
  const updateProfile = useUpdatePatientProfile();

  const [formData, setFormData] = useState({
    phone: "",
    dateOfBirth: "",
    bloodType: "",
    address: "",
    allergies: "",
    emergencyContactName: "",
    emergencyContactPhone: ""
  });

  useEffect(() => {
    if (profile) {
      setFormData({
        phone: profile.phone || "",
        dateOfBirth: profile.dateOfBirth || "",
        bloodType: profile.bloodType || "",
        address: profile.address || "",
        allergies: profile.allergies || "",
        emergencyContactName: profile.emergencyContactName || "",
        emergencyContactPhone: profile.emergencyContactPhone || ""
      });
    }
  }, [profile]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile.mutate({ data: formData }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetPatientProfileQueryKey() });
        toast({ title: "Profile updated successfully" });
        onOpenChange(false);
      },
      onError: () => {
        toast({ title: "Failed to update profile", variant: "destructive" });
      }
    });
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="overflow-y-auto sm:max-w-md">
        <SheetHeader>
          <SheetTitle>Edit Profile</SheetTitle>
          <SheetDescription>
            Update your personal and medical information here.
          </SheetDescription>
        </SheetHeader>

        <form onSubmit={handleSubmit} className="space-y-6 mt-6">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number</Label>
              <Input 
                id="phone" 
                value={formData.phone} 
                onChange={(e) => setFormData({...formData, phone: e.target.value})} 
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="dateOfBirth">Date of Birth</Label>
              <Input 
                id="dateOfBirth" 
                type="date"
                value={formData.dateOfBirth} 
                onChange={(e) => setFormData({...formData, dateOfBirth: e.target.value})} 
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="bloodType">Blood Type</Label>
              <Select 
                value={formData.bloodType} 
                onValueChange={(val) => setFormData({...formData, bloodType: val})}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select blood type" />
                </SelectTrigger>
                <SelectContent>
                  {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((bt) => (
                    <SelectItem key={bt} value={bt}>{bt}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="address">Address</Label>
              <Textarea 
                id="address" 
                value={formData.address} 
                onChange={(e) => setFormData({...formData, address: e.target.value})} 
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="allergies">Allergies</Label>
              <Textarea 
                id="allergies" 
                placeholder="List any known allergies..."
                value={formData.allergies} 
                onChange={(e) => setFormData({...formData, allergies: e.target.value})} 
              />
            </div>

            <div className="pt-4 border-t border-slate-200">
              <h3 className="text-sm font-medium text-slate-900 mb-4">Emergency Contact</h3>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="emergencyContactName">Name</Label>
                  <Input 
                    id="emergencyContactName" 
                    value={formData.emergencyContactName} 
                    onChange={(e) => setFormData({...formData, emergencyContactName: e.target.value})} 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="emergencyContactPhone">Phone</Label>
                  <Input 
                    id="emergencyContactPhone" 
                    value={formData.emergencyContactPhone} 
                    onChange={(e) => setFormData({...formData, emergencyContactPhone: e.target.value})} 
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="pt-6">
            <Button type="submit" className="w-full" disabled={updateProfile.isPending}>
              {updateProfile.isPending ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}
