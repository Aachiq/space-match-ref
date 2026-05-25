"use client";
import { useState, useEffect, useRef, JSX, Suspense } from "react";
import Logo from "./Logo";
import {
  Heart,
  ShoppingCart,
  User,
  Search,
  Menu,
  X,
  LogOut,
  Loader2,
  Bell,
  ChevronDown,
} from "lucide-react";
import { useCart } from "../../contexts/CartContext";
import { useWishlist } from "../../contexts/WishlistContext";
import { useAuth } from "../../contexts/AuthContext";
import CartDrawer from "../cart/CartDrawer";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { kebab } from "@/utils/helpers";
import Image from "next/image";
import { getNotificationsService } from "@/services/notification.service";
import { trackEvent, resetUser } from "@/lib/analytics";
import SearchDrawer from "../home/SearchDrawer";

interface Notification {
  id: string;
  message: string;
  consultation_id?: string;
  message_id: string;
  is_read: boolean;
  created_at: string;
}

// Helper function to format notification message
const formatNotificationMessage = (raw: string): JSX.Element => {
  try {
    const { sender_name, message } = JSON.parse(raw);
    const display = message.length > 10 ? `${message.slice(0, 10)}…` : message;
    return (
      <>
        <span className="font-semibold text-gray-900">{sender_name}</span>
        <span className="text-gray-600"> sent a message: </span>
        <span className="font-semibold text-gray-800">{display}</span>
      </>
    );
  } catch {
    return <>{raw}</>;
  }
};

