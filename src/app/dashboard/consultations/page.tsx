export const dynamic = 'force-dynamic';
import DashboardConsultWrapper from "@/components/dashboard/DashboardConsultWrapper";
import { Suspense } from "react";

export default function page() {
  return (
     <Suspense fallback={<div>Loading...</div>}>
      <DashboardConsultWrapper/>
    </Suspense>
  )
}
