'use client';

import { useState } from 'react';
import { Employee } from '@prisma/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type Props = {
  outletId: string;
  employee: Employee | null;
  onSaved: () => void;
};

export function EmployeeForm({ outletId, employee, onSaved }: Props) {
  const [form, setForm] = useState({
    employeeCode: employee?.employeeCode ?? '',
    name: employee?.name ?? '',
    department: employee?.department ?? '',
    designation: employee?.designation ?? '',
    monthlySalary: employee?.monthlySalary.toString() ?? '',
    salaryPerDay: employee?.salaryPerDay.toString() ?? '',
    shift1Start: employee?.shift1Start ?? '',
    shift1End: employee?.shift1End ?? '',
    shift2Start: employee?.shift2Start ?? '',
    shift2End: employee?.shift2End ?? '',
  });
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    const payload = { ...form, outletId };

    const res = await fetch(
      employee ? `/api/employees/${employee.id}` : `/api/employees`,
      {
        method: employee ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      },
    );

    setLoading(false);
    if (!res.ok) {
      console.error(await res.json());
      return;
    }
    onSaved();
  }

  return (
    <form className="space-y-3" onSubmit={handleSubmit}>
      <div className="grid gap-3 md:grid-cols-2">
        <Field label="Employee ID" name="employeeCode">
          <Input
            value={form.employeeCode}
            onChange={(e) => setForm((f) => ({ ...f, employeeCode: e.target.value }))}
          />
        </Field>
        <Field label="Name" name="name">
          <Input
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          />
        </Field>
        <Field label="Department" name="department">
          <Input
            value={form.department}
            onChange={(e) => setForm((f) => ({ ...f, department: e.target.value }))}
          />
        </Field>
        <Field label="Designation" name="designation">
          <Input
            value={form.designation}
            onChange={(e) => setForm((f) => ({ ...f, designation: e.target.value }))}
          />
        </Field>
        <Field label="Monthly Salary" name="monthlySalary">
          <Input
            type="number"
            value={form.monthlySalary}
            onChange={(e) => setForm((f) => ({ ...f, monthlySalary: e.target.value }))}
          />
        </Field>
        <Field label="Salary Per Day" name="salaryPerDay">
          <Input
            type="number"
            value={form.salaryPerDay}
            onChange={(e) => setForm((f) => ({ ...f, salaryPerDay: e.target.value }))}
          />
        </Field>
      </div>
      <div className="grid gap-3 md:grid-cols-4">
        <Field label="Shift 1 Start (HH:mm)" name="shift1Start">
          <Input
            placeholder="09:00"
            value={form.shift1Start}
            onChange={(e) => setForm((f) => ({ ...f, shift1Start: e.target.value }))}
          />
        </Field>
        <Field label="Shift 1 End" name="shift1End">
          <Input
            placeholder="18:00"
            value={form.shift1End}
            onChange={(e) => setForm((f) => ({ ...f, shift1End: e.target.value }))}
          />
        </Field>
        <Field label="Shift 2 Start" name="shift2Start">
          <Input
            placeholder="14:00"
            value={form.shift2Start}
            onChange={(e) => setForm((f) => ({ ...f, shift2Start: e.target.value }))}
          />
        </Field>
        <Field label="Shift 2 End" name="shift2End">
          <Input
            placeholder="23:00"
            value={form.shift2End}
            onChange={(e) => setForm((f) => ({ ...f, shift2End: e.target.value }))}
          />
        </Field>
      </div>
      <Button type="submit" disabled={loading}>
        {loading ? 'Saving...' : 'Save'}
      </Button>
    </form>
  );
}

function Field({ label, name, children }: { label: string; name: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1">
      <Label htmlFor={name}>{label}</Label>
      {children}
    </div>
  );
}