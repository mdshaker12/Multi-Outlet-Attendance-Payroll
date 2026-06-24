// lib/outlet-store.ts
'use client';

import { create } from 'zustand';

export type OutletOption = { id: string; name: string };

type OutletState = {
  selectedOutletId: string | null;
  outlets: OutletOption[];
  setOutlets: (outlets: OutletOption[]) => void;
  setSelectedOutletId: (id: string | null) => void;
};

export const useOutletStore = create<OutletState>((set) => ({
  selectedOutletId: null,
  outlets: [],
  setOutlets: (outlets) =>
    set((state) => ({
      outlets,
      selectedOutletId: state.selectedOutletId ?? outlets[0]?.id ?? null,
    })),
  setSelectedOutletId: (id) => set({ selectedOutletId: id }),
}));