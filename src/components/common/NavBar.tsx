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
  LogOut,
  Loader2,
  Bell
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

export default function NavBar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [activeFurnitureTab, setActiveFurnitureTab] = useState<string>("bedroom");
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [hoverTimeout, setHoverTimeout] = useState<NodeJS.Timeout | null>(null);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [authInitialized, setAuthInitialized] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);
  const routerClient = useRouter();

  const dropdownRef = useRef<HTMLDivElement>(null);
  const cartDrawerRef = useRef<HTMLDivElement>(null);
  const notifDropdownRef = useRef<HTMLDivElement>(null);

  const { cart } = useCart();
  const { wishlist } = useWishlist();
  const { user, isAuthenticated, signOut } = useAuth();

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
      const interval = setInterval(fetchNotifications, 30000);
      return () => clearInterval(interval);
    }
  }, [user?.id]);

  const fetchNotifications = async () => {
    const token = localStorage.getItem("access_token");
    if (!user?.id || !token) return;

    const response = await getNotificationsService({ user, token });
    const result = await response?.json();

    if (response?.ok) {
      setNotifications(result.data || []);
      setUnreadNotifications(result.data?.length || 0);
    } else {
      console.error("Error fetching notifications:", result?.error);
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
    if (hoverTimeout) clearTimeout(hoverTimeout);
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
      if (res?.ok) {
        routerClient.push('/signin');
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

  useEffect(() => {
    setActiveFurnitureTab("living-room");
  }, []);

  return (
    <>
      <header className="sticky top-0 z-50 bg-white border-b border-gray-100">
        {/* Top banner */}
        <div className="bg-black text-white py-2">
          <div className="container-custom text-center">
            <p className="text-xs font-medium tracking-wider uppercase">
              Free shipping on orders over{" "}
              <Image width={20} height={20} src="/ed.png" className="w-[20px] inline-block" alt="" /> 500
            </p>
          </div>
        </div>

        {/* Main navigation */}
        <div className="py-4">
          <div className="px-3">
            <div className="flex items-center justify-between">
              {/* Mobile menu button */}
              <div className="flex items-center lg:hidden">
                <button
                  className="p-2 text-gray-600 hover:text-black transition-colors duration-200"
                  onClick={toggleMenu}
                >
                  {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
                </button>
              </div>

              {/* Logo */}
              <div className="flex-1 lg:flex-none lg:mr-8">
                <Link href="/" className="flex justify-center lg:justify-start">
                  <Image
                    width={128}
                    height={64}
                    src="/Design sans titre.png"
                    alt="Marahb"
                    className="h-12 md:h-16 w-auto object-contain"
                  />
                </Link>
              </div>

              {/* Desktop navigation */}
              <nav className="hidden lg:flex items-center space-x-8 flex-1">

                {/* Shop / Furniture Megamenu */}
                <div
                  className="relative nav-link-minimal group"
                  onMouseEnter={() => handleCategoryHover("furniture")}
                  onMouseLeave={handleCategoryLeave}
                >
                  <Link href="/home" className="cursor-pointer">
                    Shop
                  </Link>
                  {activeCategory === "furniture" && (
                    <div
                      className="absolute -left-10 mt-6 w-[1300px] bg-white shadow-lg border border-gray-100 z-50"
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
                                ? "text-gray-900 border-b-2 border-gray-900"
                                : "text-gray-600 hover:text-gray-900"
                                }`}
                            >
                              {roomTabs[key as keyof typeof roomTabs].title}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* 3-column grid */}
                      <div className="p-7">
                        <div className="flex justify-between items-center mb-8">
                          <h2 className="text-2xl font-medium text-gray-900">
                            {roomTabs[activeFurnitureTab as keyof typeof roomTabs].title}
                          </h2>
                          <Link
                            href={roomTabs[activeFurnitureTab as keyof typeof roomTabs].shopAllLink}
                            className="text-sm text-gray-600 hover:text-black transition-colors underline"
                          >
                            Shop All
                          </Link>
                        </div>

                        <div className="grid grid-cols-2 gap-y-1">
                          <div className="grid grid-cols-3 gap-x-6 gap-y-1 auto-rows-min">
                            {roomTabs[activeFurnitureTab as keyof typeof roomTabs].items.map(({ name, link }) => (
                              <Link
                                key={name}
                                href={link}
                                className="block text-gray-700 hover:text-black transition-colors py-1 capitalize"
                              >
                                {name}
                              </Link>
                            ))}
                          </div>
                          {/* show images */}
                          <div className="flex justify-between gap-3">
                            <div>
                              <img
                                src="/cd27cf4a-12d4-491d-935f-1cec8e965403.jpg"
                                className="h-[330px]"
                                alt="Marahb"
                              />
                              <h3 className="text-center capitalize text-lg p-1">Beds</h3>
                            </div>
                            <div>
                              <img
                                src="/cd27cf4a-12d4-491d-935f-1cec8e965403.jpg"
                                className="h-[330px]"
                                alt="Marahb"
                              />
                              <h3 className="text-center capitalize text-lg p-1">Mirrors</h3>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <Link href="/virtual-stores" className="nav-link-minimal text-nowrap">
                  Virtual Stores
                </Link>

                <Link href="/designers" className="nav-link-minimal">
                  Custom Projects
                </Link>

                <Link href="/designer-room-styles" className="nav-link-minimal flex items-center">
                  Smart AI Design
                </Link>

                {/* MORE Dropdown */}
                <div
                  className="relative nav-link-minimal"
                  onMouseEnter={() => handleCategoryHover("more")}
                  onMouseLeave={handleCategoryLeave}
                >
                  <span className="cursor-pointer">MORE</span>

                  {activeCategory === "more" && (
                    <div
                      className="absolute left-0 mt-6 w-56 bg-white shadow-lg border border-gray-100 z-50"
                      onMouseEnter={handleDropdownEnter}
                      onMouseLeave={handleDropdownLeave}
                    >
                      <div className="py-3">
                        <Link
                          href="/about"
                          className="block px-6 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-black transition-colors capitalize"
                        >
                          About Us
                        </Link>
                        <Link
                          href="/"
                          className="block px-6 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-black transition-colors capitalize"
                        >
                          How To Work With Us
                        </Link>
                        <Link
                          href="/faq"
                          className="block px-6 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-black transition-colors"
                        >
                          FAQ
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
              <div className="flex items-center space-x-2">
                {/* User Authentication */}
                <div className="relative">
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
                          {unreadNotifications > 99 ? "99+" : unreadNotifications}
                        </span>
                      )}
                    </button>
                    {showNotifications && (
                      <div className="absolute right-0 mt-2 w-80 bg-white shadow-lg rounded-md py-2 z-50">
                        <div className="flex justify-between items-center px-4 py-2">
                          <span className="font-medium">Notifications</span>
                          {unreadNotifications > 0 && (
                            <button onClick={markAllAsRead} className="text-sm text-blue-600">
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
                              <div key={notif.id} className="px-4 py-2 hover:bg-gray-100">
                                <p className="text-sm">{formatNotificationMessage(notif.message)}</p>
                                <p className="text-xs text-gray-500">
                                  {new Date(notif.created_at).toLocaleString()}
                                </p>
                                <button
                                  className="text-xs text-blue-600"
                                  onClick={async (e) => {
                                    e.stopPropagation();
                                    const ok = await markAsRead(notif.id);
                                    if (ok && notif.consultation_id) {
                                      routerClient.push(`/dashboard/consultations?consultation_id=${notif.consultation_id}&message_id=${notif.message_id}`);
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

                <button
                  onClick={() => setIsCartOpen(true)}
                  className="icon-button-minimal relative"
                >
                  <ShoppingCart size={18} />
                  {cart.itemCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-black text-white text-xs rounded-full flex items-center justify-center font-medium">
                      {cart.itemCount > 99 ? "99+" : cart.itemCount}
                    </span>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile menu */}
        {isMenuOpen && (
          <div className="lg:hidden bg-white border-t border-gray-100">
            <div className="py-6 px-4 space-y-6">
              {/* Mobile Search */}
              <div className="relative">
                <Search
                  size={16}
                  className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                />
                <input
                  type="text"
                  placeholder="Search products..."
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 focus:outline-none focus:border-black text-sm"
                />
              </div>

              <div className="py-3 border-b border-gray-100">
                <h3 className="font-medium text-sm mb-3 text-gray-900 uppercase tracking-wide">
                  Categories
                </h3>
                <div className="space-y-2 pl-3">
                  <Link
                    href="/home"
                    className="mobile-nav-subitem"
                    onClick={toggleMenu}
                  >
                    Home
                  </Link>
                  <Link
                    href="/category/furniture/office-desks"
                    className="mobile-nav-subitem"
                    onClick={toggleMenu}
                  >
                    Office Furniture
                  </Link>
                  <Link
                    href="/category/lighting"
                    className="mobile-nav-subitem"
                    onClick={toggleMenu}
                  >
                    Lighting
                  </Link>
                  <Link
                    href="/category/decor-accessories"
                    className="mobile-nav-subitem"
                    onClick={toggleMenu}
                  >
                    Decor & Accessories
                  </Link>
                  <Link
                    href="/category/outdoor"
                    className="mobile-nav-subitem"
                    onClick={toggleMenu}
                  >
                    Outdoor
                  </Link>
                </div>
              </div>

              <Link href="/virtual-stores" className="mobile-nav-item" onClick={toggleMenu}>
                Virtual Stores
              </Link>

              <Link href="/designers" className="mobile-nav-item" onClick={toggleMenu}>
                Custom Projects
              </Link>

              <Link href="/designer-room-styles" className="mobile-nav-item" onClick={toggleMenu}>
                Smart AI Design
              </Link>

              <Link href="/about" className="mobile-nav-item" onClick={toggleMenu}>
                About
              </Link>

              <Link href="/faq" className="mobile-nav-item" onClick={toggleMenu}>
                FAQ
              </Link>

              <Link href="/contact" className="mobile-nav-item" onClick={toggleMenu}>
                Contact
              </Link>

              {/* Mobile Auth Links with Loading State */}
              <MobileUserSection />

              {/* Mobile Cart Button */}
              <button
                onClick={() => {
                  setIsCartOpen(true);
                  toggleMenu();
                }}
                className="mobile-nav-item flex items-center w-full"
              >
                <ShoppingCart size={16} className="mr-2 text-gray-400" />
                Cart ({cart.itemCount})
              </button>

              {/* Mobile Wishlist Button */}
              <Link
                href="/dashboard/wishlist"
                className="mobile-nav-item flex items-center"
                onClick={toggleMenu}
              >
                <Heart size={16} className="mr-2 text-gray-400" />
                Wishlist ({wishlist.itemCount})
              </Link>

              <div className="border-t border-gray-100 pt-6">
                <Link
                  href="/launch"
                  className="mobile-nav-subitem flex items-center"
                  onClick={toggleMenu}
                >
                  <Shield size={16} className="mr-2 text-gray-400" />
                  Lead Magnet
                </Link>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Cart Drawer */}
      <div ref={cartDrawerRef}>
        <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
      </div>
    </>
  );
}
