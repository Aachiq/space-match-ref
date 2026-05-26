"use client";
export const dynamic = 'force-dynamic';
import {
  AlertTriangle,
  Building,
  CheckCircle,
  Clock,
  CreditCard,
  Download,
  Eye,
  FileText,
  Filter,
  Heart,
  HelpCircle,
  Home,
  Lock,
  MapPin,
  MessageCircle,
  Package,
  Truck,
  User,
  X,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import toast, { Toaster } from "react-hot-toast";
import { trackEvent } from "@/lib/analytics";
// import html2pdf from 'html2pdf.js';

interface OrderItem {
  id: string;
  product_name: string;
  product_designer?: string;
  product_type?: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  selected_color?: any;
  product_image?: string;
}

interface Order {
  id: string;
  reference_number: string;
  customer_name: string;
  customer_email: string;
  customer_phone?: string;
  total_amount: number;
  status: string;
  created_at: string;
  updated_at: string;
  shipping_address?: any;
  shipping_method?: string;
  shipping_cost?: number;
  payment_method?: string;
  notes?: string;
  order_items: OrderItem[];
}

export default function page() {
  const navigate = useRouter();
  const pathname = usePathname();
  const [orderFilter, setOrderFilter] = useState("all");
  const [showOrderDetails, setShowOrderDetails] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [selectedOrderDetails, setSelectedOrderDetails] =
    useState<Order | null>(null);
  const [loadingOrderDetails, setLoadingOrderDetails] = useState<string | null>(
    null,
  );
  const [downloadingInvoice, setDownloadingInvoice] = useState<string | null>(
    null,
  );
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [orderToCancel, setOrderToCancel] = useState<Order | null>(null);
  const [cancelReason, setCancelReason] = useState("");
  const [cancellingOrder, setCancellingOrder] = useState(false);
  const [cancelError, setCancelError] = useState("");

  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem("access_token");

      if (!token) {
        navigate.push("/signin", {
          state: { message: "Please sign in to access your dashboard." },
        });
        return;
      }

      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/auth/me`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          },
        );

        if (response.ok) {
          const userData = await response.json();
          setCurrentUser(userData.user);
        } else {
          localStorage.removeItem("access_token");
          navigate.push("/signin", {
            state: { message: "Session expired. Please sign in again." },
          });
        }
      } catch (error) {
        console.error("Error fetching user data:", error);
        localStorage.removeItem("access_token");
        navigate.push("/signin", {
          state: { message: "An error occurred. Please sign in again." },
        });
      }
    };

    checkAuth();
  }, [navigate]);

  useEffect(() => {
    if (currentUser) {
      fetchOrders();
    }
  }, [currentUser]);

  const fetchOrders = async () => {
    setLoadingOrders(true);
    const token = localStorage.getItem("access_token");

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/orders`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        },
      );

      if (response.ok) {
        const data = await response.json();
        setOrders(data.orders || []);
      } else {
        console.error("Failed to fetch orders");
      }
    } catch (error) {
      console.error("Error fetching orders:", error);
    } finally {
      setLoadingOrders(false);
    }
  };

  const fetchOrderDetails = async (referenceNumber: string) => {
    setLoadingOrderDetails(referenceNumber);
    const token = localStorage.getItem("access_token");

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/orders/${referenceNumber}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        },
      );

      if (response.ok) {
        const data = await response.json();
        trackEvent("order_details_viewed", { order_id: referenceNumber });
        setSelectedOrderDetails(data.order);
        setShowOrderDetails(true);
      } else {
        console.error("Failed to fetch order details");
      }
    } catch (error) {
      console.error("Error fetching order details:", error);
    } finally {
      setLoadingOrderDetails(null);
    }
  };

  const generateInvoicePDF = async (order: Order) => {
    setDownloadingInvoice(order.reference_number);

    try {
      // only import in browser to avoid failed build "server-side library import".
      const html2pdf = (await import("html2pdf.js")).default;

      const invoiceHTML = generateInvoiceHTML(order);

      // Create element directly in the visible DOM first
      const tempDiv = document.createElement("div");
      tempDiv.innerHTML = invoiceHTML;
      document.body.appendChild(tempDiv);

      // Wait for rendering
      await new Promise((resolve) => setTimeout(resolve, 1000));

      const opt = {
        margin: 10,
        filename: `Invoice-${order.reference_number}.pdf`,
        image: { type: "jpeg", quality: 0.98 },
        html2canvas: {
          scale: 2,
          logging: true, // Enable logging to see errors
          useCORS: true,
        },
        jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
      };

      await html2pdf().from(tempDiv).set(opt).save();

      // Clean up
      document.body.removeChild(tempDiv);

      // Show success toast
      toast.success("Invoice downloaded successfully!", {
        duration: 3000,
        position: "top-center",
        icon: "📄",
      });
    } catch (error) {
      console.error("Error generating invoice:", error);
      toast.error("Failed to generate invoice. Please try again.", {
        duration: 4000,
        position: "top-center",
      });
    } finally {
      setDownloadingInvoice(null);
    }
  };

  const generateInvoiceHTML = (order: Order) => {
    const subtotal =
      order.order_items?.reduce(
        (sum, item) => sum + Number(item.total_price),
        0,
      ) || 0;
    const shippingCost = Number(order.shipping_cost || 0);
    const totalAmount = Number(order.total_amount);
    const currentDate = new Date().toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });

    return `
      <div style="font-family: Arial, sans-serif; max-width: 800px; margin: 0 auto; padding: 40px 20px; background: white; color: #333;">
        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 40px; padding-bottom: 20px; border-bottom: 2px solid #000;">
          <div>
            <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 28px; font-weight: 600; margin-bottom: 15px;"><span style="color: #1a1a1a;">Space</span><span style="color: #d6ac60;">Match</span><span style="color: #1a1a1a;">.ae</span></div>
            <p style="margin: 5px 0; color: #666; font-size: 14px;">Dubai, United Arab Emirates</p>
            <p style="margin: 5px 0; color: #666; font-size: 14px;">contact@spacematch.ae</p>
            <p style="margin: 5px 0; color: #666; font-size: 14px;">+971 50 671 6344</p>
          </div>
          <div style="text-align: right;">
            <h2 style="font-size: 24px; color: #000; margin-bottom: 10px;">INVOICE</h2>
            <p style="margin: 5px 0; font-size: 14px;"><strong>Invoice #:</strong> ${order.reference_number}</p>
            <p style="margin: 5px 0; font-size: 14px;"><strong>Date:</strong> ${formatDate(order.created_at)}</p>
            <p style="margin: 5px 0; font-size: 14px;"><strong>Due Date:</strong> ${currentDate}</p>
            <div style="display: inline-flex; align-items: center; justify-content: center; padding: 6px 12px; padding-bottom: 15px; border-radius: 20px; font-size: 11px; font-weight: bold; text-transform: uppercase; margin-top: 10px; min-height: 24px; ${getStatusStyle(order.status)}">
              ${order.status}
            </div>
          </div>
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 30px; margin-bottom: 40px;">
          <div>
            <div style="font-size: 16px; font-weight: bold; margin-bottom: 10px; color: #000; border-bottom: 1px solid #eee; padding-bottom: 5px;">Bill To</div>
            <div style="font-size: 14px; margin-bottom: 5px;"><strong>${order.customer_name}</strong></div>
            <div style="font-size: 14px; margin-bottom: 5px;">${order.customer_email}</div>
            ${order.customer_phone ? `<div style="font-size: 14px; margin-bottom: 5px;">${order.customer_phone}</div>` : ""}
          </div>
          
          ${
            order.shipping_address
              ? `
          <div>
            <div style="font-size: 16px; font-weight: bold; margin-bottom: 10px; color: #000; border-bottom: 1px solid #eee; padding-bottom: 5px;">Ship To</div>
            <div style="font-size: 14px; margin-bottom: 5px;"><strong>${order.shipping_address.firstName} ${order.shipping_address.lastName}</strong></div>
            <div style="font-size: 14px; margin-bottom: 5px;">${order.shipping_address.address}</div>
            ${order.shipping_address.apartment ? `<div style="font-size: 14px; margin-bottom: 5px;">${order.shipping_address.apartment}</div>` : ""}
            <div style="font-size: 14px; margin-bottom: 5px;">${order.shipping_address.city}${order.shipping_address.postalCode ? `, ${order.shipping_address.postalCode}` : ""}</div>
            <div style="font-size: 14px; margin-bottom: 5px;">${order.shipping_address.country}</div>
          </div>
          `
              : ""
          }
        </div>

        <table style="width: 100%; border-collapse: collapse; margin-bottom: 30px;">
          <thead>
            <tr>
              <th style="background-color: #f8f9fa; padding: 12px 8px; text-align: left; border-bottom: 2px solid #dee2e6; font-weight: bold; font-size: 14px;">Description</th>
              <th style="background-color: #f8f9fa; padding: 12px 8px; text-align: center; border-bottom: 2px solid #dee2e6; font-weight: bold; font-size: 14px;">Qty</th>
              <th style="background-color: #f8f9fa; padding: 12px 8px; text-align: right; border-bottom: 2px solid #dee2e6; font-weight: bold; font-size: 14px;">Unit Price</th>
              <th style="background-color: #f8f9fa; padding: 12px 8px; text-align: right; border-bottom: 2px solid #dee2e6; font-weight: bold; font-size: 14px;">Total</th>
            </tr>
          </thead>
          <tbody>
            ${
              order.order_items
                ?.map(
                  (item) => `
              <tr>
                <td style="padding: 12px 8px; border-bottom: 1px solid #dee2e6; font-size: 14px;">
                  <strong>${item.product_name}</strong>
                  ${item.product_designer ? `<br><small style="color: #666;">Designer: ${item.product_designer}</small>` : ""}
                  ${item.product_type ? `<br><small style="color: #666;">Type: ${item.product_type}</small>` : ""}
                  ${item.selected_color ? `<br><small style="color: #666;">Color: ${typeof item.selected_color === "object" ? item.selected_color.name : item.selected_color}</small>` : ""}
                </td>
                <td style="padding: 12px 8px; border-bottom: 1px solid #dee2e6; font-size: 14px; text-align: center;">${item.quantity}</td>
                <td style="padding: 12px 8px; border-bottom: 1px solid #dee2e6; font-size: 14px; text-align: right;">AED ${Number(item.unit_price).toLocaleString()}</td>
                <td style="padding: 12px 8px; border-bottom: 1px solid #dee2e6; font-size: 14px; text-align: right;">AED ${Number(item.total_price).toLocaleString()}</td>
              </tr>
            `,
                )
                .join("") || ""
            }
          </tbody>
        </table>

        <div style="display: flex; justify-content: flex-end; margin-bottom: 40px;">
          <table style="width: 300px; border-collapse: collapse;">
            <tr>
              <td style="padding: 8px 12px; border-bottom: 1px solid #eee; text-align: right; font-weight: 500;">Subtotal:</td>
              <td style="padding: 8px 12px; border-bottom: 1px solid #eee; text-align: right; width: 120px;">AED ${subtotal.toLocaleString()}</td>
            </tr>
            ${
              shippingCost > 0
                ? `
            <tr>
              <td style="padding: 8px 12px; border-bottom: 1px solid #eee; text-align: right; font-weight: 500;">Shipping (${order.shipping_method || "Standard"}):</td>
              <td style="padding: 8px 12px; border-bottom: 1px solid #eee; text-align: right;">AED ${shippingCost.toLocaleString()}</td>
            </tr>
            `
                : ""
            }
            <tr>
              <td style="padding: 8px 12px; border-top: 2px solid #000; border-bottom: 2px solid #000; text-align: right; font-weight: bold; font-size: 16px;">Total Amount:</td>
              <td style="padding: 8px 12px; border-top: 2px solid #000; border-bottom: 2px solid #000; text-align: right; font-weight: bold; font-size: 16px;">AED ${totalAmount.toLocaleString()}</td>
            </tr>
          </table>
        </div>

        ${
          order.payment_method
            ? `
        <div style="margin-bottom: 30px;">
          <div style="font-size: 16px; font-weight: bold; margin-bottom: 10px; color: #000; border-bottom: 1px solid #eee; padding-bottom: 5px;">Payment Information</div>
          <div style="font-size: 14px; margin-bottom: 5px;"><strong>Payment Method:</strong> ${order.payment_method}</div>
          <div style="font-size: 14px; margin-bottom: 5px;"><strong>Payment Status:</strong> Completed</div>
        </div>
        `
            : ""
        }

        ${
          order.notes
            ? `
        <div style="margin-bottom: 30px;">
          <div style="font-size: 16px; font-weight: bold; margin-bottom: 10px; color: #000; border-bottom: 1px solid #eee; padding-bottom: 5px;">Order Notes</div>
          <div style="font-size: 14px;">${order.notes}</div>
        </div>
        `
            : ""
        }

        <div style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #eee; text-align: center; color: #666; font-size: 12px;">
          <p style="margin: 5px 0;">Thank you for your business!</p>
          <p style="margin: 5px 0;">This is a computer-generated invoice. No signature required.</p>
          <p style="margin: 5px 0;">For any questions regarding this invoice, please contact us at contact@spacematch.ae</p>
        </div>
      </div>
    `;
  };

  const getStatusStyle = (status: string) => {
    switch (status.toLowerCase()) {
      case "delivered":
        return "background-color: #d4edda; color: #155724;";
      case "shipped":
        return "background-color: #cce7ff; color: #0056b3;";
      case "processing":
        return "background-color: #fff3cd; color: #856404;";
      case "pending":
        return "background-color: #f8d7da; color: #721c24;";
      default:
        return "background-color: #e2e3e5; color: #383d41;";
    }
  };

  const sidebarItems = [
    { id: "overview", label: "Overview", icon: Home, path: "/dashboard" },
    {
      id: "orders",
      label: "My Orders",
      icon: Package,
      path: "/dashboard/orders",
    },
    {
      id: "wishlist",
      label: "Wishlist",
      icon: Heart,
      path: "/dashboard/wishlist",
    },
    {
      id: "addresses",
      label: "Addresses",
      icon: MapPin,
      path: "/dashboard/addresses",
    },
    {
      id: "payment",
      label: "Payment Methods",
      icon: CreditCard,
      path: "/dashboard/payment",
    },
    {
      id: "profile",
      label: "Profile Settings",
      icon: User,
      path: "/dashboard/profile",
    },
    {
      id: "security",
      label: "Security",
      icon: Lock,
      path: "/dashboard/security",
    },
    {
      id: "company",
      label: "Company Profile",
      icon: Building,
      path: "/dashboard/company-profile",
    },
    {
      id: "support",
      label: "Help & Support",
      icon: HelpCircle,
      path: "/dashboard/support",
    },
    {
      id: "consultations",
      label: "Consultations Chat",
      icon: MessageCircle,
      path: "/dashboard/consultations",
    },
  ];

  const isActiveRoute = (itemPath: string) => {
    if (itemPath === "/dashboard") {
      return pathname === "/dashboard" || pathname === "/dashboard/";
    }
    return pathname.startsWith(itemPath);
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "delivered":
        return "text-green-600 bg-green-100";
      case "shipped":
        return "text-blue-600 bg-blue-100";
      case "processing":
        return "text-yellow-600 bg-yellow-100";
      case "pending":
        return "text-orange-600 bg-orange-100";
      case "cancelled":
        return "text-red-600 bg-red-100";
      default:
        return "text-gray-600 bg-gray-100";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case "delivered":
        return <CheckCircle className="w-4 h-4" />;
      case "shipped":
        return <Truck className="w-4 h-4" />;
      case "processing":
        return <Clock className="w-4 h-4" />;
      case "pending":
        return <Clock className="w-4 h-4" />;
      default:
        return <Package className="w-4 h-4" />;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const filteredOrders =
    orderFilter === "all"
      ? orders
      : orders.filter((order) => order.status.toLowerCase() === orderFilter);

  const handleViewOrderDetails = (order: Order) => {
    fetchOrderDetails(order.reference_number);
  };

  // Check if order is eligible for cancellation (within 24 hours and not already cancelled/delivered)
  const isOrderCancellable = (order: Order) => {
    const orderDate = new Date(order.created_at);
    const now = new Date();
    const hoursDifference =
      (now.getTime() - orderDate.getTime()) / (1000 * 60 * 60);

    const cancellableStatuses = ["pending", "processing"];
    return (
      hoursDifference <= 24 &&
      cancellableStatuses.includes(order.status.toLowerCase())
    );
  };

  const handleCancelOrder = (order: Order) => {
    setOrderToCancel(order);
    setCancelReason("");
    setCancelError("");
    setShowCancelModal(true);
  };

  const confirmCancelOrder = async () => {
    if (!orderToCancel || !cancelReason.trim()) {
      setCancelError("Please provide a reason for cancellation");
      return;
    }

    setCancellingOrder(true);
    setCancelError("");
    const token = localStorage.getItem("access_token");

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/orders/${orderToCancel.reference_number}/cancel`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ reason: cancelReason.trim() }),
        },
      );

      if (response.ok) {
        // Close modal and refresh orders
        setShowCancelModal(false);
        setOrderToCancel(null);
        setCancelReason("");

        // Refresh orders list
        await fetchOrders();

        // If viewing details of cancelled order, close the modal
        if (selectedOrderDetails?.id === orderToCancel.id) {
          setShowOrderDetails(false);
        }

        trackEvent("order_cancelled", {
          order_id: orderToCancel.reference_number,
        });
        toast.success(
          "Order cancelled successfully! Refund will be processed shortly.",
          {
            duration: 5000,
            position: "top-center",
            icon: "✅",
          },
        );
      } else {
        const errorData = await response.json();
        setCancelError(
          errorData.message || "Failed to cancel order. Please try again.",
        );
      }
    } catch (error) {
      console.error("Error cancelling order:", error);
      setCancelError(
        "An error occurred while cancelling the order. Please try again.",
      );
    } finally {
      setCancellingOrder(false);
    }
  };

  const OrderDetailsModal = () => {
    if (!showOrderDetails || !selectedOrderDetails) return null;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
          <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
            <h2 className="text-xl font-semibold">Order Details</h2>
            <div className="flex items-center gap-2">
              {isOrderCancellable(selectedOrderDetails) && (
                <button
                  onClick={() => {
                    setShowOrderDetails(false);
                    handleCancelOrder(selectedOrderDetails);
                  }}
                  className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                >
                  <XCircle className="w-4 h-4" />
                  Cancel Order
                </button>
              )}
              <button
                onClick={() => generateInvoicePDF(selectedOrderDetails)}
                disabled={
                  downloadingInvoice === selectedOrderDetails.reference_number
                }
                className="flex items-center gap-2 px-4 py-2 bg-black text-white rounded-lg hover:bg-gray-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {downloadingInvoice ===
                selectedOrderDetails.reference_number ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <FileText className="w-4 h-4" />
                )}
                Download Invoice
              </button>
              <button
                onClick={() => setShowOrderDetails(false)}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="p-6 space-y-6">
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <p className="text-sm text-gray-600">Order Number</p>
                  <p className="font-semibold">
                    {selectedOrderDetails.reference_number}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Order Date</p>
                  <p className="font-semibold">
                    {formatDate(selectedOrderDetails.created_at)}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Status</p>
                  <div
                    className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(selectedOrderDetails.status)}`}
                  >
                    {getStatusIcon(selectedOrderDetails.status)}
                    <span className="ml-1 capitalize">
                      {selectedOrderDetails.status}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <h3 className="font-semibold mb-4">Order Items</h3>
              <div className="space-y-4">
                {selectedOrderDetails.order_items?.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-4 p-4 border border-gray-200 rounded-lg"
                  >
                    {item.product_image && (
                      <img
                        src={item.product_image}
                        alt={item.product_name}
                        className="w-16 h-16 object-cover rounded"
                      />
                    )}
                    <div className="flex-1">
                      <h4 className="font-medium">{item.product_name}</h4>
                      {item.product_designer && (
                        <p className="text-sm text-gray-600">
                          by {item.product_designer}
                        </p>
                      )}
                      {item.selected_color && (
                        <p className="text-sm text-gray-600">
                          Color:{" "}
                          {typeof item.selected_color === "object"
                            ? item.selected_color.name
                            : item.selected_color}
                        </p>
                      )}
                    </div>
                    <div className="text-right">
                      <p className="font-medium">Qty: {item.quantity}</p>
                      <p className="text-sm text-gray-600 flex items-center gap-1">
                        <img
                          src="/ed.png"
                          className="w-[16px] inline-block"
                          alt=""
                        />
                        {Number(item.unit_price).toLocaleString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold flex items-center gap-1">
                        <img
                          src="/ed.png"
                          className="w-[16px] inline-block"
                          alt=""
                        />
                        {Number(item.total_price).toLocaleString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {selectedOrderDetails.shipping_address && (
                <div>
                  <h3 className="font-semibold mb-2">Shipping Address</h3>
                  <div className="text-sm text-gray-600 space-y-1">
                    <p>
                      {selectedOrderDetails.shipping_address.firstName}{" "}
                      {selectedOrderDetails.shipping_address.lastName}
                    </p>
                    <p>{selectedOrderDetails.shipping_address.address}</p>
                    {selectedOrderDetails.shipping_address.apartment && (
                      <p>{selectedOrderDetails.shipping_address.apartment}</p>
                    )}
                    <p>
                      {selectedOrderDetails.shipping_address.city},{" "}
                      {selectedOrderDetails.shipping_address.country}
                    </p>
                    {selectedOrderDetails.shipping_address.postalCode && (
                      <p>{selectedOrderDetails.shipping_address.postalCode}</p>
                    )}
                  </div>
                </div>
              )}

              <div>
                <h3 className="font-semibold mb-2">Payment & Shipping</h3>
                <div className="text-sm text-gray-600 space-y-1">
                  {selectedOrderDetails.payment_method && (
                    <p>Payment: {selectedOrderDetails.payment_method}</p>
                  )}
                  {selectedOrderDetails.shipping_method && (
                    <p>Shipping: {selectedOrderDetails.shipping_method}</p>
                  )}
                  {selectedOrderDetails.shipping_cost && (
                    <p className="flex items-center gap-1">
                      Shipping Cost:{" "}
                      <img
                        src="/ed.png"
                        className="w-[16px] inline-block"
                        alt=""
                      />
                      {Number(
                        selectedOrderDetails.shipping_cost,
                      ).toLocaleString()}
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="border-t pt-4">
              <div className="flex justify-between items-center">
                <span className="font-semibold text-lg">Total Amount:</span>
                <span className="font-bold text-xl flex items-center gap-1">
                  <img src="/ed.png" className="w-[20px] inline-block" alt="" />
                  {Number(selectedOrderDetails.total_amount).toLocaleString()}
                </span>
              </div>
            </div>

            {selectedOrderDetails.notes && (
              <div>
                <h3 className="font-semibold mb-2">Order Notes</h3>
                <p className="text-gray-600">{selectedOrderDetails.notes}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-gray-200 border-t-black rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container-custom py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm p-6">
              <nav className="space-y-2">
                {sidebarItems.map((item) => (
                  <Link
                    key={item.id}
                    href={item.path}
                    onClick={() => {
                      const previous = sidebarItems.find((i) => isActiveRoute(i.path))?.id || null;
                      if (previous !== item.id) {
                        trackEvent('dashboard_tab_switched', {
                          tab: item.id,
                          previous_tab: previous,
                        });
                      }
                    }}
                    className={`w-full flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                      isActiveRoute(item.path)
                        ? "bg-black text-white"
                        : "text-gray-700 hover:bg-gray-100"
                    }`}
                  >
                    <item.icon className="w-4 h-4 mr-3" />
                    {item.label}
                  </Link>
                ))}
              </nav>
            </div>
          </div>

          <div className="lg:col-span-3">
            <div className="space-y-6">
              <div className="bg-white rounded-lg shadow-sm p-6">
                <div className="mb-6">
                  <h1 className="font-serif text-2xl text-gray-900">
                    My Orders
                  </h1>
                  <p className="text-gray-600">Track and manage your orders</p>
                </div>
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-medium text-gray-900">My Orders</h3>
                  <div className="flex items-center gap-2">
                    <Filter className="w-4 h-4 text-gray-600" />
                    <select
                      value={orderFilter}
                      onChange={(e) => {
                        const newValue = e.target.value;
                        const newCount =
                          newValue === "all"
                            ? orders.length
                            : orders.filter((o) => o.status.toLowerCase() === newValue).length;
                        trackEvent('orders_filtered', {
                          filter_type: 'status',
                          filter_value: newValue,
                          results_count: newCount,
                        });
                        setOrderFilter(newValue);
                      }}
                      className="border border-gray-300 rounded-lg px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-black"
                    >
                      <option value="all">All Orders</option>
                      <option value="pending">Pending</option>
                      <option value="processing">Processing</option>
                      <option value="shipped">Shipped</option>
                      <option value="delivered">Delivered</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>
                </div>

                {loadingOrders ? (
                  <div className="flex items-center justify-center py-12">
                    <div className="w-8 h-8 border-4 border-gray-200 border-t-black rounded-full animate-spin"></div>
                  </div>
                ) : filteredOrders.length === 0 ? (
                  <div className="text-center py-12">
                    <Package className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">
                      No orders found
                    </h3>
                    <p className="text-gray-600">
                      {orderFilter === "all"
                        ? "You haven't placed any orders yet."
                        : `No ${orderFilter} orders found.`}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filteredOrders.map((order) => (
                      <div
                        key={order.id}
                        className="border border-gray-200 rounded-lg p-4 hover:border-gray-300 transition-colors"
                      >
                        <div className="flex items-center justify-between mb-3">
                          <div>
                            <h4 className="font-medium text-gray-900">
                              {order.reference_number}
                            </h4>
                            <p className="text-sm text-gray-600">
                              Ordered on {formatDate(order.created_at)}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-medium text-gray-900 flex items-center gap-1">
                              <img
                                src="/ed.png"
                                className="w-[16px] inline-block"
                                alt=""
                              />
                              {Number(order.total_amount).toLocaleString()}
                            </p>
                            <div
                              className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}
                            >
                              {getStatusIcon(order.status)}
                              <span className="ml-1 capitalize">
                                {order.status}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="text-sm text-gray-600">
                              {order.order_items?.length || 0} item(s)
                            </span>
                            {order.order_items &&
                              order.order_items.length > 0 && (
                                <span className="text-sm text-gray-400">•</span>
                              )}
                            {order.order_items?.[0] && (
                              <span className="text-sm text-gray-600">
                                {order.order_items[0].product_name}
                                {order.order_items.length > 1 &&
                                  ` +${order.order_items.length - 1} more`}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            {isOrderCancellable(order) && (
                              <button
                                onClick={() => handleCancelOrder(order)}
                                className="flex items-center gap-1 px-3 py-1 text-sm text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors"
                              >
                                <XCircle className="w-4 h-4" />
                                Cancel
                              </button>
                            )}
                            <button
                              onClick={() => generateInvoicePDF(order)}
                              disabled={
                                downloadingInvoice === order.reference_number
                              }
                              className="flex items-center gap-1 px-3 py-1 text-sm text-gray-700 hover:text-black border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              {downloadingInvoice === order.reference_number ? (
                                <div className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" />
                              ) : (
                                <Download className="w-4 h-4" />
                              )}
                              Invoice
                            </button>
                            <button
                              onClick={() => handleViewOrderDetails(order)}
                              disabled={
                                loadingOrderDetails === order.reference_number
                              }
                              className="flex items-center gap-1 text-sm text-black hover:underline disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              {loadingOrderDetails ===
                              order.reference_number ? (
                                <div className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" />
                              ) : (
                                <Eye className="w-4 h-4" />
                              )}
                              View Details
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <OrderDetailsModal />

      {/* Toast Notifications */}
      <Toaster />

      {/* Cancellation Modal */}
      {showCancelModal && orderToCancel && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-6 h-6 text-red-600" />
                <h2 className="text-xl font-semibold">Cancel Order</h2>
              </div>
              <button
                onClick={() => setShowCancelModal(false)}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                disabled={cancellingOrder}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Order Details Summary */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="font-semibold mb-3">Order Information</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Order Number:</span>
                    <span className="font-medium">
                      {orderToCancel.reference_number}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Order Date:</span>
                    <span className="font-medium">
                      {formatDate(orderToCancel.created_at)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Total Amount:</span>
                    <span className="font-medium flex items-center gap-1">
                      <img
                        src="/ed.png"
                        className="w-[16px] inline-block"
                        alt=""
                      />
                      {Number(orderToCancel.total_amount).toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Status:</span>
                    <span
                      className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(orderToCancel.status)}`}
                    >
                      {getStatusIcon(orderToCancel.status)}
                      <span className="ml-1 capitalize">
                        {orderToCancel.status}
                      </span>
                    </span>
                  </div>
                </div>
              </div>

              {/* Order Items */}
              <div>
                <h3 className="font-semibold mb-3">Items in this order</h3>
                <div className="space-y-2">
                  {orderToCancel.order_items?.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg"
                    >
                      {item.product_image && (
                        <img
                          src={item.product_image}
                          alt={item.product_name}
                          className="w-12 h-12 object-cover rounded"
                        />
                      )}
                      <div className="flex-1">
                        <p className="font-medium text-sm">
                          {item.product_name}
                        </p>
                        <p className="text-xs text-gray-600">
                          Qty: {item.quantity}
                        </p>
                      </div>
                      <p className="text-sm font-medium flex items-center gap-1">
                        <img
                          src="/ed.png"
                          className="w-[14px] inline-block"
                          alt=""
                        />
                        {Number(item.total_price).toLocaleString()}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Warning Message */}
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <div className="flex gap-3">
                  <AlertTriangle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                  <div className="text-sm">
                    <p className="font-semibold text-yellow-900 mb-1">
                      Important Information
                    </p>
                    <ul className="text-yellow-800 space-y-1 list-disc list-inside">
                      <li>This action cannot be undone</li>
                      <li>
                        A full refund will be processed to your original payment
                        method
                      </li>
                      <li>
                        Refunds typically take 5-10 business days to appear in
                        your account
                      </li>
                      <li>
                        You will receive a confirmation email once the refund is
                        processed
                      </li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* Cancellation Reason */}
              <div>
                <label
                  htmlFor="cancelReason"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Reason for Cancellation{" "}
                  <span className="text-red-500">*</span>
                </label>
                <textarea
                  id="cancelReason"
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  placeholder="Please tell us why you're cancelling this order..."
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent resize-none"
                  rows={4}
                  disabled={cancellingOrder}
                  maxLength={500}
                />
                <p className="text-xs text-gray-500 mt-1">
                  {cancelReason.length}/500 characters
                </p>
              </div>

              {/* Error Message */}
              {cancelError && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <div className="flex gap-3">
                    <XCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
                    <p className="text-sm text-red-800">{cancelError}</p>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex gap-3 pt-4">
                <button
                  onClick={() => setShowCancelModal(false)}
                  disabled={cancellingOrder}
                  className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Keep Order
                </button>
                <button
                  onClick={confirmCancelOrder}
                  disabled={cancellingOrder || !cancelReason.trim()}
                  className="flex-1 px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {cancellingOrder ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Cancelling...
                    </>
                  ) : (
                    <>
                      <XCircle className="w-5 h-5" />
                      Confirm Cancellation
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
