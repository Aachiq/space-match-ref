import { NextRequest, NextResponse } from "next/server";

const SAFE_ORDER_FIELDS = [
  "reference_number",
  "status",
  "created_at",
  "shipping_method",
  "total_amount",
  "customer_name",
  "customer_email",
  "customer_phone",
  "shipping_address",
  "processing_at",
  "shipped_at",
  "delivered_at",
  "cancelled_at",
  "cancellation_reason",
  "order_items",
];

const SAFE_ITEM_FIELDS = [
  "product_name",
  "product_image",
  "quantity",
  "total_price",
  "product_designer",
];

function filterOrder(raw: Record<string, unknown>) {
  const safe: Record<string, unknown> = {};
  for (const key of SAFE_ORDER_FIELDS) {
    if (key in raw) {
      if (key === "order_items" && Array.isArray(raw[key])) {
        safe[key] = (raw[key] as Record<string, unknown>[]).map((item) => {
          const safeItem: Record<string, unknown> = {};
          for (const f of SAFE_ITEM_FIELDS) {
            if (f in item) safeItem[f] = item[f];
          }
          return safeItem;
        });
      } else {
        safe[key] = raw[key];
      }
    }
  }
  return safe;
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ reference: string }> }
) {
  const { reference } = await params;
  const email = request.nextUrl.searchParams.get("email");

  if (!email) {
    return NextResponse.json(
      { error: "Email address is required." },
      { status: 400 }
    );
  }

  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
  if (!backendUrl) {
    return NextResponse.json(
      { error: "Server configuration error." },
      { status: 500 }
    );
  }

  try {
    const url = `${backendUrl}/api/orders/track/${encodeURIComponent(reference)}?email=${encodeURIComponent(email)}`;
    const upstream = await fetch(url, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
    });

    if (upstream.status === 404) {
      return NextResponse.json(
        { error: "No order found with this reference number and email address." },
        { status: 404 }
      );
    }

    if (!upstream.ok) {
      return NextResponse.json(
        { error: "Unable to retrieve order details. Please try again." },
        { status: 500 }
      );
    }

    const data = await upstream.json();
    const rawOrder: Record<string, unknown> =
      data.order ?? data.data ?? data ?? {};

    return NextResponse.json({ order: filterOrder(rawOrder) });
  } catch {
    return NextResponse.json(
      { error: "An unexpected error occurred. Please try again." },
      { status: 500 }
    );
  }
}
