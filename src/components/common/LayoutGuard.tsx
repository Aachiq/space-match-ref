"use client";

import { usePathname } from "next/navigation";
import { ReactNode } from "react";

interface ILayoutGuardProps {
    children: ReactNode;
}

export function LayoutGuard({children}: ILayoutGuardProps) {
  const pathname = usePathname();

  // pages where layout should be hidden
  const hiddenPages = ["/signup", "/signin", "/forgot-password", "/reset-password"];

  const isShow = hiddenPages.includes(pathname);
  return isShow ? null : children;
}
