"use client"
import { useState, useEffect, useRef, JSX } from "react";
import {
  Heart,
  ShoppingCart,
  User,
  Search,
  Menu,
  X,
  Shield,
  Package,
  Sparkles,
  LogOut,
  Loader2,
  Bell
} from "lucide-react";
import { useCart } from "../../contexts/CartContext";
import { useWishlist } from "../../contexts/WishlistContext";
import { useAuth } from "../../contexts/AuthContext";
import CartDrawer from "../cart/CartDrawer";
import { useSocket } from "../../hooks/useSocket";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { kebab } from "@/utils/helpers";
import Image from "next/image";


interface Notification {
  id: string;
  message: string;
  consultation_id?: string; 
  message_id: string;
  is_read: boolean;
  created_at: string;
}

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


export default function NavBar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [activeFurnitureTab, setActiveFurnitureTab] =
    useState<string>("bedroom");
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [hoverTimeout, setHoverTimeout] = useState<NodeJS.Timeout | null>(null);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [authInitialized, setAuthInitialized] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);
  const [mobileAccordion, setMobileAccordion] = useState<string | null>(null);
  const routerClient = useRouter();

  const dropdownRef = useRef<HTMLDivElement>(null);
  const cartDrawerRef = useRef<HTMLDivElement>(null);

  const { cart } = useCart();
  const { wishlist } = useWishlist();
  const { user, isAuthenticated, signOut } = useAuth();

  const notifDropdownRef = useRef<HTMLDivElement>(null);


  const { socket, isConnected } = useSocket(
    undefined, undefined, undefined, undefined, undefined,
    (notif: Notification) => {
      setNotifications(prev => {
        const alreadyHas = prev.some(n => n.id === notif.id);
        if (alreadyHas) return prev;

        const next = [notif, ...prev];
        setUnreadNotifications(next.length);
        return next;
      });
    }
  );

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowUserMenu(false);
      }
      if (cartDrawerRef.current && !cartDrawerRef.current.contains(event.target as Node)) {
        setIsCartOpen(false);
      }
      if (notifDropdownRef.current && !notifDropdownRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (user?.id) {
      fetchNotifications();

      if (isConnected && socket) {
        socket.emit('join-user', { userId: user.id });
      }

      const interval = setInterval(fetchNotifications, 30000);
      return () => clearInterval(interval);
    }
  }, [user?.id, isConnected, socket]);

  const fetchNotifications = async () => {
    if (!user?.id) return;

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/notifications?userId=${user.id}&is_read=false`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("access_token")}`,
            "Content-Type": "application/json",
          },
        }
      );

      const result = await response.json();
      if (response.ok) {
        setNotifications(result.data || []);
        setUnreadNotifications(result.data?.length || 0);
      } else {
        console.error("Error fetching notifications:", result.error);
      }
    } catch (error) {
      console.error('Error fetching notifications:', error);
    }
  };

  const markAsRead = async (id: string) => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/notifications`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem("access_token")}`,
          },
          body: JSON.stringify({ id, userId: user?.id }),
        }
      );

      if (response.ok) {
        setNotifications((prev) => prev.filter((n) => n.id !== id));
        setUnreadNotifications((prev) => prev - 1);
        return true;
      } else {
        console.error('Error marking as read - Response not OK:', response.status);
        return false;
      }
    } catch (error) {
      console.error('Error marking as read:', error);
      return false;
    }
  };

  const markAllAsRead = async () => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/notifications`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem("access_token")}`,
          },
          body: JSON.stringify({ all: true, userId: user?.id }),
        }
      );

      if (response.ok) {
        setNotifications([]);
        setUnreadNotifications(0);
      } else {
        console.error('Error marking all as read');
      }
    } catch (error) {
      console.error('Error marking all as read:', error);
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
    const timer = setTimeout(() => {
      setAuthInitialized(true);
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (authInitialized) {
      if (isAuthenticated === true && user) {
        setIsAuthLoading(false);
      } else if (isAuthenticated === false && user === null) {
        const timer = setTimeout(() => {
          setIsAuthLoading(false);
        }, 300);
        return () => clearTimeout(timer);
      }
    }
  }, [isAuthenticated, user, authInitialized]);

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

  const handleSignOut = async () => {
    try {
      setIsSigningOut(true);
      const res = await signOut();

      // @ts-ignore
      if(res?.ok){
        routerClient.push('/signin')
      }
      setShowUserMenu(false);
    } catch (error) {
      console.error("Sign out error:", error);
    } finally {
      setIsSigningOut(false);
    }
  };

  const UserLoadingSpinner = () => (
    <div className="icon-button-minimal flex items-center space-x-1">
      <Loader2 size={18} className="animate-spin text-gray-400" />
      <span className="hidden md:block text-sm text-gray-400">Loading...</span>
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
      <Link
        href="/dashboard/wishlist"
        className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
        onClick={() => setShowUserMenu(false)}
      >
        <Heart className="w-4 h-4 inline mr-2" />
        Wishlist ({wishlist.itemCount})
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
      ].map((name) => ({ name, link: `/category/bedroom/${kebab(name)}` })),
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
        "Sitting Ball"
      ].map((name) => ({ name, link: `/category/office/${kebab(name)}` })),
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
      ].map((name) => ({ name, link: `/category/kitchen/${kebab(name)}` })),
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
      ].map((name) => ({ name, link: `/category/toilet/${kebab(name)}` })),
    },
  };

  const currentTab = roomTabs[activeFurnitureTab as keyof typeof roomTabs];

  useEffect(() => {
    setActiveFurnitureTab("living-room");
  }, []);

  const megaMenuCategories: Record<string, { key: keyof typeof roomTabs; image: string }> = {
    living: { key: "living-room", image: "/home/living room.jpeg" },
    bedroom: { key: "bedroom", image: "/home/bedroom.jpeg" },
    dining: { key: "dining-room", image: "/home/dining room.jpeg" },
    office: { key: "office", image: "/home/office.webp" },
    outdoor: { key: "outdoor", image: "/home/outdoor.jpeg" },
  };

  const menuItems = [
    { label: "NEW ARRIVALS", href: "/new", megaMenu: false },
    { label: "LIVING", href: "/category/living-room", megaMenu: true, megaKey: "living" },
    { label: "BEDROOM", href: "/category/bedroom", megaMenu: true, megaKey: "bedroom" },
    { label: "DINING", href: "/category/dining-room", megaMenu: true, megaKey: "dining" },
    { label: "OFFICE", href: "/category/office", megaMenu: true, megaKey: "office" },
    { label: "OUTDOOR", href: "/category/outdoor", megaMenu: true, megaKey: "outdoor" },
    { label: "DESIGNERS", href: "/designers", megaMenu: false },
    { label: "ABOUT", href: "/about", megaMenu: false },
  ];

  const renderMegaMenu = (megaKey: string) => {
    const config = megaMenuCategories[megaKey];
    if (!config) return null;
    const tabData = roomTabs[config.key];
    if (!tabData) return null;

    const half = Math.ceil(tabData.items.length / 2);
    const col1 = tabData.items.slice(0, half);
    const col2 = tabData.items.slice(half);

    return (
      <div
        className="fixed left-0 right-0 bg-white z-40"
        style={{
          top: "auto",
          paddingTop: "40px",
          paddingBottom: "40px",
          paddingLeft: "80px",
          paddingRight: "80px",
          opacity: activeCategory === megaKey ? 1 : 0,
          transition: "opacity 200ms ease",
          pointerEvents: activeCategory === megaKey ? "auto" : "none",
          borderTop: "1px solid #f0f0f0",
        }}
        onMouseEnter={handleDropdownEnter}
        onMouseLeave={handleDropdownLeave}
      >
        <div className="grid grid-cols-4 gap-8 max-w-[1400px] mx-auto">
          <div>
            <h4
              className="text-xs font-medium uppercase mb-4 pb-2"
              style={{ letterSpacing: "0.1em", borderBottom: "1px solid #e5e5e5" }}
            >
              {tabData.title} — Furniture
            </h4>
            <ul className="space-y-0">
              {col1.map((item) => (
                <li key={item.name}>
                  <Link
                    href={item.link}
                    className="block text-sm text-gray-600 hover:text-black transition-colors"
                    style={{ margin: "8px 0", fontSize: "14px" }}
                    onClick={() => setActiveCategory(null)}
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4
              className="text-xs font-medium uppercase mb-4 pb-2"
              style={{ letterSpacing: "0.1em", borderBottom: "1px solid #e5e5e5" }}
            >
              {tabData.title} — Decor
            </h4>
            <ul className="space-y-0">
              {col2.map((item) => (
                <li key={item.name}>
                  <Link
                    href={item.link}
                    className="block text-sm text-gray-600 hover:text-black transition-colors"
                    style={{ margin: "8px 0", fontSize: "14px" }}
                    onClick={() => setActiveCategory(null)}
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
            <Link
              href={tabData.shopAllLink}
              className="inline-block mt-4 text-xs font-medium uppercase tracking-wider text-black hover:underline"
              onClick={() => setActiveCategory(null)}
            >
              Shop All {tabData.title} →
            </Link>
          </div>

          <div className="relative overflow-hidden" style={{ aspectRatio: "4/3" }}>
            <Image
              src={config.image}
              alt={tabData.title}
              fill
              className="object-cover"
              sizes="(max-width: 1400px) 25vw, 350px"
            />
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/40 to-transparent p-4">
              <span className="text-white text-sm font-medium uppercase tracking-wider">
                {tabData.title}
              </span>
            </div>
          </div>

          <div className="relative overflow-hidden" style={{ aspectRatio: "4/3" }}>
            <Image
              src={config.image}
              alt={`${tabData.title} Collection`}
              fill
              className="object-cover"
              style={{ objectPosition: "center right" }}
              sizes="(max-width: 1400px) 25vw, 350px"
            />
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/40 to-transparent p-4">
              <span className="text-white text-sm font-medium uppercase tracking-wider">
                {tabData.title} Collection
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      <header className="sticky top-0 z-50 bg-white">
        {/* Slim announcement bar */}
        <div className="bg-black text-white" style={{ padding: "6px 0" }}>
          <div className="container-luxury text-center">
            <p className="text-[10px] font-medium tracking-wider uppercase">
              Free shipping on orders over{" "}
              <Image width={14} height={14} src="/ed.png" className="w-[14px] inline-block" alt="" /> 500
            </p>
          </div>
        </div>

        {/* Main navigation - 70px height */}
        <div style={{ height: "70px" }} className="relative">
          <div className="container-luxury h-full">
            <div className="flex items-center justify-between h-full">
              {/* Left: Logo */}
              <div className="flex-shrink-0">
                <Link href="/" className="flex items-center">
                  <Image
                    width={120}
                    height={48}
                    src="/Design sans titre.png"
                    alt="Marahb"
                    className="h-10 w-auto object-contain"
                  />
                </Link>
              </div>

              {/* Center: Desktop Menu */}
              <nav className="hidden lg:flex items-center justify-center flex-1" style={{ gap: "36px" }}>
                {menuItems.map((item) => (
                  <div
                    key={item.label}
                    className="relative"
                    onMouseEnter={() => item.megaMenu && item.megaKey ? handleCategoryHover(item.megaKey) : undefined}
                    onMouseLeave={() => item.megaMenu ? handleCategoryLeave() : undefined}
                  >
                    <Link
                      href={item.href}
                      className="nav-link-minimal"
                      style={{
                        fontSize: "13px",
                        fontWeight: 500,
                        letterSpacing: "0.08em",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {item.label}
                    </Link>
                  </div>
                ))}
              </nav>

              {/* Right: Icons */}
              <div className="flex items-center" style={{ gap: "4px" }}>
                {/* Search */}
                <Link href="/" className="icon-button-minimal hidden lg:flex">
                  <Search size={20} strokeWidth={1.5} />
                </Link>

                {/* Notifications */}
                {isAuthenticated && (
                  <div className="relative" ref={notifDropdownRef}>
                    <button
                      className="icon-button-minimal relative"
                      onClick={() => setShowNotifications(!showNotifications)}
                    >
                      <Bell size={20} strokeWidth={1.5} />
                      {unreadNotifications > 0 && (
                        <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-black text-white text-[9px] rounded-full flex items-center justify-center font-medium">
                          {unreadNotifications > 9 ? "9+" : unreadNotifications}
                        </span>
                      )}
                    </button>

                    {showNotifications && (
                      <div className="absolute right-0 mt-2 w-80 bg-white border border-gray-100 shadow-sm z-50 max-h-96 overflow-y-auto">
                        <div className="p-4 border-b border-gray-100 flex items-center justify-between">
                          <h3 className="text-sm font-medium text-gray-900">Notifications</h3>
                          {notifications.length > 0 && (
                            <button
                              onClick={markAllAsRead}
                              className="text-xs text-gray-500 hover:text-black transition-colors"
                            >
                              Mark all read
                            </button>
                          )}
                        </div>
                        {notifications.length === 0 ? (
                          <div className="p-6 text-center">
                            <Bell size={24} className="mx-auto text-gray-300 mb-2" />
                            <p className="text-sm text-gray-500">No new notifications</p>
                          </div>
                        ) : (
                          <div>
                            {notifications.map((notif) => (
                              <div
                                key={notif.id}
                                className="px-4 py-3 border-b border-gray-50 hover:bg-gray-50 transition-colors cursor-pointer"
                                onClick={async () => {
                                  const success = await markAsRead(notif.id);
                                  if (success && notif.consultation_id) {
                                    routerClient.push(`/dashboard/consultations?id=${notif.consultation_id}`);
                                    setShowNotifications(false);
                                  }
                                }}
                              >
                                <p className="text-sm">{formatNotificationMessage(notif.message)}</p>
                                <p className="text-xs text-gray-400 mt-1">
                                  {new Date(notif.created_at).toLocaleDateString()}
                                </p>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* Account */}
                <div className="relative" ref={dropdownRef}>
                  {isAuthLoading ? (
                    <UserLoadingSpinner />
                  ) : isAuthenticated ? (
                    <button
                      className="icon-button-minimal"
                      onClick={() => setShowUserMenu(!showUserMenu)}
                    >
                      <User size={20} strokeWidth={1.5} />
                    </button>
                  ) : (
                    <Link href="/signin" className="icon-button-minimal">
                      <User size={20} strokeWidth={1.5} />
                    </Link>
                  )}
                  {showUserMenu && isAuthenticated && <UserDropdown />}
                </div>

                {/* Wishlist */}
                <Link href="/wishlist" className="icon-button-minimal relative">
                  <Heart size={20} strokeWidth={1.5} />
                  {wishlist.itemCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-black text-white text-[9px] rounded-full flex items-center justify-center font-medium">
                      {wishlist.itemCount > 9 ? "9+" : wishlist.itemCount}
                    </span>
                  )}
                </Link>

                {/* Cart */}
                <button
                  className="icon-button-minimal relative"
                  onClick={() => setIsCartOpen(!isCartOpen)}
                >
                  <ShoppingCart size={20} strokeWidth={1.5} />
                  {cart.itemCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-black text-white text-[9px] rounded-full flex items-center justify-center font-medium">
                      {cart.itemCount > 9 ? "9+" : cart.itemCount}
                    </span>
                  )}
                </button>

                {/* Mobile menu button */}
                <button
                  className="icon-button-minimal lg:hidden"
                  onClick={toggleMenu}
                >
                  {isMenuOpen ? <X size={22} /> : <Menu size={22} />}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Mega Menu Dropdowns */}
        <div className="hidden lg:block">
          {Object.keys(megaMenuCategories).map((key) => (
            <div key={key}>
              {activeCategory === key && renderMegaMenu(key)}
            </div>
          ))}
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="lg:hidden fixed inset-0 z-50" style={{ top: "auto" }}>
            <div className="absolute inset-0 bg-black/30" onClick={toggleMenu} />
            <div
              className="absolute top-0 left-0 bottom-0 w-full max-w-sm bg-white overflow-y-auto"
              style={{ paddingTop: "0" }}
            >
              <div className="flex items-center justify-between p-4 border-b border-gray-100">
                <Link href="/" onClick={toggleMenu}>
                  <Image
                    width={100}
                    height={40}
                    src="/Design sans titre.png"
                    alt="Marahb"
                    className="h-8 w-auto object-contain"
                  />
                </Link>
                <button onClick={toggleMenu} className="p-2 text-gray-600 hover:text-black">
                  <X size={22} />
                </button>
              </div>

              <div className="p-4 space-y-1">
                {menuItems.map((item) => {
                  const hasMega = item.megaMenu && item.megaKey;
                  const megaConfig = hasMega ? megaMenuCategories[item.megaKey!] : null;
                  const tabData = megaConfig ? roomTabs[megaConfig.key] : null;
                  const isOpen = mobileAccordion === item.label;

                  return (
                    <div key={item.label}>
                      <div className="flex items-center justify-between">
                        <Link
                          href={item.href}
                          className="flex-1 py-3 text-sm font-medium uppercase tracking-wider text-gray-900 hover:text-black"
                          style={{ letterSpacing: "0.08em", fontSize: "13px" }}
                          onClick={toggleMenu}
                        >
                          {item.label}
                        </Link>
                        {hasMega && tabData && (
                          <button
                            className="p-3 text-gray-400 hover:text-black"
                            onClick={() => setMobileAccordion(isOpen ? null : item.label)}
                          >
                            <svg
                              className={`w-4 h-4 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                              strokeWidth={2}
                            >
                              <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                            </svg>
                          </button>
                        )}
                      </div>

                      {hasMega && tabData && isOpen && (
                        <div className="pl-4 pb-3 space-y-1">
                          {tabData.items.map((subItem) => (
                            <Link
                              key={subItem.name}
                              href={subItem.link}
                              className="block py-1.5 text-sm text-gray-500 hover:text-black transition-colors"
                              onClick={toggleMenu}
                            >
                              {subItem.name}
                            </Link>
                          ))}
                          <Link
                            href={tabData.shopAllLink}
                            className="block pt-2 text-xs font-medium uppercase tracking-wider text-black"
                            onClick={toggleMenu}
                          >
                            Shop All {tabData.title} →
                          </Link>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <MobileUserSection />
            </div>
          </div>
        )}
      </header>

      {/* Mega menu overlay */}
      {activeCategory && Object.keys(megaMenuCategories).includes(activeCategory) && (
        <div
          className="fixed inset-0 bg-black/10 z-30 hidden lg:block"
          style={{ top: "110px" }}
          onClick={() => setActiveCategory(null)}
        />
      )}

      {/* Cart Drawer */}
      <div ref={cartDrawerRef}>
        <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
      </div>
    </>
  );
}