const roomTabs = {
  "living-room": {
    title: "Living Room",
    shopAllLink: "/category/living-room",
    items: [
      "Sofas & Sectionals",
      "Armchairs & Accent Chairs",
      "Coffee Tables",
      "Side Tables",
      "Console Tables",
      "TV Units & Media Consoles",
      "Bookcases & Shelving",
      "Cabinets & Storage Units",
      "Room Dividers",
      "Nursery & Kids Furniture",
      "Chandeliers",
      "Pendant Lights",
      "Flush & Semi-Flush Mounts",
      "Wall Sconces",
      "Sitting Ball",
      "Picture Lights",
      "Table Lamps",
      "Floor Lamps",
      "Wall Art & Paintings",
      "Mirrors",
      "Clocks",
      "Sculptures & Figurines",
      "Vases & Bowls",
      "Decorative Trays",
      "Candles & Holders",
      "Artificial Plants & Planters",
      "Cushions & Throws",
      "Rugs",
      "Curtains & Blinds",
      "Room Fragrance & Diffusers",
      "Tabletop Decor",
      "Books & Magazines",
      "Planters & Pots",
    ].map((name) => ({ name, link: `/category/living-room/${kebab(name)}` })),
    suggestedSubCategories: [
      {
        id: 1,
        name: "Sofas & Sectionals",
        image: "/navbar/Living Room/living_room_1.webp",
        link: "/category/living-room/sofas-sectionals",
      },
      {
        id: 2,
        name: "Coffee Tables",
        image: "/navbar/Living Room/living_room_2.webp",
        link: "/category/living-room/coffee-tables",
      },
    ],
  },
  bedroom: {
    title: "Bedroom",
    shopAllLink: "/category/bedroom",
    items: [
      "Side Tables",
      "Beds",
      "Nightstands",
      "Dressers & Chests",
      "Wardrobes & Closets",
      "Vanity Tables & Mirrors",
      "Table Lamps",
      "Floor Lamps",
      "Desk Lamps",
      "Wall Art & Paintings",
      "Mirrors",
      "Candles & Holders",
      "Cushions & Throws",
      "Rugs",
      "Sitting Ball",
      "Curtains & Blinds",
      "Room Fragrance & Diffusers",
      "Sheets",
      "Duvets & Covers",
      "Pillows",
      "Mattress Protection",
      "Bedcovers & Quilts",
      "Throws & Blankets",
      "Cushions",
    ].map((name) => ({ name, link: `/category/bedroom/${kebab(name)}` })),
    suggestedSubCategories: [
      {
        id: 1,
        name: "Side Tables",
        image: "/navbar/Bedroom/bedroom_1.webp",
        link: "/category/bedroom/side-tables",
      },
      {
        id: 2,
        name: "Beds",
        image: "/navbar/Bedroom/bedroom_2.webp",
        link: "/category/bedroom/beds",
      },
    ],
  },
  "dining-room": {
    title: "Dining Room",
    shopAllLink: "/category/dining-room",
    items: [
      "Console Tables",
      "Dining Tables",
      "Dining Chairs & Benches",
      "Bar Stools",
      "Chandeliers",
      "Pendant Lights",
      "Wall Sconces",
      "Wall Art & Paintings",
      "Mirrors",
      "Clocks",
      "Sculptures & Figurines",
      "Vases & Bowls",
      "Decorative Trays",
      "Candles & Holders",
      "Rugs",
      "Curtains & Blinds",
      "Tabletop Decor",
    ].map((name) => ({ name, link: `/category/dining-room/${kebab(name)}` })),
    suggestedSubCategories: [
      {
        id: 1,
        name: "Dining Tables",
        image: "/navbar/Dining Room/dinning_room_1.webp",
        link: "/category/dining-room/dining-tables",
      },
      {
        id: 2,
        name: "Console Tables",
        image: "/navbar/Dining Room/dinning_room_2.webp",
        link: "/category/dining-room/console-tables",
      },
    ],
  },
  office: {
    title: "Office",
    shopAllLink: "/category/office",
    items: [
      "Bookcases & Shelving",
      "Cabinets & Storage Units",
      "Office Desks",
      "Office Chairs",
      "Room Dividers",
      "Track & Rail Lighting",
      "Recessed Lighting",
      "Table Lamps",
      "Desk Lamps",
      "Wall Art & Paintings",
      "Curtains & Blinds",
      "Home Office Accessories",
      "Books & Magazines",
      "Sitting Ball",
    ].map((name) => ({ name, link: `/category/office/${kebab(name)}` })),
    suggestedSubCategories: [
      {
        id: 1,
        name: "Office Desks",
        image: "/navbar/Office/office_1.webp",
        link: "/category/office/office-desks",
      },
      {
        id: 2,
        name: "Office Chairs",
        image: "/navbar/Office/office_2.webp",
        link: "/category/office/office-chairs",
      },
    ],
  },
  kitchen: {
    title: "Kitchen",
    shopAllLink: "/category/kitchen",
    items: [
      "Bar Stools",
      "Kitchen Appliances",
      "Small Appliances",
      "Pendant Lights",
      "Flush & Semi-Flush Mounts",
      "Track & Rail Lighting",
      "Recessed Lighting",
      "Decorative Trays",
      "Kitchenware",
      "Tableware",
      "Drinkware",
      "Dining Accessories",
      "Kitchen Linen",
    ].map((name) => ({ name, link: `/category/kitchen/${kebab(name)}` })),
    suggestedSubCategories: [
      {
        id: 1,
        name: "Bar Stools",
        image: "/navbar/Kitchen/kitchen_1.webp",
        link: "/category/kitchen/bar-stools",
      },
      {
        id: 2,
        name: "Small Appliances",
        image: "/navbar/Kitchen/kitchen_2.webp",
        link: "/category/kitchen/small-appliances",
      },
    ],
  },
  entryway: {
    title: "Entryway",
    shopAllLink: "/category/entryway",
    items: [
      "Console Tables",
      "Entryway Benches & Shoe Racks",
      "Wall Sconces",
      "Wall Art & Paintings",
      "Mirrors",
      "Clocks",
      "Vases & Bowls",
      "Artificial Plants & Planters",
      "Planters & Pots",
      "Room Fragrance & Diffusers",
    ].map((name) => ({ name, link: `/category/entryway/${kebab(name)}` })),
    suggestedSubCategories: [
      {
        id: 1,
        name: "Console Tables",
        image: "/navbar/Entryway/entryway_1.webp",
        link: "/category/entryway/console-tables",
      },
      {
        id: 2,
        name: "Entryway Benches",
        image: "/navbar/Entryway/entryway_2.webp",
        link: "/category/entryway/entryway-benches-shoe-racks",
      },
    ],
  },
  outdoor: {
    title: "Outdoor",
    shopAllLink: "/category/outdoor",
    items: [
      "Outdoor Lighting",
      "Artificial Plants & Planters",
      "Cushions & Throws",
      "Rugs",
      "Outdoor Sofas & Lounge Chairs",
      "Outdoor Dining Tables",
      "Outdoor Dining Chairs",
      "Hammocks & Swings",
      "Daybeds & Sun Loungers",
      "Patio Umbrellas",
      "Fire Pits & Heaters",
      "Outdoor Rugs",
      "Garden Storage",
      "Planters & Pots",
      "BBQs & Grills",
      "Outdoor Cushions",
      "Outdoor Accessories & Covers",
    ].map((name) => ({ name, link: `/category/outdoor/${kebab(name)}` })),
    suggestedSubCategories: [
      {
        id: 1,
        name: "Outdoor Sofas",
        image: "/navbar/Outdoor/outdoor_1.webp",
        link: "/category/outdoor/outdoor-sofas-lounge-chairs",
      },
      {
        id: 2,
        name: "Daybeds & Loungers",
        image: "/navbar/Outdoor/outdoor_2.webp",
        link: "/category/outdoor/daybeds-sun-loungers",
      },
    ],
  },
  toilet: {
    title: "Toilet",
    shopAllLink: "/category/toilet",
    items: [
      "Vanity Units",
      "Mirrors",
      "Wall Cabinets & Storage",
      "Towel Racks & Holders",
      "Bathroom Shelving",
      "Lighting Fixtures",
      "Wall Sconces",
      "Shower Accessories",
      "Soap Dispensers & Holders",
      "Toilet Paper Holders",
      "Bathroom Rugs",
      "Candles & Holders",
      "Decorative Trays",
      "Vases & Bowls",
      "Artificial Plants & Planters",
      "Wall Art & Paintings",
      "Room Fragrance & Diffusers",
      "Towels & Bath Linen",
      "Bathroom Accessories",
      "Toilet Accessories",
      "Bathroom Storage",
      "Bathroom Mirrors",
      "Bathroom Decor",
    ].map((name) => ({ name, link: `/category/toilet/${kebab(name)}` })),
    suggestedSubCategories: [
      {
        id: 1,
        name: "Vanity Units",
        image: "/navbar/Toilet/toilet_1.webp",
        link: "/category/toilet/vanity-units",
      },
      {
        id: 2,
        name: "Mirrors",
        image: "/navbar/Toilet/toilet_2.webp",
        link: "/category/toilet/mirrors",
      },
    ],
  },
};

