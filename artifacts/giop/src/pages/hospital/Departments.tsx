import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Plus, Building2, Edit2, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import {
  useListDepartments,
  useCreateDepartment,
  useUpdateDepartment,
  useDeleteDepartment,
  getListDepartmentsQueryKey,
} from "@workspace/api-client-react";
import type { Department } from "@workspace/api-client-react";

function DeptForm({
  initial,
  onSave,
  onClose,
  loading,
}: {
  initial?: Partial<Department>;
  onSave: (data: { name: string; description: string; active: boolean }) => void;
  onClose: () => void;
  loading: boolean;
}) {
  const [name, setName] = useState(initial?.name ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [active, setActive] = useState(initial?.active ?? true);

  return (
    <div className="space-y-4 pt-4">
      <div className="space-y-2">
        <Label>Department Name *</Label>
        <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Cardiology" />
      </div>
      <div className="space-y-2">
        <Label>Description</Label>
        <Textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Brief description" rows={3} />
      </div>
      <div className="flex items-center gap-2">
        <Switch checked={active} onCheckedChange={setActive} />
        <Label>Active</Label>
      </div>
      <div className="flex gap-2 pt-2">
        <Button onClick={() => onSave({ name, description, active })} disabled={loading || !name.trim()} className="flex-1">
          {loading ? "Saving…" : "Save Department"}
        </Button>
        <Button variant="outline" onClick={onClose}>Cancel</Button>
      </div>
    </div>
  );
}

export function Departments() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editing, setEditing] = useState<Department | null>(null);

  const { data: departments, isLoading } = useListDepartments({
    query: { queryKey: getListDepartmentsQueryKey() },
  });

  const invalidate = () => qc.invalidateQueries({ queryKey: getListDepartmentsQueryKey() });

  const create = useCreateDepartment({
    mutation: {
      onSuccess: () => { toast({ title: "Department created" }); invalidate(); setSheetOpen(false); },
      onError: () => toast({ title: "Failed to create department", variant: "destructive" }),
    },
  });

  const update = useUpdateDepartment({
    mutation: {
      onSuccess: () => { toast({ title: "Department updated" }); invalidate(); setSheetOpen(false); setEditing(null); },
      onError: () => toast({ title: "Failed to update department", variant: "destructive" }),
    },
  });

  const remove = useDeleteDepartment({
    mutation: {
      onSuccess: () => { toast({ title: "Department deactivated" }); invalidate(); },
      onError: () => toast({ title: "Failed", variant: "destructive" }),
    },
  });

  const handleSave = (data: { name: string; description: string; active: boolean }) => {
    if (editing) {
      update.mutate({ id: editing.id, data });
    } else {
      create.mutate({ data });
    }
  };

  const openEdit = (dept: Department) => { setEditing(dept); setSheetOpen(true); };
  const openNew = () => { setEditing(null); setSheetOpen(true); };

  if (isLoading) return <div className="flex items-center justify-center h-64 text-slate-500">Loading…</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Departments</h2>
          <p className="text-slate-500 text-sm mt-1">{departments?.length ?? 0} departments</p>
        </div>
        <Button onClick={openNew} className="bg-teal-600 hover:bg-teal-700">
          <Plus className="h-4 w-4 mr-2" /> Add Department
        </Button>
      </div>

      {!departments || departments.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 text-slate-400">
            <Building2 className="h-10 w-10 mb-3 opacity-50" />
            <p className="font-medium">No departments yet</p>
            <p className="text-sm">Add your first department to get started</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {departments.map((dept) => (
            <Card key={dept.id} className={!dept.active ? "opacity-60" : ""}>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1">
                    <CardTitle className="text-base">{dept.name}</CardTitle>
                    {dept.headDoctorName && (
                      <p className="text-xs text-slate-500 mt-1">Head: {dept.headDoctorName}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    <Badge variant={dept.active ? "default" : "secondary"} className="text-xs">
                      {dept.active ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {dept.description && <p className="text-sm text-slate-600 mb-3">{dept.description}</p>}
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => openEdit(dept)} className="flex-1">
                    <Edit2 className="h-3.5 w-3.5 mr-1" /> Edit
                  </Button>
                  {dept.active && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => remove.mutate({ id: dept.id })}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>{editing ? "Edit Department" : "New Department"}</SheetTitle>
          </SheetHeader>
          <DeptForm
            initial={editing ?? undefined}
            onSave={handleSave}
            onClose={() => { setSheetOpen(false); setEditing(null); }}
            loading={create.isPending || update.isPending}
          />
        </SheetContent>
      </Sheet>
    </div>
  );
}
