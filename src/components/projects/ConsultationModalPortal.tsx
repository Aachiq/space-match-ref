"use client";

import dynamic from "next/dynamic";
import { useConsultationModal } from "./ConsultationModalContext";

const ConsultationModalDynamic = dynamic(
  () => import("./ConsultationModal"),
  { ssr: false }
);

export default function ConsultationModalPortal() {
  const { isOpen } = useConsultationModal();
  return isOpen ? <ConsultationModalDynamic /> : null;
}