const GROUP_ORDER = [
  "Furniture",
  "Appliances",
  "Lighting",
  "Decor & Accessories",
  "Outdoor",
  "Bedding",
  "Kitchen & Dining",
  "Bathroom",
] as const;

const subcategoryGroups: Record<string, string> = {
  "Sofas & Sectionals": "Furniture",
  "Armchairs & Accent Chairs": "Furniture",
  "Coffee Tables": "Furniture",
  "Side Tables": "Furniture",
  "Console Tables": "Furniture",
  "TV Units & Media Consoles": "Furniture",
  "Bookcases & Shelving": "Furniture",
  "Cabinets & Storage Units": "Furniture",
  "Room Dividers": "Furniture",
  "Nursery & Kids Furniture": "Furniture",
  "Beds": "Furniture",
  "Nightstands": "Furniture",
  "Dressers & Chests": "Furniture",
  "Wardrobes & Closets": "Furniture",
  "Vanity Tables & Mirrors": "Furniture",
  "Office Desks": "Furniture",
  "Office Chairs": "Furniture",
  "Entryway Benches & Shoe Racks": "Furniture",
  "Sitting Ball": "Furniture",
  "Kitchen Appliances": "Appliances",
  "Small Appliances": "Appliances",
  "Chandeliers": "Lighting",
  "Pendant Lights": "Lighting",
  "Flush & Semi-Flush Mounts": "Lighting",
  "Wall Sconces": "Lighting",
  "Picture Lights": "Lighting",
  "Table Lamps": "Lighting",
  "Floor Lamps": "Lighting",
  "Desk Lamps": "Lighting",
  "Track & Rail Lighting": "Lighting",
  "Recessed Lighting": "Lighting",
  "Lighting Fixtures": "Lighting",
  "Outdoor Lighting": "Lighting",
  "Wall Art & Paintings": "Decor & Accessories",
  "Mirrors": "Decor & Accessories",
  "Clocks": "Decor & Accessories",
  "Sculptures & Figurines": "Decor & Accessories",
  "Vases & Bowls": "Decor & Accessories",
  "Decorative Trays": "Decor & Accessories",
  "Candles & Holders": "Decor & Accessories",
  "Artificial Plants & Planters": "Decor & Accessories",
  "Cushions & Throws": "Decor & Accessories",
  "Rugs": "Decor & Accessories",
  "Curtains & Blinds": "Decor & Accessories",
  "Room Fragrance & Diffusers": "Decor & Accessories",
  "Tabletop Decor": "Decor & Accessories",
  "Books & Magazines": "Decor & Accessories",
  "Planters & Pots": "Decor & Accessories",
  "Home Office Accessories": "Decor & Accessories",
  "Outdoor Sofas & Lounge Chairs": "Outdoor",
  "Outdoor Dining Tables": "Outdoor",
  "Outdoor Dining Chairs": "Outdoor",
  "Hammocks & Swings": "Outdoor",
  "Daybeds & Sun Loungers": "Outdoor",
  "Patio Umbrellas": "Outdoor",
  "Fire Pits & Heaters": "Outdoor",
  "Outdoor Rugs": "Outdoor",
  "Garden Storage": "Outdoor",
  "BBQs & Grills": "Outdoor",
  "Outdoor Cushions": "Outdoor",
  "Outdoor Accessories & Covers": "Outdoor",
  "Sheets": "Bedding",
  "Duvets & Covers": "Bedding",
  "Pillows": "Bedding",
  "Mattress Protection": "Bedding",
  "Bedcovers & Quilts": "Bedding",
  "Throws & Blankets": "Bedding",
  "Cushions": "Bedding",
  "Dining Tables": "Kitchen & Dining",
  "Dining Chairs & Benches": "Kitchen & Dining",
  "Bar Stools": "Kitchen & Dining",
  "Vanity Units": "Bathroom",
  "Wall Cabinets & Storage": "Bathroom",
  "Towel Racks & Holders": "Bathroom",
  "Bathroom Shelving": "Bathroom",
  "Shower Accessories": "Bathroom",
  "Soap Dispensers & Holders": "Bathroom",
  "Toilet Paper Holders": "Bathroom",
  "Bathroom Rugs": "Bathroom",
};

