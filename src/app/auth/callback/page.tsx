export const dynamic = 'force-dynamic';
import AuthCallbackClientWrapper from "@/components/auth/AuthCallbackClientWrapper";
import { Suspense } from "react";

export default function page() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <AuthCallbackClientWrapper />
    </Suspense>
  )
}
