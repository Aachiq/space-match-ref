"use client";

import dynamic from "next/dynamic";
import { usePartnerModal } from "./PartnerModalContext";

const PartnerModalDynamic = dynamic(
  () => import("./PartnerModal"),
  { ssr: false }
);

export default function PartnerModalPortal() {
  const { isOpen } = usePartnerModal();
  return isOpen ? <PartnerModalDynamic /> : null;
}