export default function NavBar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [activeFurnitureTab, setActiveFurnitureTab] =
    useState<string>("bedroom");
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [hoverTimeout, setHoverTimeout] = useState<NodeJS.Timeout | null>(null);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);
  const routerClient = useRouter();

  const dropdownRef = useRef<HTMLDivElement>(null);
  const cartDrawerRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const [headerHeight, setHeaderHeight] = useState(0);

  const { cart } = useCart();
  const { wishlist } = useWishlist();
  const { user, isAuthenticated, loading: authLoading, signOut } = useAuth();
  // Spinner shows only while AuthContext is still doing its initial check
  const isAuthLoading = authLoading || isSigningOut;

  const notifDropdownRef = useRef<HTMLDivElement>(null);
  const [isMobileMoreOpen, setIsMobileMoreOpen] = useState(false);
  const [isMobileShopOpen, setIsMobileShopOpen] = useState(false);
  const [activeMobileRoom, setActiveMobileRoom] = useState<string | null>(null);
  const [mobileSearchQuery, setMobileSearchQuery] = useState("");
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      // user menu
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setShowUserMenu(false);
      }
      // cart drawer
      if (
        cartDrawerRef.current &&
        !cartDrawerRef.current.contains(event.target as Node)
      ) {
        setIsCartOpen(false);
      }
      // notifications dropdown
      if (
        notifDropdownRef.current &&
        !notifDropdownRef.current.contains(event.target as Node)
      ) {
        setShowNotifications(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Add useEffect for notifications
  useEffect(() => {
    if (user?.id) {
      fetchNotifications();

      const interval = setInterval(fetchNotifications, 30000);
      return () => clearInterval(interval);
    }
  }, [
    user?.id,
    // isConnected, socket
  ]);

  // Add fetchNotifications function
  const fetchNotifications = async () => {
    const token = localStorage.getItem("access_token");

    if (!user?.id || !token) return;

    const response = await getNotificationsService({ user, token });
    const result = await response?.json();

    if (response?.ok) {
      setNotifications(result.data || []);
      setUnreadNotifications(result.data?.length || 0);
    } else {
      console.error("Error fetching notifications:", result.error);
    }
  };

  // Add markAsRead function
  const markAsRead = async (id: string) => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/notifications`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("access_token")}`,
          },
          body: JSON.stringify({ id, userId: user?.id }),
        },
      );

      if (response.ok) {
        trackEvent("notification_opened", { notification_id: id });
        setNotifications((prev) => prev.filter((n) => n.id !== id));
        setUnreadNotifications((prev) => prev - 1);
        return true;
      } else {
        console.error(
          "Error marking as read - Response not OK:",
          response.status,
        );
        return false;
      }
    } catch (error) {
      console.error("Error marking as read:", error);
      return false;
    }
  };

  // Add markAllAsRead function
  const markAllAsRead = async () => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/notifications`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("access_token")}`,
          },
          body: JSON.stringify({ all: true, userId: user?.id }),
        },
      );

      if (response.ok) {
        trackEvent("notifications_all_read", { count: notifications.length });
        setNotifications([]);
        setUnreadNotifications(0);
      } else {
        console.error("Error marking all as read");
      }
    } catch (error) {
      console.error("Error marking all as read:", error);
    }
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setShowUserMenu(false);
      }
      if (
        cartDrawerRef.current &&
        !cartDrawerRef.current.contains(event.target as Node)
      ) {
        setIsCartOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    const updateHeaderHeight = () => {
      if (headerRef.current) {
        setHeaderHeight(headerRef.current.offsetHeight);
      }
    };
    updateHeaderHeight();
    const observer = new ResizeObserver(updateHeaderHeight);
    if (headerRef.current) observer.observe(headerRef.current);
    return () => observer.disconnect();
  }, []);

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);

  const handleCategoryHover = (category: string) => {
    if (hoverTimeout) {
      clearTimeout(hoverTimeout);
    }
    setActiveCategory(category);
  };

  const handleCategoryLeave = () => {
    const timeout = setTimeout(() => {
      setActiveCategory(null);
    }, 300);
    setHoverTimeout(timeout);
  };

  const handleDropdownEnter = () => {
    if (hoverTimeout) {
      clearTimeout(hoverTimeout);
      setHoverTimeout(null);
    }
  };

  const handleDropdownLeave = () => {
    const timeout = setTimeout(() => {
      setActiveCategory(null);
    }, 200);
    setHoverTimeout(timeout);
  };

  const closeDropdown = () => {
    if (hoverTimeout) {
      clearTimeout(hoverTimeout);
      setHoverTimeout(null);
    }
    setActiveCategory(null);
  };

  const handleSignOut = async () => {
    try {
      setIsSigningOut(true);
      const res = await signOut();

      trackEvent("user_signed_out");
      resetUser();
      // @ts-ignore
      if (res?.ok) {
        routerClient.push("/signin");
      }
      setShowUserMenu(false);
    } catch (error) {
      console.error("Sign out error:", error);
    } finally {
      setIsSigningOut(false);
    }
  };

  // Loading spinner component
  const UserLoadingSpinner = () => (
    <div className="icon-button-minimal h-10 w-10 flex items-center justify-center">
      <Loader2 size={18} className="animate-spin text-gray-400" />
    </div>
  );

  const UserDropdown = () => (
    <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-100 py-2 z-50">
      <div className="px-4 py-2 border-b border-gray-100">
        <p className="text-sm font-medium text-gray-900">
          {user?.user_metadata?.first_name} {user?.user_metadata?.last_name}
        </p>
        <p className="text-xs text-gray-500">{user?.email}</p>
      </div>
      <Link
        href="/dashboard"
        className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
        onClick={() => setShowUserMenu(false)}
      >
        <User className="w-4 h-4 inline mr-2" />
        Dashboard
      </Link>

      <hr className="my-2" />
      <button
        onClick={handleSignOut}
        disabled={isSigningOut}
        className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
      >
        {isSigningOut ? (
          <Loader2 className="w-4 h-4 inline mr-2 animate-spin" />
        ) : (
          <LogOut className="w-4 h-4 inline mr-2" />
        )}
        Sign Out
      </button>
    </div>
  );

  const MobileUserSection = () => (
    <div className="border-t border-gray-100 pt-6">
      {isAuthLoading ? (
        <div className="px-3 py-4 flex items-center justify-center">
          <Loader2 size={16} className="animate-spin text-gray-400" />
          <span className="ml-2 text-sm text-gray-500">Loading user...</span>
        </div>
      ) : isAuthenticated ? (
        <div className="space-y-3">
          <div className="px-3 py-2 bg-gray-50 rounded-lg">
            <p className="text-sm font-medium text-gray-900">
              {user?.user_metadata?.first_name} {user?.user_metadata?.last_name}
            </p>
            <p className="text-xs text-gray-500">{user?.email}</p>
          </div>
          <Link
            href="/dashboard"
            className="mobile-nav-item flex items-center"
            onClick={toggleMenu}
          >
            <User size={16} className="mr-2 text-gray-400" />
            Dashboard
          </Link>
          <Link
            href="/dashboard/wishlist"
            className="mobile-nav-item flex items-center"
            onClick={toggleMenu}
          >
            <Heart size={16} className="mr-2 text-gray-400" />
            Wishlist
            {wishlist.itemCount > 0 && (
              <span className="ml-2 w-5 h-5 bg-black text-white text-xs rounded-full flex items-center justify-center font-medium">
                {wishlist.itemCount > 99 ? "99+" : wishlist.itemCount}
              </span>
            )}
          </Link>
          <button
            onClick={() => {
              handleSignOut();
              toggleMenu();
            }}
            disabled={isSigningOut}
            className="mobile-nav-subitem flex items-center w-full text-left text-red-600 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSigningOut ? (
              <Loader2 size={16} className="mr-2 animate-spin" />
            ) : (
              <LogOut size={16} className="mr-2" />
            )}
            Sign Out
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          <Link
            href="/signin"
            className="mobile-nav-item flex items-center"
            onClick={toggleMenu}
          >
            <User size={16} className="mr-2 text-gray-400" />
            Sign In
          </Link>
          <Link
            href="/signup"
            className="mobile-nav-subitem"
            onClick={toggleMenu}
          >
            Create Account
          </Link>
        </div>
      )}
    </div>
  );

  useEffect(() => {
    setActiveFurnitureTab("living-room");
  }, []);

  return (
    <>
      <header
        ref={headerRef}
        className="sticky top-0 z-50 bg-white border-b border-gray-100 overflow-x-clip"
      >
        {/* Top banner */}
        <div className="bg-black text-white py-2">
          <div className="container-custom text-center">
            <p className="text-xs font-medium tracking-wider uppercase">
              Free shipping on orders over{" "}
              <Image
                width={20}
                height={20}
                src="/ed.png"
                className="w-[20px] inline-block"
                alt=""
              />{" "}
              500
            </p>
          </div>
        </div>

        {/* Main navigation */}
        <div className="py-4">
          <div className="px-3 nav:px-8">
            <div className="flex items-center justify-between">
              {/* Mobile menu button */}
              <div className="flex items-center nav:hidden">
                <button
                  className="p-2 text-gray-600 hover:text-black transition-colors duration-200"
                  onClick={toggleMenu}
                >
                  {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
                </button>
              </div>

              {/* Logo */}
              <div className="flex-1 nav:flex-none nav:mr-10">
                <Link
                  href="/"
                  onClick={() =>
                    trackEvent("logo_clicked", { location: "header" })
                  }
                  className="flex justify-center nav:justify-start"
                >
                  <Logo className="h-8 md:h-9 w-auto" />
                </Link>
              </div>

              {/* Desktop navigation - Minimal */}
              <nav className="hidden nav:flex items-center justify-center gap-3 nav:gap-5 flex-1">
                {/* FURNITURE Menu - Horizontal Tab Style */}
                <div
                  className="relative nav-link-minimal group"
                  onMouseEnter={() => handleCategoryHover("furniture")}
                  onMouseLeave={handleCategoryLeave}
                >
                  <div className="flex items-center space-x-1 cursor-pointer">
                    <Link href="/category/all" className="cursor-pointer">
                      SHOP
                    </Link>
                    <ChevronDown
                      size={14}
                      className="group-hover:rotate-180 transition-transform duration-300"
                    />
                  </div>
                  {activeCategory === "furniture" && (
                    <div
                      className="fixed left-0 w-screen bg-white shadow-lg border border-gray-100 z-50"
                      style={{ top: headerHeight }}
                      onMouseEnter={handleDropdownEnter}
                      onMouseLeave={handleDropdownLeave}
                    >
                      {/* Horizontal tab bar */}
                      <div className="border-b border-gray-200">
                        <div className="flex space-x-8 px-8 pt-6">
                          {Object.keys(roomTabs).map((key) => (
                            <button
                              key={key}
                              onClick={() => setActiveFurnitureTab(key)}
                              className={`pb-4 text-sm font-medium transition-colors ${activeFurnitureTab === key
                                  ? "text-gray-900 border-b-2 border-[#d6ac60]"
                                  : "text-gray-600 hover:text-gray-900"
                                }`}
                            >
                              {roomTabs[key as keyof typeof roomTabs].title}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Grouped subcategories + single featured image */}
                      <div className="p-7 relative">
                        <div className="flex gap-8">
                          {/* Grouped columns */}
                          <div className="flex flex-wrap gap-x-8 gap-y-6">
                            {GROUP_ORDER.map((group) => {
                              const groupItems = roomTabs[
                                activeFurnitureTab as keyof typeof roomTabs
                              ].items.filter(
                                ({ name }) => subcategoryGroups[name] === group
                              );
                              if (!groupItems.length) return null;
                              return (
                                <div key={group} className="min-w-[130px]">
                                  <p className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">
                                    {group}
                                  </p>
                                  <ul className="space-y-0.5">
                                    {groupItems.map(({ name, link }) => (
                                      <li key={name}>
                                        <Link
                                          href={link}
                                          onClick={closeDropdown}
                                          className="block text-sm text-gray-700 hover:text-[#d6ac60] hover:underline transition-colors py-0.5 capitalize"
                                        >
                                          {name}
                                        </Link>
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              );
                            })}
                          </div>

                          {/* Single featured image */}
                          <div className="flex-1 flex flex-col items-center justify-center">
                            <Link
                              href={
                                roomTabs[
                                  activeFurnitureTab as keyof typeof roomTabs
                                ].suggestedSubCategories[0].link
                              }
                              onClick={closeDropdown}
                              className="block text-gray-700 hover:text-[#d6ac60] transition-colors capitalize"
                            >
                              <Image
                                width={420}
                                height={300}
                                src={
                                  roomTabs[
                                    activeFurnitureTab as keyof typeof roomTabs
                                  ].suggestedSubCategories[0].image
                                }
                                alt="Spacematch"
                                className="rounded-md object-cover max-w-full h-auto"
                              />
                              <p className="text-center text-gray-700 hover:text-[#d6ac60] hover:underline transition-colors py-2 text-sm">
                                {
                                  roomTabs[
                                    activeFurnitureTab as keyof typeof roomTabs
                                  ].suggestedSubCategories[0].name
                                }
                              </p>
                            </Link>
                          </div>
                        </div>
                        <Link
                          href={
                            roomTabs[
                              activeFurnitureTab as keyof typeof roomTabs
                            ].shopAllLink
                          }
                          onClick={closeDropdown}
                          className="absolute top-5 right-7 text-sm text-gray-600 hover:text-black transition-colors underline"
                        >
                          Shop All
                        </Link>
                      </div>
                    </div>
                  )}
                </div>

                <Link
                  href="/virtual-stores"
                  onClick={() =>
                    trackEvent("nav_link_clicked", {
                      link_text: "Virtual Stores",
                      link_url: "/virtual-stores",
                    })
                  }
                  className="nav-link-minimal whitespace-nowrap"
                >
                  Virtual Stores
                </Link>

                <Link
                  href="/projects"
                  onClick={() =>
                    trackEvent("nav_link_clicked", {
                      link_text: "Custom Projects",
                      link_url: "/projects",
                    })
                  }
                  className="nav-link-minimal whitespace-nowrap"
                >
                  Custom Projects
                </Link>

                <Link
                  href="/smart-ai-design"
                  onClick={() =>
                    trackEvent("nav_link_clicked", {
                      link_text: "Smart AI Design",
                      link_url: "/smart-ai-design",
                    })
                  }
                  className="nav-link-minimal flex items-center whitespace-nowrap"
                >
                  Smart AI Design
                </Link>
                <Link
                  href="/become-a-partner"
                  onClick={() =>
                    trackEvent("nav_link_clicked", {
                      link_text: "Become a Partner",
                      link_url: "/become-a-partner",
                    })
                  }
                  className="nav-link-minimal flex items-center whitespace-nowrap"
                >
                  Become a Partner
                </Link>
                
                {/* More dropDown */}
                <div
                  className="relative nav-link-minimal"
                  onMouseEnter={() => handleCategoryHover("more")}
                  onMouseLeave={handleCategoryLeave}
                >
                  <div className="flex items-center space-x-1 cursor-pointer">
                    <span>MORE</span>
                    <ChevronDown
                      size={14}
                      className="group-hover:rotate-180 transition-transform duration-300"
                    />
                  </div>

                  {activeCategory === "more" && (
                    <div
                      className="absolute left-0 mt-6 w-56 bg-white shadow-lg border border-gray-100 z-50"
                      onMouseEnter={handleDropdownEnter}
                      onMouseLeave={handleDropdownLeave}
                    >
                      <div className="py-3">
                        <Link
                          href="/about-us"
                          className="block px-6 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-black transition-colors capitalize"
                        >
                          About Us
                        </Link>

                        <Link
                          href="/interior-designers"
                          className="block px-6 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-black transition-colors capitalize"
                        >
                          Interior Designers
                        </Link>

                        <Link
                          href="/blogs"
                          className="block px-6 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-black transition-colors capitalize"
                        >
                          Blogs
                        </Link>

                        <Link
                          href="/contact"
                          className="block px-6 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-black transition-colors capitalize"
                        >
                          Contact Us
                        </Link>
                      </div>
                    </div>
                  )}
                </div>

              </nav>

              {/* Right side actions */}
              <div className="flex items-center space-x-1 nav:space-x-2">
                <button
                  onClick={() => setIsSearchOpen(!isSearchOpen)}
                  className="icon-button-minimal hidden nav:inline-flex"
                >
                  <Search size={18} />
                </button>

                <Link
                  href={
                    isAuthenticated
                      ? "/dashboard/wishlist"
                      : "/signin?redirect_to=/dashboard/wishlist"
                  }
                  className="icon-button-minimal relative hidden nav:inline-flex"
                >
                  <Heart size={18} />
                  {isAuthenticated && wishlist.itemCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-black text-white text-xs rounded-full flex items-center justify-center font-medium">
                      {wishlist.itemCount > 99 ? "99+" : wishlist.itemCount}
                    </span>
                  )}
                </Link>

                <div className="relative h-10 min-w-[40px] flex items-center justify-center">
                  {isAuthLoading ? (
                    <UserLoadingSpinner />
                  ) : isAuthenticated ? (
                    <button
                      onClick={() => setShowUserMenu(!showUserMenu)}
                      className="icon-button-minimal flex items-center space-x-1"
                    >
                      <User size={18} />
                      {user?.user_metadata?.first_name && (
                        <span className="hidden md:block text-sm font-medium">
                          {user.user_metadata.first_name}
                        </span>
                      )}
                    </button>
                  ) : (
                    <Link href="/signin" className="icon-button-minimal">
                      <User size={18} />
                    </Link>
                  )}

                  {showUserMenu && isAuthenticated && !isAuthLoading && (
                    <div ref={dropdownRef}>
                      <UserDropdown />
                    </div>
                  )}
                </div>

                <button
                  onClick={() => {
                    trackEvent("cart_opened", { item_count: cart.itemCount });
                    setIsCartOpen(true);
                  }}
                  className="icon-button-minimal relative"
                >
                  <ShoppingCart size={18} />
                  {cart.itemCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-black text-white text-xs rounded-full flex items-center justify-center font-medium">
                      {cart.itemCount > 99 ? "99+" : cart.itemCount}
                    </span>
                  )}
                </button>

                {/* Notification Bell */}
                {isAuthenticated && (
                  <div className="relative" ref={notifDropdownRef}>
                    <button
                      className="icon-button-minimal relative"
                      onClick={() => setShowNotifications(!showNotifications)}
                    >
                      <Bell size={18} />
                      {unreadNotifications > 0 && (
                        <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-medium">
                          {unreadNotifications > 99
                            ? "99+"
                            : unreadNotifications}
                        </span>
                      )}
                    </button>
                    {showNotifications && (
                      <div className="absolute right-0 mt-2 w-80 bg-white shadow-lg rounded-md py-2 z-50">
                        <div className="flex justify-between items-center px-4 py-2">
                          <span className="font-medium">Notifications</span>
                          {unreadNotifications > 0 && (
                            <button
                              onClick={markAllAsRead}
                              className="text-sm text-blue-600"
                            >
                              Mark all as read
                            </button>
                          )}
                        </div>
                        <div className="max-h-64 overflow-y-auto">
                          {notifications.length === 0 ? (
                            <div className="px-4 py-2 text-center text-gray-500">
                              No new notifications
                            </div>
                          ) : (
                            notifications.map((notif) => (
                              <div
                                key={notif.id}
                                className="px-4 py-2 hover:bg-gray-100"
                              >
                                <p className="text-sm">
                                  {formatNotificationMessage(notif.message)}
                                </p>
                                <p className="text-xs text-gray-500">
                                  {new Date(notif.created_at).toLocaleString()}
                                </p>
                                <button
                                  className="text-xs text-blue-600"
                                  onClick={async (e) => {
                                    e.stopPropagation();
                                    const ok = await markAsRead(notif.id);
                                    if (ok && notif.consultation_id) {
                                      // ➜ use the column
                                      routerClient.push(
                                        `/dashboard/consultations?consultation_id=${notif.consultation_id}&message_id=${notif.message_id}`,
                                      );
                                    }
                                    setShowNotifications(false);
                                  }}
                                >
                                  Mark as read
                                </button>
                              </div>
                            ))
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Mobile menu */}
        {isMenuOpen && (
          <div className="nav:hidden bg-white border-t border-gray-100">
            <div className="py-6 px-4 space-y-6 overflow-y-auto max-h-[calc(100vh-80px)]">
              {/* Mobile Shop - Expandable with all categories */}
              <div className="space-y-1">
                <button
                  onClick={() => setIsMobileShopOpen(!isMobileShopOpen)}
                  className="mobile-nav-item flex items-center justify-between w-full"
                >
                  <Link
                    href='/category/all'
                  >
                    Shop
                  </Link>
                  <ChevronDown
                    size={16}
                    className={`transition-transform duration-300 ${isMobileShopOpen ? "rotate-180" : ""}`}
                  />
                </button>






                {isMobileShopOpen && (
                  <div className="pl-4 border-l border-gray-200 space-y-1 mt-1">
                    {Object.entries(roomTabs).map(([key, room]) => (
                      <div key={key} className="space-y-1">
                        {/* Room row: title links to Shop All, chevron expands subcategories */}
                        <div className="flex items-center justify-between">
                          <Link
                            href={room.shopAllLink}
                            className="mobile-nav-subitem flex-1"
                            onClick={toggleMenu}
                          >
                            {room.title}
                          </Link>
                          <button
                            onClick={() =>
                              setActiveMobileRoom(
                                activeMobileRoom === key ? null : key
                              )
                            }
                            className="p-2 text-gray-400 hover:text-gray-700"
                            aria-label={`Expand ${room.title}`}
                          >
                            <ChevronDown
                              size={14}
                              className={`transition-transform duration-300 ${activeMobileRoom === key ? "rotate-180" : ""}`}
                            />
                          </button>
                        </div>
                        {activeMobileRoom === key && (
                          <div className="pl-4 border-l border-gray-100 space-y-3 mt-2">
                            {GROUP_ORDER.map((group) => {
                              const groupItems = room.items.filter(
                                ({ name }) => subcategoryGroups[name] === group
                              );
                              if (!groupItems.length) return null;
                              return (
                                <div key={group}>
                                  <div className="flex items-center gap-2 mb-1.5">
                                    <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400 whitespace-nowrap">
                                      {group}
                                    </p>
                                    <div className="flex-1 h-px bg-gray-200" />
                                  </div>
                                  <div>
                                    {groupItems.map(({ name, link }) => (
                                      <Link
                                        key={name}
                                        href={link}
                                        className="block py-1 text-sm text-gray-600 hover:text-gray-900 transition-colors duration-200 font-normal"
                                        onClick={toggleMenu}
                                      >
                                        {name}
                                      </Link>
                                    ))}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <Link
                href="/virtual-stores"
                className="mobile-nav-item"
                onClick={toggleMenu}
              >
                Virtual Stores
              </Link>

              <Link
                href="/projects"
                className="mobile-nav-item flex items-center"
                onClick={toggleMenu}
              >
                Custom Projects
              </Link>

              <Link
                href="/smart-ai-design"
                className="mobile-nav-item"
                onClick={toggleMenu}
              >
                Smart AI Design
              </Link>

              <Link
                href="/become-a-partner"
                className="mobile-nav-item"
                onClick={toggleMenu}
              >
                Become a Partner
              </Link>

              {/* Mobile MOREé Dropdown */}
              <div className="space-y-1">
                <button
                  onClick={() => setIsMobileMoreOpen(!isMobileMoreOpen)}
                  className="mobile-nav-item flex items-center justify-between w-full"
                >
                  <span>More</span>
                  <ChevronDown
                    size={16}
                    className={`transition-transform duration-300 ${isMobileMoreOpen ? "rotate-180" : ""
                      }`}
                  />
                </button>

                {isMobileMoreOpen && (
                  <div className="pl-4 border-l border-gray-200 space-y-1 mt-1">
                    <Link
                      href="/about"
                      className="mobile-nav-subitem"
                      onClick={toggleMenu}
                    >
                      About Us
                    </Link>
                    <Link
                      href="/interior-designers"
                      className="mobile-nav-subitem"
                      onClick={toggleMenu}
                    >
                      Interior Designers
                    </Link>
                    <Link
                      href="/blogs"
                      className="mobile-nav-subitem"
                      onClick={toggleMenu}
                    >
                      Blogs
                    </Link>
                    <Link
                      href="/faq"
                      className="mobile-nav-subitem"
                      onClick={toggleMenu}
                    >
                      FAQ
                    </Link>
                  </div>
                )}
              </div>

              {/* Search - opens full SearchDrawer with live results */}
              <button
                onClick={() => {
                  toggleMenu();
                  setIsSearchOpen(true);
                }}
                className="w-full flex items-center gap-3 pl-3 pr-4 py-3 border border-gray-200 text-sm text-gray-400 hover:border-black transition-colors text-left"
              >
                <Search size={16} className="shrink-0 text-gray-400" />
                <span>Search products...</span>
              </button>

              {/* Mobile Auth Links with Loading State */}
              <MobileUserSection />

              {/* Mobile Cart Button */}
              {/* <button
                onClick={() => {
                  trackEvent("cart_opened", { item_count: cart.itemCount });
                  setIsCartOpen(true);
                  toggleMenu();
                }}
                className="mobile-nav-item flex items-center w-full"
              >
                <ShoppingCart size={16} className="mr-2 text-gray-400" />
                Cart ({cart.itemCount})
              </button> */}

              {/* Mobile Wishlist Button */}
              {/* <Link
                href="/dashboard/wishlist"
                className="mobile-nav-item flex items-center"
                onClick={toggleMenu}
              >
                <Heart size={16} className="mr-2 text-gray-400" />
                Wishlist ({wishlist.itemCount})
              </Link> */}

              {/* Mobile Lead Magnet Link */}
              {/* <div className="border-t border-gray-100 pt-6">
                <Link
                  href="/launch"
                  className="mobile-nav-subitem flex items-center"
                  onClick={toggleMenu}
                >
                  <Shield size={16} className="mr-2 text-gray-400" />
                  Lead Magnet
                </Link>
              </div> */}
            </div>
          </div>
        )}
      </header>

      {/* Cart Drawer */}
      <div ref={cartDrawerRef}>
        <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
      </div>

      <div>
        <Suspense fallback={null}>
          <SearchDrawer
            isOpen={isSearchOpen}
            onClose={() => setIsSearchOpen(false)}
          />
        </Suspense>
      </div>
    </>
  );
}
