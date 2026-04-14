"use client";

import { createContext, useContext, useState, ReactNode } from "react";

interface ConsultationModalContextType {
  isOpen: boolean;
  open: () => void;
  close: () => void;
}

const ConsultationModalContext = createContext<ConsultationModalContextType>({
  isOpen: false,
  open: () => {},
  close: () => {},
});

export function useConsultationModal() {
  return useContext(ConsultationModalContext);
}

export function ConsultationModalProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <ConsultationModalContext.Provider
      value={{
        isOpen,
        open: () => setIsOpen(true),
        close: () => setIsOpen(false),
      }}
    >
      {children}
    </ConsultationModalContext.Provider>
  );
}
