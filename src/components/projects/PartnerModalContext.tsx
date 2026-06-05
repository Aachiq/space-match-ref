"use client";

import { createContext, useContext, useState, ReactNode, useCallback } from "react";

interface PartnerModalContextType {
  isOpen: boolean;
  open: (source?: string) => void;
  close: () => void;
}

const PartnerModalContext = createContext<PartnerModalContextType>({
  isOpen: false,
  open: () => {},
  close: () => {},
});

export function usePartnerModal() {
  return useContext(PartnerModalContext);
}

export function PartnerModalProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const open = useCallback(() => setIsOpen(true), []);
  const close = useCallback(() => setIsOpen(false), []);
  return (
    <PartnerModalContext.Provider value={{ isOpen, open, close }}>
      {children}
    </PartnerModalContext.Provider>
  );
}
