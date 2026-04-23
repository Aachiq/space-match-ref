"use client"
import Link from "next/link";

export default function error({
    error,
}: {
    error: Error;
}) {  return (
     <div className="container-custom py-20 text-center">
        <h2 className="font-hatton text-3xl mb-4">Product Not Found</h2>
        <p className="mb-8">
          {error
            ? `Error: ${error}`
            : "The product you're looking for doesn't exist or has been removed."}
        </p>
        <Link href="/" className="btn-primary">
          Return to Home
        </Link>
      </div>
  )
}

