'use client';

import { useState } from 'react';
import { Employee } from '@prisma/client';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { EmployeeForm } from '@/components/employees/employee-form';

type Props = {
  initialEmployees: Employee[];
  outletId: string;
};

export function EmployeesClient({ initialEmployees, outletId }: Props) {
  const [employees, setEmployees] = useState<Employee[]>(initialEmployees);
  const [editing, setEditing] = useState<Employee | null>(null);
  const [open, setOpen] = useState(false);

  async function refresh() {
    const res = await fetch(`/api/employees?outletId=${outletId}`);
    const json = await res.json();
    setEmployees(json.employees);
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold tracking-tight">Employees</h1>
        <Button onClick={() => { setEditing(null); setOpen(true); }}>Add Employee</Button>
      </div>

      <div className="overflow-x-auto rounded-md border">
        <table className="min-w-full text-sm">
          <thead className="bg-muted">
            <tr>
              <th className="px-3 py-2 text-left font-medium">Employee ID</th>
              <th className="px-3 py-2 text-left font-medium">Name</th>
              <th className="px-3 py-2 text-left font-medium">Department</th>
              <th className="px-3 py-2 text-left font-medium">Designation</th>
              <th className="px-3 py-2 text-right font-medium">Salary/Day</th>
              <th className="px-3 py-2" />
            </tr>
          </thead>
          <tbody>
            {employees.map((e) => (
              <tr key={e.id} className="border-t">
                <td className="px-3 py-2">{e.employeeCode}</td>
                <td className="px-3 py-2">{e.name}</td>
                <td className="px-3 py-2">{e.department}</td>
                <td className="px-3 py-2">{e.designation}</td>
                <td className="px-3 py-2 text-right">{e.salaryPerDay.toString()}</td>
                <td className="px-3 py-2 text-right">
                  <Button
                    variant="outline"
                    size="xs"
                    onClick={() => { setEditing(e); setOpen(true); }}
                  >
                    Edit
                  </Button>
                </td>
              </tr>
            ))}
            {!employees.length && (
              <tr>
                <td colSpan={6} className="px-3 py-6 text-center text-sm text-muted-foreground">
                  No employees yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit Employee' : 'Add Employee'}</DialogTitle>
          </DialogHeader>
          <EmployeeForm
            outletId={outletId}
            employee={editing}
            onSaved={async () => {
              await refresh();
              setOpen(false);
            }}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}