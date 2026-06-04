"use client"
import { Calendar, CheckCircle, Download, Mail, MapPin, Package, Phone, Truck } from "lucide-react";
import Link from "next/link";
import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";

interface OrderDetails {
  id: string;
  reference_number: string;
  total_amount: number;
  status: string;
  created_at: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  shipping_address: any;
  shipping_method: string;
  payment_method: string;
  shipping_cost?: number;
  discount?: number;
  notes?: string;
  order_items: {
    product_name: string;
    product_image?: string;
    product_designer?: string;
    quantity: number;
    unit_price?: number;
    total_price: number;
    selected_color?: string | { name: string };
  }[];
  customer_invoice_path?: string;
}

export default function OrderConfirmClientWrapper() {
  const searchParams = useSearchParams();
  const [order, setOrder] = useState<OrderDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [downloadingInvoice, setDownloadingInvoice] = useState(false);

  const orderReference = searchParams.get("order");

  // Stable fallback data — computed once with useRef so it never changes on re-render
  const fallbackOrderNumber = useRef(
    `ORD-${Math.floor(Math.random() * 10000).toString().padStart(4, "0")}`
  ).current;
  const formattedDeliveryDate = useRef(() => {
    const d = new Date();
    d.setDate(d.getDate() + 7);
    return d.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  }).current();

  useEffect(() => {
    const fetchOrderDetails = async () => {

      if (!orderReference) {
        setLoading(false);
        return;
      }

      try {
        const token = localStorage.getItem("access_token");
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/orders/${orderReference}`, // Changed from VITE_SUPABASE_URL
          {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Failed to fetch order details");
        }

        setOrder(data.order);
      } catch (err) {
        console.error("Failed to fetch order:", err);
        setError(
          err instanceof Error ? err.message : "Unable to load your order details. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchOrderDetails();
  }, [orderReference]);

  const getShippingMethodName = (method: string) => {
    switch (method) {
      case "standard":
        return "Standard Shipping (3-5 business days)";
      case "express":
        return "Express Shipping (1-2 business days)";
      case "premium":
        return "Premium Delivery (White glove service)";
      default:
        return "Standard Shipping (3-5 business days)";
    }
  };

  const getEstimatedDelivery = (shippingMethod: string, orderDate: string) => {
    const orderDateObj = new Date(orderDate);
    let deliveryDays = 7; // default

    switch (shippingMethod) {
      case "express":
        deliveryDays = 2;
        break;
      case "premium":
        deliveryDays = 1;
        break;
      default:
        deliveryDays = 7;
        break;
    }

    const deliveryDate = new Date(orderDateObj);
    deliveryDate.setDate(deliveryDate.getDate() + deliveryDays);
    return deliveryDate.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  // Replace the entire generateInvoicePDF function with this:
  const downloadInvoice = async (reference: string) => {
  if (!order || !order.reference_number) return;
  
  setDownloadingInvoice(true);
  
  try {
    const token = localStorage.getItem("access_token");
    
    // Use reference_number instead of id
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/orders/${order.reference_number}/invoice`,
      //                                                  ↑ reference_number    ↑ removed /download
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Failed to get invoice download link");
    }

    if (data.url) {
      window.open(data.url, '_blank');
    } else {
      throw new Error("No download URL received");
    }
    
  } catch (error) {
    console.error("Error downloading invoice:", error);
    alert(
      error instanceof Error 
        ? error.message 
        : "Failed to download invoice. Please try again."
    );
  } finally {
    setDownloadingInvoice(false);
  }
};

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-black border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading order details...</p>
        </div>
      </div>
    );
  }

  return (
     <div className="min-h-screen bg-white text-black py-12">
      <div className="container-custom">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="max-w-3xl mx-auto"
        >
          <div className="bg-gray-50 rounded-lg p-8 mb-8 border border-gray-200">
            {error && orderReference && (
              <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-lg text-sm text-amber-800">
                <p className="font-medium mb-1">Could not load your order details</p>
                <p>{error}</p>
                <p className="mt-2 text-amber-700">
                  Your order <span className="font-mono font-medium">{orderReference}</span> was placed successfully. You can check its status on your{" "}
                  <Link href="/dashboard" className="underline hover:text-amber-900">dashboard</Link> once you're logged in.
                </p>
              </div>
            )}
            <div className="text-center mb-8">
              <div className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle className="w-10 h-10 text-white" />
              </div>
              <h1 className="font-serif text-3xl text-gray-900 mb-2">
                Thank You for Your Order!
              </h1>
              <p className="text-gray-600">
                Your order has been received and is being processed.
              </p>
            </div>

            <div className="border-t border-b border-gray-200 py-6 mb-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
                <div>
                  <p className="text-sm text-gray-500 mb-1">Order Number</p>
                  <p className="font-medium text-gray-900">
                    {order?.reference_number || orderReference || fallbackOrderNumber}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">Order Date</p>
                  <p className="font-medium text-gray-900">
                    {order
                      ? new Date(order.created_at).toLocaleDateString()
                      : new Date().toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">
                    Estimated Delivery
                  </p>
                  <p className="font-medium text-gray-900">
                    {order
                      ? getEstimatedDelivery(
                        order.shipping_method,
                        order.created_at
                      )
                      : formattedDeliveryDate}
                  </p>
                </div>
              </div>
            </div>

            {/* Order Items (if available) */}
            {order?.order_items && order.order_items.length > 0 && (
              <div className="mb-8">
                <h2 className="font-medium text-lg text-gray-900 mb-4">
                  Order Items
                </h2>
                <div className="space-y-4">
                  {order.order_items.map((item, index) => (
                    <div
                      key={index}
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
                        <h4 className="font-medium text-gray-900">
                          {item.product_name}
                        </h4>
                        <p className="text-sm text-gray-600">
                          {item.product_designer}
                        </p>
                        {item.selected_color && (
                          <p className="text-xs text-gray-500 mt-0.5">
                            Color:{" "}
                            {typeof item.selected_color === "object"
                              ? item.selected_color.name
                              : item.selected_color}
                          </p>
                        )}
                        <div className="flex items-center justify-between mt-2">
                          <span className="text-sm text-gray-600">
                            Qty: {item.quantity}
                            {item.unit_price != null && (
                              <span className="text-gray-400"> × <img src="/ed.png" className="w-[14px] inline-block mx-0.5" alt="" />{Number(item.unit_price).toLocaleString()}</span>
                            )}
                          </span>
                          <span className="font-medium text-gray-900 flex items-center gap-1">
                            <img src="/ed.png" className='w-[20px] inline-block' alt="" /> {Number(item.total_price)?.toLocaleString()}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Pricing breakdown */}
                <div className="mt-4 pt-4 border-t border-gray-200 space-y-2 text-sm">
                  {(() => {
                    const subtotal = order.order_items.reduce(
                      (sum, item) => sum + Number(item.total_price || 0),
                      0
                    );
                    const shippingCost = Number(order.shipping_cost ?? 0);
                    const discount = Number(order.discount ?? 0);
                    return (
                      <>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Subtotal ({order.order_items.length} {order.order_items.length === 1 ? 'item' : 'items'})</span>
                          <span className="font-medium text-gray-900 flex items-center gap-1">
                            <img src="/ed.png" className="w-[16px] inline-block" alt="" />
                            {subtotal.toLocaleString()}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Shipping</span>
                          <span className="font-medium text-gray-900">
                            {shippingCost === 0 ? (
                              'Free'
                            ) : (
                              <span className="flex items-center gap-1">
                                <img src="/ed.png" className="w-[16px] inline-block" alt="" />
                                {shippingCost.toLocaleString()}
                              </span>
                            )}
                          </span>
                        </div>
                        {discount > 0 && (
                          <div className="flex justify-between text-green-600">
                            <span>Discount</span>
                            <span className="font-medium flex items-center gap-1">
                              −<img src="/ed.png" className="w-[16px] inline-block" alt="" />
                              {discount.toLocaleString()}
                            </span>
                          </div>
                        )}
                        <div className="flex justify-between items-center pt-3 border-t border-gray-200">
                          <span className="font-medium text-gray-900">Total (incl. VAT)</span>
                          <span className="font-bold text-xl text-gray-900 flex items-center gap-1">
                            <img src="/ed.png" className="w-[20px] inline-block" alt="" />
                            {Number(order.total_amount)?.toLocaleString()}
                          </span>
                        </div>
                      </>
                    );
                  })()}
                </div>
              </div>
            )}

            {/* Shipping Information (if available) */}
            {order?.shipping_address && (
              <div className="mb-8">
                <h2 className="font-medium text-lg text-gray-900 mb-4">
                  Shipping Information
                </h2>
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
                          {order.shipping_address.city},{" "}
                          {order.shipping_address.country}{" "}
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
                        <div className="flex items-center text-sm text-gray-600">
                          <Phone className="w-4 h-4 mr-2" />
                          {order.customer_phone}
                        </div>
                        <div className="flex items-center text-sm text-gray-600">
                          <Mail className="w-4 h-4 mr-2" />
                          {order.customer_email}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div className="mb-8">
              <h2 className="font-medium text-lg text-gray-900 mb-4">
                Order Status
              </h2>
              <div className="relative">
                <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gray-200"></div>
                <div className="space-y-8">
                  <div className="relative pl-12">
                    <div className="absolute left-0 w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                      <CheckCircle className="w-4 h-4 text-white" />
                    </div>
                    <h3 className="font-medium text-gray-900">Order Placed</h3>
                    <p className="text-sm text-gray-600">
                      Your order has been received and is being processed.
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      {order
                        ? new Date(order.created_at).toLocaleString()
                        : new Date().toLocaleString()}
                    </p>
                  </div>
                  <div className="relative pl-12">
                    <div className="absolute left-0 w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                      <Package className="w-4 h-4 text-gray-500" />
                    </div>
                    <h3 className="font-medium text-gray-900">
                      Order Processing
                    </h3>
                    <p className="text-sm text-gray-600">
                      We're preparing your items for shipment.
                    </p>
                  </div>
                  <div className="relative pl-12">
                    <div className="absolute left-0 w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                      <Truck className="w-4 h-4 text-gray-500" />
                    </div>
                    <h3 className="font-medium text-gray-900">Shipped</h3>
                    <p className="text-sm text-gray-600">
                      Your order is on its way to you.
                    </p>
                  </div>
                  <div className="relative pl-12">
                    <div className="absolute left-0 w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                      <Calendar className="w-4 h-4 text-gray-500" />
                    </div>
                    <h3 className="font-medium text-gray-900">Delivered</h3>
                    <p className="text-sm text-gray-600">
                      Estimated delivery:{" "}
                      {order
                        ? getEstimatedDelivery(
                          order.shipping_method,
                          order.created_at
                        )
                        : formattedDeliveryDate}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-gray-100 p-6 rounded-lg mb-8">
              <div className="flex items-center mb-4">
                <Mail className="w-5 h-5 text-gray-500 mr-3" />
                <h3 className="font-medium text-gray-900">
                  Order Confirmation Email
                </h3>
              </div>
              <p className="text-gray-600 text-sm mb-4">
                We've sent a confirmation email to{" "}
                {order?.customer_email || "your email address"} with all the
                details of your order. If you don't receive it within a few
                minutes, please check your spam folder.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              {order && (
                <button
                  onClick={() => downloadInvoice(order.reference_number)}
                  disabled={downloadingInvoice}
                  className="bg-gray-600 text-white px-6 py-3 font-medium hover:bg-gray-700 transition-colors uppercase tracking-wide text-center flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {downloadingInvoice ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                  ) : (
                    <Download className="w-4 h-4 mr-2" />
                  )}
                  DOWNLOAD RECEIPT
                </button>
              )}
              <Link
                href="/dashboard"
                className="bg-black text-white px-6 py-3 font-medium hover:bg-gray-900 transition-colors uppercase tracking-wide text-center"
              >
                MY DASHBOARD
              </Link>
              <Link
                href="/category/all"
                className="border border-black text-black px-6 py-3 font-medium hover:bg-black hover:text-white transition-colors uppercase tracking-wide text-center"
              >
                CONTINUE SHOPPING
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
