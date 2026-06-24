// components/layout/outlet-selector.tsx
'use client';

import { useEffect } from 'react';
import { useOutletStore } from '@/lib/outlet-store';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

type OutletSelectorProps = {
  initialOutlets: { id: string; name: string }[];
  initialSelectedId: string | null;
};

export function OutletSelector({ initialOutlets, initialSelectedId }: OutletSelectorProps) {
  const { outlets, selectedOutletId, setOutlets, setSelectedOutletId } = useOutletStore();

  useEffect(() => {
    setOutlets(initialOutlets);
    if (initialSelectedId) setSelectedOutletId(initialSelectedId);
  }, [initialOutlets, initialSelectedId, setOutlets, setSelectedOutletId]);

  if (!outlets.length) return null;

  return (
    <Select
      value={selectedOutletId ?? undefined}
      onValueChange={(value) => setSelectedOutletId(value)}
    >
      <SelectTrigger className="w-[220px]">
        <SelectValue placeholder="Select outlet" />
      </SelectTrigger>
      <SelectContent>
        {outlets.map((o) => (
          <SelectItem key={o.id} value={o.id}>
            {o.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}