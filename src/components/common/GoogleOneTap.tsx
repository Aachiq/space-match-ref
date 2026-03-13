"use client";

import { useEffect } from "react";

declare global {
  interface Window {
    google: any;
  }
}

export default function GoogleOneTap() {

  useEffect(() => {

    // Load Google Identity script
    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;

    document.body.appendChild(script);

    script.onload = () => {

      if (!window.google) return;

      window.google.accounts.id.initialize({
        client_id: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID,
        callback: handleCredentialResponse,
        auto_select: false,
        cancel_on_tap_outside: true
      });

      // Show popup
      window.google.accounts.id.prompt();

    };

  }, []);

  function handleCredentialResponse() {

    // Call your existing backend OAuth endpoint
    window.location.href =
      `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/auth/google`;

  }

  return null;
}