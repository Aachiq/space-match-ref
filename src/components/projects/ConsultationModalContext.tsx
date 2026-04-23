"use client";

import { createContext, useContext, useState, ReactNode, useCallback } from "react";
import { trackEvent } from "@/lib/analytics";

interface ConsultationModalContextType {
  isOpen: boolean;
  open: (source?: string) => void;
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

  const open = useCallback((source?: string) => {
    setIsOpen(true);
    trackEvent("consultation_modal_opened", { source: source || "unknown" });
  }, []);

  const close = useCallback(() => {
    setIsOpen(false);
  }, []);

  return (
    <ConsultationModalContext.Provider value={{ isOpen, open, close }}>
      {children}
    </ConsultationModalContext.Provider>
  );
}
