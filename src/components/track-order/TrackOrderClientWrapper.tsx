"use client";
import {
  Calendar,
  CheckCircle,
  Download,
  Mail,
  MapPin,
  Package,
  Phone,
  Search,
  Truck,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

interface TrackedOrder {
  reference_number: string;
  status: string;
  created_at: string;
  shipping_method: string;
  total_amount: number;
  customer_name: string;
  customer_email?: string;
  customer_phone?: string;
  shipping_address: {
    address: string;
    apartment?: string;
    city: string;
    country: string;
    postalCode?: string;
  } | null;
  processing_at?: string | null;
  shipped_at?: string | null;
  delivered_at?: string | null;
  cancelled_at?: string | null;
  cancellation_reason?: string | null;
  order_items: {
    product_name: string;
    product_image?: string;
    quantity: number;
    total_price: number;
    product_designer?: string;
  }[];
}

type PageState = "idle" | "loading" | "success" | "error";

const getShippingMethodName = (method: string) => {
  switch (method) {
    case "express":
      return "Express Shipping (1-2 business days)";
    case "premium":
      return "Premium Delivery (White glove service)";
    default:
      return "Standard Shipping (3-5 business days)";
  }
};

const getEstimatedDelivery = (method: string, createdAt: string) => {
  const days = method === "express" ? 2 : method === "premium" ? 1 : 7;
  const d = new Date(createdAt);
  d.setDate(d.getDate() + days);
  return d.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

function StatusTimeline({ order }: { order: TrackedOrder }) {
  const s = order.status?.toLowerCase() ?? "";
  const isCancelled = s === "cancelled";
  const reached = {
    placed: true,
    processing:
      !!order.processing_at || ["processing", "shipped", "delivered"].includes(s),
    shipped:
      !!order.shipped_at || ["shipped", "delivered"].includes(s),
    delivered:
      !!order.delivered_at || s === "delivered",
  };

  const stepClass = (active: boolean) =>
    active
      ? "w-8 h-8 bg-green-500 rounded-full flex items-center justify-center"
      : "w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center";

  const iconClass = (active: boolean) =>
    active ? "w-4 h-4 text-white" : "w-4 h-4 text-gray-500";

  return (
    <div className="relative">
      <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gray-200" />
      <div className="space-y-8">
        <div className="relative pl-12">
          <div className={stepClass(reached.placed)}>
            <CheckCircle className={iconClass(reached.placed)} />
          </div>
          <h3 className="font-medium text-gray-900">Order Placed</h3>
          <p className="text-sm text-gray-600">Your order has been received and is being processed.</p>
          <p className="text-xs text-gray-500 mt-1">
            {new Date(order.created_at).toLocaleString()}
          </p>
        </div>

        <div className="relative pl-12">
          <div className={stepClass(reached.processing)}>
            <Package className={iconClass(reached.processing)} />
          </div>
          <h3 className="font-medium text-gray-900">Order Processing</h3>
          <p className="text-sm text-gray-600">We're preparing your items for shipment.</p>
          {order.processing_at && (
            <p className="text-xs text-gray-500 mt-1">
              {new Date(order.processing_at).toLocaleString()}
            </p>
          )}
        </div>

        <div className="relative pl-12">
          <div className={stepClass(reached.shipped)}>
            <Truck className={iconClass(reached.shipped)} />
          </div>
          <h3 className="font-medium text-gray-900">Shipped</h3>
          <p className="text-sm text-gray-600">Your order is on its way to you.</p>
          {order.shipped_at && (
            <p className="text-xs text-gray-500 mt-1">
              {new Date(order.shipped_at).toLocaleString()}
            </p>
          )}
        </div>

        <div className="relative pl-12">
          <div className={stepClass(reached.delivered)}>
            <Calendar className={iconClass(reached.delivered)} />
          </div>
          <h3 className="font-medium text-gray-900">Delivered</h3>
          {reached.delivered && order.delivered_at ? (
            <p className="text-xs text-gray-500 mt-1">
              {new Date(order.delivered_at).toLocaleString()}
            </p>
          ) : (
            <p className="text-sm text-gray-600">
              Estimated delivery:{" "}
              {getEstimatedDelivery(order.shipping_method, order.created_at)}
            </p>
          )}
        </div>

        {isCancelled && (
          <div className="relative pl-12">
            <div className="w-8 h-8 bg-red-500 rounded-full flex items-center justify-center">
              <XCircle className="w-4 h-4 text-white" />
            </div>
            <h3 className="font-medium text-red-700">Order Cancelled</h3>
            {order.cancellation_reason && (
              <p className="text-sm text-gray-600">Reason: {order.cancellation_reason}</p>
            )}
            {order.cancelled_at && (
              <p className="text-xs text-gray-500 mt-1">
                {new Date(order.cancelled_at).toLocaleString()}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function TrackOrderClientWrapper() {
  const searchParams = useSearchParams();
  const [reference, setReference] = useState(searchParams.get("order") ?? "");
  const [email, setEmail] = useState("");
  const [pageState, setPageState] = useState<PageState>("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [order, setOrder] = useState<TrackedOrder | null>(null);
  const [hasToken, setHasToken] = useState(false);
  const [downloadingInvoice, setDownloadingInvoice] = useState(false);

  useEffect(() => {
    setHasToken(!!localStorage.getItem("access_token"));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reference.trim() || !email.trim()) return;

    setPageState("loading");
    setErrorMsg("");
    setOrder(null);

    try {
      const res = await fetch(
        `/api/orders/track/${encodeURIComponent(reference.trim())}?email=${encodeURIComponent(email.trim())}`
      );
      const data = await res.json();

      if (!res.ok) {
        setErrorMsg(data.error ?? "Unable to find your order. Please check the details and try again.");
        setPageState("error");
        return;
      }

      setOrder(data.order);
      setPageState("success");
    } catch {
      setErrorMsg("An unexpected error occurred. Please try again.");
      setPageState("error");
    }
  };

  const downloadInvoice = async () => {
    if (!order) return;
    setDownloadingInvoice(true);
    try {
      const token = localStorage.getItem("access_token");
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/orders/${order.reference_number}/invoice`,
        { headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" } }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to get invoice link");
      if (data.url) window.open(data.url, "_blank");
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to download invoice.");
    } finally {
      setDownloadingInvoice(false);
    }
  };

  return (
    <div className="min-h-screen bg-white text-black py-12">
      <div className="container-custom">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="max-w-3xl mx-auto"
        >
          {/* Search form — always visible */}
          <div className="bg-gray-50 rounded-lg p-8 mb-6 border border-gray-200">
            <div className="text-center mb-8">
              <div className="w-20 h-20 bg-black rounded-full flex items-center justify-center mx-auto mb-6">
                <Search className="w-10 h-10 text-white" />
              </div>
              <h1 className="font-serif text-3xl text-gray-900 mb-2">Track Your Order</h1>
              <p className="text-gray-600">
                Enter your order reference number and the email address used at checkout.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Order Reference Number
                </label>
                <input
                  type="text"
                  value={reference}
                  onChange={(e) => setReference(e.target.value)}
                  placeholder="e.g. ORD-1234"
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none focus:border-black focus:ring-1 focus:ring-black/20 transition-colors text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="The email used at checkout"
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg outline-none focus:border-black focus:ring-1 focus:ring-black/20 transition-colors text-sm"
                />
              </div>

              {pageState === "error" && (
                <div className="flex items-start gap-3 p-4 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
                  <XCircle className="w-5 h-5 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={pageState === "loading"}
                className="w-full bg-black text-white py-3 font-medium hover:bg-gray-900 transition-colors uppercase tracking-wide flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed rounded-lg"
              >
                {pageState === "loading" ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Searching…
                  </>
                ) : (
                  <>
                    <Search className="w-4 h-4" />
                    Track Order
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Order details — shown on success */}
          {pageState === "success" && order && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="bg-gray-50 rounded-lg p-8 border border-gray-200"
            >
              {/* Header */}
              <div className="border-b border-gray-200 pb-6 mb-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
                  <div>
                    <p className="text-sm text-gray-500 mb-1">Order Number</p>
                    <p className="font-medium text-gray-900">{order.reference_number}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 mb-1">Order Date</p>
                    <p className="font-medium text-gray-900">
                      {new Date(order.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 mb-1">Estimated Delivery</p>
                    <p className="font-medium text-gray-900">
                      {getEstimatedDelivery(order.shipping_method, order.created_at)}
                    </p>
                  </div>
                </div>
              </div>

              {/* Order Items */}
              {order.order_items.length > 0 && (
                <div className="mb-8">
                  <h2 className="font-medium text-lg text-gray-900 mb-4">Order Items</h2>
                  <div className="space-y-4">
                    {order.order_items.map((item, i) => (
                      <div
                        key={i}
                        className="flex gap-4 p-4 bg-white rounded-lg border border-gray-200"
                      >
                        <div className="w-16 h-16 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                          <img
                            src={item.product_image || "/placeholder-product.jpg"}
                            alt={item.product_name}
                            className="w-full h-full object-contain"
                          />
                        </div>
                        <div className="flex-1">
                          <h4 className="font-medium text-gray-900">{item.product_name}</h4>
                          {item.product_designer && (
                            <p className="text-sm text-gray-600">{item.product_designer}</p>
                          )}
                          <div className="flex items-center justify-between mt-2">
                            <span className="text-sm text-gray-600">Qty: {item.quantity}</span>
                            <span className="font-medium text-gray-900 flex items-center gap-1">
                              <img src="/ed.png" className="w-[20px] inline-block" alt="AED" />
                              {item.total_price?.toLocaleString()}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 pt-4 border-t border-gray-200 flex justify-between items-center">
                    <span className="font-medium text-gray-900">Total Amount</span>
                    <span className="font-bold text-xl text-gray-900 flex items-center gap-1">
                      <img src="/ed.png" className="w-[20px] inline-block" alt="AED" />
                      {order.total_amount?.toLocaleString()}
                    </span>
                  </div>
                </div>
              )}

              {/* Shipping Info */}
              {order.shipping_address && (
                <div className="mb-8">
                  <h2 className="font-medium text-lg text-gray-900 mb-4">Shipping Information</h2>
                  <div className="bg-white p-4 rounded-lg border border-gray-200">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <h3 className="font-medium text-gray-900 mb-2 flex items-center">
                          <MapPin className="w-4 h-4 mr-2" />
                          Delivery Address
                        </h3>
                        <div className="text-gray-700 space-y-1">
                          <p className="font-medium">{order.customer_name}</p>
                          <p>{order.shipping_address.address}</p>
                          {order.shipping_address.apartment && (
                            <p>{order.shipping_address.apartment}</p>
                          )}
                          <p>
                            {order.shipping_address.city}, {order.shipping_address.country}{" "}
                            {order.shipping_address.postalCode}
                          </p>
                        </div>
                      </div>
                      <div>
                        <h3 className="font-medium text-gray-900 mb-2 flex items-center">
                          <Truck className="w-4 h-4 mr-2" />
                          Shipping Method
                        </h3>
                        <p className="text-gray-700">
                          {getShippingMethodName(order.shipping_method)}
                        </p>
                        <div className="mt-2 space-y-1">
                          {order.customer_phone && (
                            <div className="flex items-center text-sm text-gray-600">
                              <Phone className="w-4 h-4 mr-2" />
                              {order.customer_phone}
                            </div>
                          )}
                          {order.customer_email && (
                            <div className="flex items-center text-sm text-gray-600">
                              <Mail className="w-4 h-4 mr-2" />
                              {order.customer_email}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Status Timeline */}
              <div className="mb-8">
                <h2 className="font-medium text-lg text-gray-900 mb-4">Order Status</h2>
                <StatusTimeline order={order} />
              </div>

              {/* Actions */}
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                {hasToken && (
                  <button
                    onClick={downloadInvoice}
                    disabled={downloadingInvoice}
                    className="bg-gray-600 text-white px-6 py-3 font-medium hover:bg-gray-700 transition-colors uppercase tracking-wide flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed rounded"
                  >
                    {downloadingInvoice ? (
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <Download className="w-4 h-4" />
                    )}
                    Download Receipt
                  </button>
                )}
                <Link
                  href="/category/all"
                  className="border border-black text-black px-6 py-3 font-medium hover:bg-black hover:text-white transition-colors uppercase tracking-wide text-center rounded"
                >
                  Continue Shopping
                </Link>
              </div>
            </motion.div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
