import React, { useEffect, useState, useRef } from "react";
import { useParams, Link, useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import ProductCard from "../components/product/ProductCard";
import { Product } from "../types";
import PageMeta from "../components/seo/PageMeta";
import { Category, Subcategory } from "../utils/categoriesApi";

/* helper: kebab-case + replace & */
const kebab = (str: string) =>
  str.replace(/&/g, "and").replace(/\s+/g, "-").toLowerCase();

// Categories from database
const PRODUCT_CATEGORIES = [
  { id: 1, name: "Furniture" },
  { id: 2, name: "Appliances" },
  { id: 3, name: "Lighting" },
  { id: 4, name: "Decor & Accessories" },
  { id: 5, name: "Outdoor" }
];

// Mapping of room types to their allowed categories
const roomTypeToCategories: { [key: string]: string[] } = {
  "living-room": ["Furniture", "Lighting", "Decor & Accessories"],
  "bedroom": ["Furniture", "Lighting", "Decor & Accessories"],
  "dining-room": ["Furniture", "Lighting", "Decor & Accessories"],
  "office": ["Furniture", "Lighting", "Decor & Accessories"],
  "kitchen": ["Furniture", "Appliances", "Lighting", "Decor & Accessories"],
  "entryway": ["Furniture", "Lighting", "Decor & Accessories"],
  "outdoor": ["Outdoor", "Lighting", "Decor & Accessories"],
  "toilet": ["Furniture", "Lighting", "Decor & Accessories"]
};

// Mapping of subcategories to their category (based on database)
const subcategoryToCategory: { [key: string]: string } = {
  // Furniture (category_id: 1)
  "Sofas & Sectionals": "Furniture",
  "Armchairs & Accent Chairs": "Furniture",
  "Coffee Tables": "Furniture",
  "Side Tables": "Furniture",
  "Console Tables": "Furniture",
  "TV Units & Media Consoles": "Furniture",
  "Bookcases & Shelving": "Furniture",
  "Cabinets & Storage Units": "Furniture",
  "Dining Tables": "Furniture",
  "Dining Chairs & Benches": "Furniture",
  "Bar Stools": "Furniture",
  "Beds": "Furniture",
  "Nightstands": "Furniture",
  "Dressers & Chests": "Furniture",
  "Wardrobes & Closets": "Furniture",
  "Vanity Tables & Mirrors": "Furniture",
  "Office Desks": "Furniture",
  "Office Chairs": "Furniture",
  "Room Dividers": "Furniture",
  "Entryway Benches & Shoe Racks": "Furniture",
  "Nursery & Kids Furniture": "Furniture",
  "Sitting Ball": "Furniture",

  // Appliances (category_id: 2)
  "Kitchen Appliances": "Appliances",
  "Laundry": "Appliances",
  "Small Appliances": "Appliances",

  // Lighting (category_id: 3)
  "Chandeliers": "Lighting",
  "Pendant Lights": "Lighting",
  "Flush & Semi-Flush Mounts": "Lighting",
  "Track & Rail Lighting": "Lighting",
  "Recessed Lighting": "Lighting",
  "Wall Sconces": "Lighting",
  "Picture Lights": "Lighting",
  "Table Lamps": "Lighting",
  "Floor Lamps": "Lighting",
  "Desk Lamps": "Lighting",
  "Outdoor Lighting": "Lighting",

  // Decor & Accessories (category_id: 4)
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
  "Home Office Accessories": "Decor & Accessories",
  "Tabletop Decor": "Decor & Accessories",
  "Books & Magazines": "Decor & Accessories",
  "Mug": "Decor & Accessories",
  "Plate": "Decor & Accessories",

  // Outdoor (category_id: 5)
  "Outdoor Sofas & Lounge Chairs": "Outdoor",
  "Outdoor Dining Tables": "Outdoor",
  "Outdoor Dining Chairs": "Outdoor",
  "Hammocks & Swings": "Outdoor",
  "Daybeds & Sun Loungers": "Outdoor",
  "Patio Umbrellas": "Outdoor",
  "Fire Pits & Heaters": "Outdoor",
  "Outdoor Rugs": "Outdoor",
  "Garden Storage": "Outdoor",
  "Planters & Pots": "Outdoor",
  "BBQs & Grills": "Outdoor",
  "Outdoor Cushions": "Outdoor",
  "Outdoor Accessories & Covers": "Outdoor",

  // Toilet/Bathroom specific subcategories (Furniture & Decor)
  "Vanity Units": "Furniture",
  "Wall Cabinets & Storage": "Furniture",
  "Towel Racks & Holders": "Decor & Accessories",
  "Bathroom Shelving": "Furniture",
  "Lighting Fixtures": "Lighting",
  "Shower Accessories": "Decor & Accessories",
  "Soap Dispensers & Holders": "Decor & Accessories",
  "Toilet Paper Holders": "Decor & Accessories",
  "Bathroom Rugs": "Decor & Accessories"
};

// SubSubcategories mapping based on database
const subSubcategoriesMap: { [key: string]: string[] } = {
  "Sofas & Sectionals": ["3-Seater Sofas", "L-Shaped Sofas", "Modular Sofas", "Loveseats", "Recliner Sofas", "2-Seater Sofas", "1-Seater Sofas"],
  "Armchairs & Accent Chairs": ["Wing Chairs", "Lounge Chairs", "Swivel Chairs", "Rocking Chairs", "Club Chairs", "Dining Chair", "Seating ball"],
  "Coffee Tables": ["Wood Coffee Tables", "Glass Coffee Tables", "Marble Coffee Tables", "Storage Coffee Tables"],
  "Side Tables": ["Round Side Tables", "Square Side Tables", "Nesting Tables"],
  "Console Tables": ["Entryway Consoles", "Storage Consoles", "Glass Console Tables"],
  "TV Units & Media Consoles": ["Low TV Units", "Wall-Mounted Units", "Media Cabinets"],
  "Bookcases & Shelving": ["Open Bookcases", "Wall-Mounted Shelves", "Ladder Shelves", "Corner Shelving"],
  "Cabinets & Storage Units": ["Sideboards", "Storage Cabinets", "Tall Cabinets", "Pantry Cabinets"],
  "Dining Tables": ["Round Tables", "Rectangular Tables", "Extendable Tables", "Bar Tables"],
  "Dining Chairs & Benches": ["Upholstered Chairs", "Wooden Chairs", "Dining Benches", "Set of 2/4 Chairs"],
  "Bar Stools": ["Adjustable Stools", "Backless Stools", "High Back Stools"],
  "Beds": ["King Size", "Queen Size", "Single", "Storage Beds", "Canopy Beds"],
  "Nightstands": ["1-Drawer", "2-Drawer", "Floating Nightstands"],
  "Dressers & Chests": ["6-Drawer Dressers", "Tallboys", "Wide Chests"],
  "Wardrobes & Closets": ["2-Door Wardrobes", "Sliding Door Wardrobes", "Walk-in Units"],
  "Vanity Tables & Mirrors": ["Vanity Sets", "Tables with Storage", "Makeup Mirrors"],
  "Office Desks": ["Writing Desks", "Executive Desks", "Corner Desks", "Standing Desks"],
  "Office Chairs": ["Ergonomic Chairs", "Task Chairs", "Executive Leather Chairs"],
  "Room Dividers": ["3-Panel Screens", "Folding Dividers", "Shelving Dividers"],
  "Entryway Benches & Shoe Racks": ["Storage Benches", "Open Shoe Racks", "Hall Trees"],
  "Nursery & Kids Furniture": ["Cribs", "Changing Tables", "Kids Beds", "Toy Storage"],
  "Kitchen Appliances": ["Refrigerators", "Ovens", "Microwaves", "Dishwashers"],
  "Laundry": ["Washing Machines", "Dryers", "Steam Closets"],
  "Small Appliances": ["Blenders", "Coffee Machines", "Toasters", "Kettles"],
  "Chandeliers": ["Crystal", "Modern", "Rustic", "LED"],
  "Pendant Lights": ["Single", "Cluster", "Bar Pendant"],
  "Flush & Semi-Flush Mounts": ["Glass", "Metal", "LED"],
  "Track & Rail Lighting": ["Adjustable", "Spot Tracks", "Rail Kits"],
  "Recessed Lighting": ["Round", "Square", "Trimless"],
  "Wall Sconces": ["Up Down Lights", "Arm Sconces", "Art Deco Sconces"],
  "Picture Lights": ["Battery Operated", "LED", "Antique Finish"],
  "Table Lamps": ["Bedside", "Desk", "Decorative"],
  "Floor Lamps": ["Arc", "Tripod", "Multi-light"],
  "Desk Lamps": ["LED Task", "Adjustable Arm", "Clamp-on"],
  "Outdoor Lighting": ["Wall", "Path", "Solar Spotlights"],
  "Wall Art & Paintings": ["Canvas", "Framed", "Abstract", "Photographic"],
  "Mirrors": ["Wall", "Full-Length", "Ornate", "Backlit"],
  "Clocks": ["Wall", "Standing", "Digital", "Oversized"],
  "Sculptures & Figurines": ["Wood", "Metal", "Modern", "Classic"],
  "Vases & Bowls": ["Ceramic", "Glass", "Decorative Sets", "Vase"],
  "Decorative Trays": ["Wooden", "Metallic", "Mirrored"],
  "Candles & Holders": ["Pillar", "Tealight", "Lanterns"],
  "Artificial Plants & Planters": ["Faux Trees", "Hanging Plants", "Modern Pots"],
  "Cushions & Throws": ["Velvet Cushions", "Printed Throws", "Seasonal Sets"],
  "Rugs": ["Area", "Runner", "Round", "Outdoor", "Toilet Rug", "Carpet"],
  "Curtains & Blinds": ["Sheer", "Blackout", "Roman", "Panel Pairs"],
  "Room Fragrance & Diffusers": ["Scented Candles", "Oil Diffusers", "Electric Plug-ins"],
  "Home Office Accessories": ["Desk Organizers", "Document Holders", "Mouse Pads"],
  "Tabletop Decor": ["Trays", "Bookends", "Bowls", "Mug", "Plates", "Coffee set", "Amenities", "Fixtures"],
  "Books & Magazines": ["Coffee Table Books", "Art Books", "Interior Design"],
  "Outdoor Sofas & Lounge Chairs": ["2-Seaters", "Modular Lounges", "Reclining Sets"],
  "Outdoor Dining Tables": ["Teak", "Metal", "Extendable"],
  "Outdoor Dining Chairs": ["Stackable", "Wicker", "Cushioned"],
  "Hammocks & Swings": ["Rope", "Stand-Alone", "Swing Chairs"],
  "Daybeds & Sun Loungers": ["Adjustable", "With Canopy", "Foldable"],
  "Patio Umbrellas": ["Cantilever", "Market", "Wall-mounted"],
  "Fire Pits & Heaters": ["Wood-burning", "Gas", "Electric"],
  "Outdoor Rugs": ["Flatweave", "Waterproof", "Round"],
  "Garden Storage": ["Boxes", "Cupboards", "Benches"],
  "Planters & Pots": ["Ceramic", "Resin", "Hanging"],
  "BBQs & Grills": ["Charcoal", "Gas", "Portable"],
  "Outdoor Cushions": ["Seat Pads", "Backrest Cushions", "Weatherproof Sets"],
  "Outdoor Accessories & Covers": ["Furniture Covers", "Tool Sets", "Hooks"],
  "Sitting Ball": ["Sitting Ball"]
};

// Room tabs structure from Navbar
const roomTabs = {
  "living-room": {
    title: "Living Room",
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
    ],
  },
  bedroom: {
    title: "Bedroom",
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
      "Curtains & Blinds",
      "Room Fragrance & Diffusers",
    ],
  },
  "dining-room": {
    title: "Dining Room",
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
    ],
  },
  office: {
    title: "Office",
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
    ],
  },
  kitchen: {
    title: "Kitchen",
    items: [
      "Bar Stools",
      "Kitchen Appliances",
      "Small Appliances",
      "Pendant Lights",
      "Flush & Semi-Flush Mounts",
      "Track & Rail Lighting",
      "Recessed Lighting",
      "Decorative Trays",
    ],
  },
  entryway: {
    title: "Entryway",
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
    ],
  },
  outdoor: {
    title: "Outdoor",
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
    ],
  },
  toilet: {
    title: "Toilet",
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
    ],
  },
};

const CategoryPage: React.FC = () => {
  const { roomType: category, subcategory, subsubcategory } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [sortBy, setSortBy] = useState("featured");
  const [priceRange, setPriceRange] = useState("all");
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState<Category[]>([]);
  const [currentCategory, setCurrentCategory] = useState<Category | null>(null);
  const [currentSubcategories, setCurrentSubcategories] = useState<Subcategory[]>([]);
  const [availableColors, setAvailableColors] = useState<string[]>([]);

  // Pure server-side pagination: Server fetches and displays 100 items per page
  const pageFromUrl = parseInt(searchParams.get('page') || '1', 10);
  const [currentPage, setCurrentPage] = useState(pageFromUrl);
  const [itemsPerPage] = useState(24);

  // Server-side pagination metadata
  const [totalProducts, setTotalProducts] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [hasMore, setHasMore] = useState(false);

  // New filter states
  const [selectedRoomType, setSelectedRoomType] = useState("all");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedSubcategory, setSelectedSubcategory] = useState("all");
  const [selectedSubSubcategory, setSelectedSubSubcategory] = useState("all");
  const [showMoreFiltersModal, setShowMoreFiltersModal] = useState(false);
  const [colorSearchQuery, setColorSearchQuery] = useState("");
  const [tempSelectedColors, setTempSelectedColors] = useState<string[]>([]);
  const [tempSortBy, setTempSortBy] = useState("featured");
  const [tempSelectedCategory, setTempSelectedCategory] = useState("all");
  const [tempSelectedSubcategory, setTempSelectedSubcategory] = useState("all");
  const [tempSelectedSubSubcategory, setTempSelectedSubSubcategory] = useState("all");

  const moreFiltersModalRef = useRef<HTMLDivElement>(null);

  // Get available categories based on selected room type
  const getAvailableCategories = (roomType: string) => {
    if (roomType === 'all') return PRODUCT_CATEGORIES;

    // Get allowed categories for this room type from the mapping
    const allowedCategoryNames = roomTypeToCategories[roomType] || [];

    // Filter PRODUCT_CATEGORIES to only include allowed categories
    return PRODUCT_CATEGORIES.filter(cat => allowedCategoryNames.includes(cat.name));
  };

  const availableCategories = getAvailableCategories(selectedRoomType);
  const tempAvailableCategories = getAvailableCategories(selectedRoomType);

  // Get available subcategories based on selected room type and category
  const getAvailableSubcategories = (roomType: string, category: string) => {
    if (roomType === 'all') return [];
    const allSubcatsForRoom = roomTabs[roomType as keyof typeof roomTabs]?.items || [];

    if (category === 'all') {
      return allSubcatsForRoom;
    }

    // Filter subcategories by category
    return allSubcatsForRoom.filter(subcat => subcategoryToCategory[subcat] === category);
  };

  const availableSubcategories = getAvailableSubcategories(selectedRoomType, selectedCategory);
  const tempAvailableSubcategories = getAvailableSubcategories(selectedRoomType, tempSelectedCategory);

  // Get available subsubcategories based on selected subcategory
  const availableSubSubcategories = selectedSubcategory !== "all"
    ? (subSubcategoriesMap[selectedSubcategory] || [])
    : [];

  const tempAvailableSubSubcategories = tempSelectedSubcategory !== "all"
    ? (subSubcategoriesMap[tempSelectedSubcategory] || [])
    : [];

  const ROOM_TYPE_MAPPING: { [key: string]: string } = {
    "living-room": "Living Room",
    "bedroom": "Bedroom",
    "dining-room": "Dining Room",
    "office": "Office",
    "kitchen": "Kitchen",
    "entryway": "Entryway",
    "outdoor": "Outdoor",
    "toilet": "Toilet",
  };

  // Helper function to convert color names to hex values
  const getColorHex = (colorName: string): string => {
    const colorMap: { [key: string]: string } = {
      // Basic colors
      red: "#FF0000",
      blue: "#0000FF",
      green: "#00FF00",
      yellow: "#FFFF00",
      orange: "#FFA500",
      purple: "#800080",
      pink: "#FFC0CB",
      brown: "#A52A2A",
      black: "#000000",
      white: "#FFFFFF",
      gray: "#808080",
      grey: "#808080",

      // Extended colors
      beige: "#F5F5DC",
      cream: "#F5F5DC",
      navy: "#000080",
      maroon: "#800000",
      teal: "#008080",
      silver: "#C0C0C0",
      gold: "#FFD700",
      tan: "#D2B48C",
      olive: "#808000",
      lime: "#00FF00",
      aqua: "#00FFFF",
      fuchsia: "#FF00FF",
      coral: "#FF7F50",
      salmon: "#FA8072",
      khaki: "#F0E68C",
      lavender: "#E6E6FA",
      plum: "#DDA0DD",
      turquoise: "#40E0D0",
      crimson: "#DC143C",
      indigo: "#4B0082",
      magenta: "#FF00FF",
      cyan: "#00FFFF",
      mint: "#98FB98",
      rose: "#FF69B4",
      ivory: "#FFFFF0",
      chocolate: "#D2691E",
      caramel: "#C68E17",
      champagne: "#F7E7CE",
      copper: "#B87333",
      bronze: "#CD7F32",
      rust: "#B7410E",
      emerald: "#50C878",
      ruby: "#E0115F",
      sapphire: "#0F52BA",
      charcoal: "#36454F",
      slate: "#708090",
      steel: "#4682B4",
      pearl: "#EAE0C8",
      mahogany: "#C04000",
      walnut: "#773F1A",
      oak: "#806517",
      cherry: "#DE3163",
      ash: "#B2BEB5",
      maple: "#D2691E",
      pine: "#01796F",
      cedar: "#A0522D",
      birch: "#F5DEB3",
      ebony: "#555D50",
      rosewood: "#65000B",
      teak: "#B8860B",
      bamboo: "#C7B377",
      wicker: "#C19A6B",
      rattan: "#B7950B",
      linen: "#FAF0E6",
      cotton: "#FFFDD0",
      wool: "#F5F5DC",
      silk: "#F5F5DC",
      cashmere: "#E6E6FA",
      velvet: "#800080",
      suede: "#8B4513",
      leather: "#964B00",
      denim: "#1560BD",
      canvas: "#FAF0E6",
      burlap: "#DEB887",

      // Additional common colors
      burgundy: "#800020",
      scarlet: "#FF2400",
      vermillion: "#E34234",
      carmine: "#960018",
      raspberry: "#E30B5C",

      // Blue shades
      cobalt: "#0047AB",
      azure: "#007FFF",
      cerulean: "#007BA7",
      periwinkle: "#CCCCFF",
      skyblue: "#87CEEB",
      "sky blue": "#87CEEB",
      powder: "#B0E0E6",
      "powder blue": "#B0E0E6",

      // Green shades
      forest: "#228B22",
      "forest green": "#228B22",
      sage: "#9DC183",
      jade: "#00A86B",
      seafoam: "#93E9BE",
      "sea foam": "#93E9BE",
      moss: "#8A9A5B",
      hunter: "#355E3B",
      "hunter green": "#355E3B",

      // Yellow/Gold shades
      mustard: "#FFDB58",
      amber: "#FFBF00",
      saffron: "#F4C430",
      marigold: "#EAA221",
      butter: "#FFFACD",

      // Orange/Red-Orange shades
      tangerine: "#F28500",
      apricot: "#FBCEB1",
      peach: "#FFE5B4",
      terracotta: "#E2725B",
      burnt: "#CC5500",
      "burnt orange": "#CC5500",
      "burnt sienna": "#E97451",

      // Pink/Rose shades
      blush: "#DE5D83",
      hot: "#FF69B4",
      "hot pink": "#FF69B4",
      mauve: "#E0B0FF",
      dusty: "#DCAE96",
      "dusty rose": "#DCAE96",

      // Purple/Violet shades
      violet: "#8F00FF",
      lilac: "#C8A2C8",
      amethyst: "#9966CC",
      orchid: "#DA70D6",
      eggplant: "#614051",
      grape: "#6F2DA8",

      // Brown/Tan shades
      taupe: "#483C32",
      mocha: "#967969",
      espresso: "#6F4E37",
      coffee: "#6F4E37",
      chestnut: "#954535",
      sienna: "#882D17",
      umber: "#635147",
      sand: "#C2B280",
      camel: "#C19A6B",
      hazelnut: "#B68D4C",

      // Grey/Black/White shades
      smoke: "#738276",
      graphite: "#383428",
      pewter: "#96A8A1",
      platinum: "#E5E4E2",
      alabaster: "#EDEADE",
      "off-white": "#FAF9F6",
      "off white": "#FAF9F6",
      eggshell: "#F0EAD6",
      bone: "#E3DAC9",

      // Metallic colors
      brass: "#B5A642",
      gunmetal: "#2C3539",
      chrome: "#E8E8E8",
      titanium: "#878681",

      // Natural/Earthy tones
      clay: "#B66353",
      ochre: "#CC7722",
      brick: "#CB4154",
      stone: "#8D8D8D",
      gravel: "#A4A4A4",

      default: "#000000",
    };

    const normalizedColor = colorName.toLowerCase().trim();
    return colorMap[normalizedColor] || colorMap["default"];
  };

  // Transform API product to match Product interface
  const transformProduct = (apiProduct: any): Product => {
    let productColors = [];

    if (apiProduct.color && typeof apiProduct.color === "string") {
      const colorString = apiProduct.color.trim();
      if (colorString) {
        productColors = colorString
          .split(",")
          .map((color) => color.trim())
          .filter((color) => color.length > 0);
      }
    } else if (apiProduct.colors && Array.isArray(apiProduct.colors)) {
      productColors = apiProduct.colors;
    } else if (apiProduct.available_colors && Array.isArray(apiProduct.available_colors)) {
      productColors = apiProduct.available_colors;
    }

    productColors = productColors
      .filter((color) => color && color.toString().trim())
      .map((color) => {
        let cleanColor = color.toString();
        cleanColor = cleanColor.replace(/^["']|["']$/g, "");
        cleanColor = cleanColor.replace(/^["']|["']$/g, "");
        return cleanColor.trim();
      })
      .filter((color) => color.length > 0);

    const primaryImageUrl =
      apiProduct.front_png ||
      apiProduct.front_image_url ||
      apiProduct.image_url ||
      apiProduct.front_png?.image_url;

    const additionalImages = [
      apiProduct.side_image_url,
      apiProduct.detail_image_url,
      apiProduct.lifestyle_image_url,
      apiProduct.angle_2_image,
      apiProduct.angle_3_image,
      apiProduct.lifestyle_image,
      ...(apiProduct.additional_images || []),
    ].filter(Boolean);

    return {
      id: apiProduct.id,
      name: apiProduct.name,
      brand: apiProduct.brand || "Unknown Brand",
      front_png: primaryImageUrl || "",
      additional_images: additionalImages,
      designer: apiProduct.brand || "Unknown Designer",
      price: apiProduct.price,
      originalPrice: apiProduct.retail_price,
      retail_price: apiProduct.retail_price,
      vat_percent: apiProduct.vat_percent,
      discount: apiProduct.discount,
      currency: "AED",
      images: [primaryImageUrl, ...additionalImages].filter(Boolean),
      colors: productColors.map((color: string) => ({
        name: color,
        hex: getColorHex(color),
      })),
      category: apiProduct.category?.toLowerCase() || "furniture",
      subcategory: apiProduct.subcategory || "",
      rating: 0,
      reviews: 0,
      stock: apiProduct.stock_quantity || apiProduct.total_inventory || 0,
      description: apiProduct.description || "",
      inStock: (apiProduct.stock_quantity || apiProduct.total_inventory || 0) > 0,
      featured: false,
      isNew: apiProduct.new_in || apiProduct.is_on_sale || false,
      stockQuantity: apiProduct.stock_quantity || apiProduct.total_inventory || 0,
      materials: apiProduct.materials || "",
      dimensions: {
        length: apiProduct.dimensions_l || 0,
        width: apiProduct.dimensions_w || 0,
        height: apiProduct.dimensions_h || 0,
      },
      weight: apiProduct.weight || 0,
      features: [],
      warranty: apiProduct.warranty || "",
      careInstructions: apiProduct.care_instructions || "",
      assemblyRequired: apiProduct.assembly_required || false,
      style: apiProduct.style || "",
      roomType: apiProduct.room_type || "",
      sku: apiProduct.sku || "",
      countryOfOrigin: apiProduct.country_of_origin || "",
      finish: apiProduct.finish || "",
      shippingCost: apiProduct.shipping_cost || 0,
      tags: apiProduct.tag ? [apiProduct.tag] : [],
    };
  };

  const fetchProductsFromNewAPI = async (roomType: string, subcategory?: string, subsubcategory?: string, page: number = 1) => {
    try {
      setLoading(true);
      let baseUrl: string;

      if (roomType === "all") {
        baseUrl = `${import.meta.env.VITE_API_BASE_URL}/api/category/all`;
      } else if (roomType === "new") {
        baseUrl = `${import.meta.env.VITE_API_BASE_URL}/api/category/new`;
      } else if (subsubcategory) {
        baseUrl = `${import.meta.env.VITE_API_BASE_URL}/api/category/${roomType}/${subcategory}/${subsubcategory}`;
      } else if (subcategory) {
        baseUrl = `${import.meta.env.VITE_API_BASE_URL}/api/category/${roomType}/${subcategory}`;
      } else {
        baseUrl = `${import.meta.env.VITE_API_BASE_URL}/api/category/${roomType}`;
      }

      // Build query parameters with filters
      const params = new URLSearchParams();
      params.append('page', page.toString());
      params.append('limit', itemsPerPage.toString());

      // Add filter parameters
      if (priceRange !== 'all') {
        const [min, max] = priceRange.split('-');
        if (min) params.append('priceMin', min);
        if (max) params.append('priceMax', max);
      }

      if (selectedColors.length > 0) {
        params.append('colors', selectedColors.join(','));
      }

      if (searchQuery.trim()) {
        params.append('search', searchQuery.trim());
      }

      if (sortBy && sortBy !== 'featured') {
        params.append('sortBy', sortBy);
      }

      // Add category filter
      if (selectedCategory && selectedCategory !== 'all') {
        params.append('category', selectedCategory);
      }

      const url = `${baseUrl}?${params.toString()}`;
      

      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Response status: ${response.status} - ${response.statusText}`);
      }

      const json = await response.json();

      if (json.result === "success" && json.data) {
        const transformedProducts = json.data.map(transformProduct);
        setAllProducts(transformedProducts);
        setFilteredProducts(transformedProducts);

        // Update server-side pagination metadata
        if (json.meta) {
          setTotalProducts(json.meta.total || 0);
          setTotalPages(json.meta.totalPages || 0);
          setHasMore(json.meta.hasMore || false);
        }
      } else {
        setAllProducts([]);
        setFilteredProducts([]);
        setTotalProducts(0);
        setTotalPages(0);
        setHasMore(false);
      }
    } catch (error: any) {
      console.error("Error fetching products:", error);
      setAllProducts([]);
      setFilteredProducts([]);
      setTotalProducts(0);
      setTotalPages(0);
      setHasMore(false);
    } finally {
      setLoading(false);
    }
  };

  // Initialize room type, category, subcategory, and subsubcategory from URL
  useEffect(() => {
    if (category && category !== 'all' && category !== 'new') {
      setSelectedRoomType(category);
    } else {
      setSelectedRoomType('all');
    }

    if (subcategory) {
      const displaySubcategory = subcategory
        .split('-')
        .map(word => word === 'and' ? '&' : word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
      setSelectedSubcategory(displaySubcategory);

      // Auto-set category based on the subcategory
      const categoryForSubcat = subcategoryToCategory[displaySubcategory];
      if (categoryForSubcat) {
        setSelectedCategory(categoryForSubcat);
      } else {
        setSelectedCategory('all');
      }
    } else {
      setSelectedSubcategory('all');
      setSelectedCategory('all');
    }

    if (subsubcategory) {
      const displaySubSubcategory = subsubcategory
        .split('-')
        .map(word => word === 'and' ? '&' : word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
      setSelectedSubSubcategory(displaySubSubcategory);
    } else {
      setSelectedSubSubcategory('all');
    }
  }, [category, subcategory, subsubcategory]);

  // Helper function to update URL with page parameter
  const updateUrlWithPage = (page: number, path?: string) => {
    const newPath = path || location.pathname;
    const params = new URLSearchParams(location.search);

    if (page > 1) {
      params.set('page', page.toString());
    } else {
      params.delete('page'); // Remove page param if it's page 1
    }

    const queryString = params.toString();
    navigate(`${newPath}${queryString ? `?${queryString}` : ''}`, { replace: true });
  };

  // Handle room type change
  const handleRoomTypeChange = (newRoomType: string) => {
    setSelectedRoomType(newRoomType);
    setSelectedSubcategory('all');
    setCurrentPage(1); // Reset to first page

    // Update URL
    navigate(`/category/${newRoomType}`);
    // Note: No need to call fetchProductsFromNewAPI here - the useEffect will handle it
  };

  // Sync URL page parameter when currentPage changes
  useEffect(() => {
    updateUrlWithPage(currentPage);
  }, [currentPage]);

  // Sync currentPage with URL on mount and URL changes
  useEffect(() => {
    const pageFromUrl = parseInt(searchParams.get('page') || '1', 10);
    if (pageFromUrl !== currentPage) {
      setCurrentPage(pageFromUrl);
    }
  }, [location.search]);

  // Fetch products when component mounts, page changes, or filters change
  useEffect(() => {
    const roomTypeToFetch = category || 'all';
    fetchProductsFromNewAPI(roomTypeToFetch, subcategory, subsubcategory, currentPage);
  }, [category, subcategory, subsubcategory, currentPage, priceRange, selectedColors, searchQuery, sortBy, selectedCategory]);

  // Extract available colors from products
  useEffect(() => {
    if (allProducts.length > 0) {
      const colors = new Set<string>();
      allProducts.forEach((product) => {
        if (product.colors && Array.isArray(product.colors)) {
          product.colors.forEach((colorObj) => {
            if (colorObj && colorObj.name && colorObj.name.trim()) {
              colors.add(colorObj.name.trim());
            }
          });
        }
      });
      setAvailableColors(Array.from(colors).sort());
    } else {
      setAvailableColors([]);
    }
  }, [allProducts]);

  // CLIENT-SIDE FILTERING REMOVED - Now handled by server-side filtering
  // All filters (price, color, search, sorting) are sent to the API
  // The API returns pre-filtered and sorted results, so no client-side processing needed

  // Pure server-side pagination: Display all products from the current page
  const currentProducts = filteredProducts;

  // Scroll to top when page changes
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentPage]);

  // Close modal when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (moreFiltersModalRef.current && !moreFiltersModalRef.current.contains(event.target as Node)) {
        setShowMoreFiltersModal(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Handle more filters apply
  const handleApplyMoreFilters = () => {
    setSelectedColors(tempSelectedColors);
    setSortBy(tempSortBy);
    setSelectedCategory(tempSelectedCategory);
    setSelectedSubcategory(tempSelectedSubcategory);
    setSelectedSubSubcategory(tempSelectedSubSubcategory);
    setCurrentPage(1); // Reset to first page

    // Update URL based on subcategory and subsubcategory
    if (tempSelectedSubcategory === 'all') {
      navigate(`/category/${selectedRoomType}`);
    } else if (tempSelectedSubSubcategory === 'all') {
      const kebabSubcat = kebab(tempSelectedSubcategory);
      navigate(`/category/${selectedRoomType}/${kebabSubcat}`);
    } else {
      const kebabSubcat = kebab(tempSelectedSubcategory);
      const kebabSubSubcat = kebab(tempSelectedSubSubcategory);
      navigate(`/category/${selectedRoomType}/${kebabSubcat}/${kebabSubSubcat}`);
    }

    setShowMoreFiltersModal(false);
    // Note: No need to call fetchProductsFromNewAPI here - the useEffect will handle it
  };

  // Handle more filters clear
  const handleClearMoreFilters = () => {
    setTempSelectedColors([]);
    setTempSortBy("featured");
    setTempSelectedCategory("all");
    setTempSelectedSubcategory("all");
    setTempSelectedSubSubcategory("all");
  };

  // Open more filters modal
  const handleOpenMoreFilters = () => {
    setTempSelectedColors([...selectedColors]);
    setTempSortBy(sortBy);
    setTempSelectedCategory(selectedCategory);
    setTempSelectedSubcategory(selectedSubcategory);
    setTempSelectedSubSubcategory(selectedSubSubcategory);
    setColorSearchQuery("");
    setShowMoreFiltersModal(true);
  };

  // Filter colors based on search
  const filteredColors = availableColors.filter(color =>
    color.toLowerCase().includes(colorSearchQuery.toLowerCase())
  );

  // Product skeleton
  const ProductSkeleton = () => (
    <div className="bg-white rounded-lg shadow-sm overflow-hidden animate-pulse">
      <div className="aspect-square bg-gray-200"></div>
      <div className="p-4">
        <div className="h-4 bg-gray-200 rounded mb-2"></div>
        <div className="h-3 bg-gray-200 rounded mb-2 w-3/4"></div>
        <div className="h-4 bg-gray-200 rounded w-1/2"></div>
      </div>
    </div>
  );

  const getCategoryDisplayName = () => {
    if (selectedRoomType === "all") {
      return "All Products";
    }
    if (selectedRoomType && ROOM_TYPE_MAPPING[selectedRoomType]) {
      return ROOM_TYPE_MAPPING[selectedRoomType];
    }
    if (currentCategory) {
      return currentCategory.name;
    }
    return selectedRoomType
      ? selectedRoomType.replace(/-/g, " ").replace(/\b\w/g, (l) => l.toUpperCase())
      : "Products";
  };

  const getSubcategoryDisplayName = () => {
    if (selectedSubcategory && selectedSubcategory !== 'all') {
      return selectedSubcategory;
    }
    return null;
  };

  const DESCRIPTION = "Explore our curated collection of exceptional furniture and home decor pieces, handpicked for their outstanding design and quality craftsmanship.";

  return (
    <div className="py-12 bg-primary-50">
      <PageMeta title="Category" desc={DESCRIPTION} />
      <div className="container-custom">
        {/* Title */}
        <motion.div
          className="text-center mb-12"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="font-hatton text-4xl md:text-5xl mb-4">
            {getSubcategoryDisplayName() || getCategoryDisplayName()}
          </h1>
          <p className="text-gray-600 max-w-2xl mx-auto">
            {selectedRoomType === "all"
              ? "Explore our complete collection of exceptional furniture and home decor pieces from all room types and categories."
              : `Discover our curated collection of exceptional ${(
                  getSubcategoryDisplayName() || getCategoryDisplayName()
                ).toLowerCase()} pieces, each handpicked for its outstanding design and quality craftsmanship.`}
          </p>
        </motion.div>

        {/* FILTERS SECTION */}
        <div className="bg-white p-6 rounded-lg shadow-sm mb-8">
          {/* Main Filters Row */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            {/* Search - 5 columns */}
            <div className="md:col-span-5">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search products..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1); // Reset to page 1 when searching
                  }}
                  className="w-full px-4 py-2.5 pl-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
                />
                <svg
                  className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
              </div>
            </div>

            {/* Room Type - 2 columns */}
            <div className="md:col-span-2">
              <select
                value={selectedRoomType}
                onChange={(e) => handleRoomTypeChange(e.target.value)}
                className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
              >
                <option value="all">All Rooms</option>
                {Object.entries(ROOM_TYPE_MAPPING).map(([key, value]) => (
                  <option key={key} value={key}>{value}</option>
                ))}
              </select>
            </div>

            {/* Price Range - 2 columns */}
            <div className="md:col-span-2">
              <select
                value={priceRange}
                onChange={(e) => {
                  setPriceRange(e.target.value);
                  setCurrentPage(1); // Reset to page 1 when price changes
                }}
                className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
              >
                <option value="all">All Prices</option>
                <option value="0-1000">Under 1,000 AED</option>
                <option value="1000-3000">1,000 - 3,000 AED</option>
                <option value="3000-5000">3,000 - 5,000 AED</option>
                <option value="5000-">Over 5,000 AED</option>
              </select>
            </div>

            {/* More Filters Button - 2 columns */}
            <div className="md:col-span-2">
              <button
                onClick={handleOpenMoreFilters}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors border border-gray-300"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
                </svg>
                More Filters
                {(selectedColors.length > 0 || sortBy !== "featured" || selectedCategory !== "all" || selectedSubcategory !== "all" || selectedSubSubcategory !== "all") && (
                  <span className="bg-primary-500 text-white text-xs px-2 py-0.5 rounded-full">
                    {[
                      selectedColors.length > 0 ? 1 : 0,
                      sortBy !== "featured" ? 1 : 0,
                      selectedCategory !== "all" ? 1 : 0,
                      selectedSubcategory !== "all" ? 1 : 0,
                      selectedSubSubcategory !== "all" ? 1 : 0
                    ].reduce((a, b) => a + b, 0)}
                  </span>
                )}
              </button>
            </div>

            {/* Clear Filters Button - Always visible */}
            <div className="md:col-span-1">
              <button
                onClick={() => {
                  setSortBy("featured");
                  setPriceRange("all");
                  setSelectedColors([]);
                  setSearchQuery("");
                  // setSelectedRoomType('all');
                  setSelectedCategory('all');
                  setSelectedSubcategory('all');
                  setSelectedSubSubcategory('all');
                  setCurrentPage(1);
                  navigate(`/category/${selectedRoomType}`);
                  // Note: No need to call fetchProductsFromNewAPI here - the useEffect will handle it
                }}
                disabled={sortBy === "featured" && priceRange === "all" && selectedColors.length === 0 && !searchQuery.trim() && selectedRoomType === 'all' && selectedCategory === 'all' && selectedSubcategory === 'all' && selectedSubSubcategory === 'all'}
                className={`w-full px-3 py-2.5 text-sm font-medium rounded-lg border transition-colors ${
                  sortBy === "featured" && priceRange === "all" && selectedColors.length === 0 && !searchQuery.trim() && selectedRoomType === 'all' && selectedCategory === 'all' && selectedSubcategory === 'all' && selectedSubSubcategory === 'all'
                    ? "bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed"
                    : "bg-white text-gray-700 hover:text-gray-900 border-gray-300 hover:border-gray-400"
                }`}
              >
                Clear
              </button>
            </div>
          </div>
        </div>

        {/* More Filters Modal */}
        <AnimatePresence>
          {showMoreFiltersModal && (
            <>
              {/* Backdrop */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setShowMoreFiltersModal(false)}
                className="fixed inset-0 bg-black bg-opacity-70 z-[100]"
              />

              {/* Modal */}
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="fixed top-[100px] bottom-4 left-0 right-0 z-[101] flex items-center justify-center p-4 sm:p-6"
              >
                <div ref={moreFiltersModalRef} className="bg-white rounded-xl shadow-[0_20px_60px_rgba(0,0,0,0.3)] max-w-4xl w-full max-h-full overflow-hidden flex flex-col">
                  {/* Header */}
                  <div className="px-4 sm:px-6 py-4 border-b border-gray-200 flex items-center justify-between">
                    <h2 className="text-lg sm:text-xl font-semibold">More Filters</h2>
                    <button
                      onClick={() => setShowMoreFiltersModal(false)}
                      className="text-gray-400 hover:text-gray-600 p-1"
                    >
                      <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>

                  {/* Content */}
                  <div className="px-4 sm:px-6 py-4 sm:py-6 overflow-y-auto flex-1">
                    <div className="space-y-6 sm:space-y-8">
                      {/* Sort By Section */}
                      <div>
                        <h3 className="font-medium text-gray-900 mb-3 text-sm sm:text-base">Sort By</h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
                          {[
                            { value: "featured", label: "Featured" },
                            { value: "price-low", label: "Price: Low to High" },
                            { value: "price-high", label: "Price: High to Low" },
                            { value: "newest", label: "Newest" }
                          ].map((option) => (
                            <button
                              key={option.value}
                              onClick={() => setTempSortBy(option.value)}
                              className={`px-3 sm:px-4 py-2.5 sm:py-3 rounded-lg border-2 text-sm font-medium transition-colors ${
                                tempSortBy === option.value
                                  ? "border-primary-500 bg-primary-50 text-primary-700"
                                  : "border-gray-200 hover:border-gray-300 text-gray-700"
                              }`}
                            >
                              {option.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Category Section */}
                      {selectedRoomType !== 'all' && tempAvailableCategories.length > 0 && (
                        <div>
                          <h3 className="font-medium text-gray-900 mb-3 text-sm sm:text-base">Category</h3>
                          <select
                            value={tempSelectedCategory}
                            onChange={(e) => {
                              setTempSelectedCategory(e.target.value);
                              setTempSelectedSubcategory('all'); // Reset subcategory when category changes
                              setTempSelectedSubSubcategory('all'); // Reset subsubcategory when category changes
                            }}
                            className="w-full px-3 sm:px-4 py-2.5 sm:py-3 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
                          >
                            <option value="all">All Categories</option>
                            {tempAvailableCategories.map((cat) => (
                              <option key={cat.id} value={cat.name}>{cat.name}</option>
                            ))}
                          </select>
                        </div>
                      )}

                      {/* Subcategory Section */}
                      {selectedRoomType !== 'all' && tempAvailableSubcategories.length > 0 && (
                        <div>
                          <h3 className="font-medium text-gray-900 mb-3 text-sm sm:text-base">Subcategory</h3>
                          <select
                            value={tempSelectedSubcategory}
                            onChange={(e) => {
                              setTempSelectedSubcategory(e.target.value);
                              setTempSelectedSubSubcategory('all'); // Reset subsubcategory when subcategory changes
                            }}
                            className="w-full px-3 sm:px-4 py-2.5 sm:py-3 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
                          >
                            <option value="all">All Subcategories</option>
                            {tempAvailableSubcategories.map((subcat) => (
                              <option key={subcat} value={subcat}>{subcat}</option>
                            ))}
                          </select>
                        </div>
                      )}

                      {/* SubSubcategory Section */}
                      {tempSelectedSubcategory !== 'all' && tempAvailableSubSubcategories.length > 0 && (
                        <div>
                          <h3 className="font-medium text-gray-900 mb-3 text-sm sm:text-base">Sub-Subcategory</h3>
                          <select
                            value={tempSelectedSubSubcategory}
                            onChange={(e) => setTempSelectedSubSubcategory(e.target.value)}
                            className="w-full px-3 sm:px-4 py-2.5 sm:py-3 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
                          >
                            <option value="all">All Sub-Subcategories</option>
                            {tempAvailableSubSubcategories.map((subsubcat) => (
                              <option key={subsubcat} value={subsubcat}>{subsubcat}</option>
                            ))}
                          </select>
                        </div>
                      )}

                      {/* Colors Section */}
                      <div>
                        <h3 className="font-medium text-gray-900 mb-3 text-sm sm:text-base">Colors</h3>

                        {/* Search Bar */}
                        <div className="relative mb-4">
                          <input
                            type="text"
                            placeholder="Search colors..."
                            value={colorSearchQuery}
                            onChange={(e) => setColorSearchQuery(e.target.value)}
                            className="w-full px-3 sm:px-4 py-2 sm:py-2.5 pl-9 sm:pl-10 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
                          />
                          <svg
                            className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                            />
                          </svg>
                        </div>

                        {/* Horizontal Scrollable Color Row */}
                        <div className="relative">
                          {filteredColors.length > 0 ? (
                            <div className="relative group">
                              {/* Left Arrow */}
                              <button
                                onClick={() => {
                                  const container = document.getElementById('color-scroll-container');
                                  if (container) container.scrollBy({ left: -200, behavior: 'smooth' });
                                }}
                                className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white shadow-lg rounded-full p-2 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-gray-100"
                                aria-label="Scroll left"
                              >
                                <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                                </svg>
                              </button>

                              {/* Scrollable Container */}
                              <div
                                id="color-scroll-container"
                                className="flex gap-2 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100"
                                style={{ scrollbarWidth: 'thin' }}
                              >
                                {filteredColors.map((color) => (
                                  <label
                                    key={color}
                                    className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors border border-gray-200 flex-shrink-0 whitespace-nowrap"
                                  >
                                    <input
                                      type="checkbox"
                                      checked={tempSelectedColors.includes(color)}
                                      onChange={(e) => {
                                        if (e.target.checked) {
                                          setTempSelectedColors([...tempSelectedColors, color]);
                                        } else {
                                          setTempSelectedColors(tempSelectedColors.filter(c => c !== color));
                                        }
                                      }}
                                      className="w-4 h-4 text-primary-600 rounded focus:ring-2 focus:ring-primary-500"
                                    />
                                    <div
                                      className="w-4 h-4 rounded-full border-2 border-gray-300 flex-shrink-0"
                                      style={{ backgroundColor: getColorHex(color) }}
                                    />
                                    <span className="text-sm font-medium text-gray-700">{color}</span>
                                  </label>
                                ))}
                              </div>

                              {/* Right Arrow */}
                              <button
                                onClick={() => {
                                  const container = document.getElementById('color-scroll-container');
                                  if (container) container.scrollBy({ left: 200, behavior: 'smooth' });
                                }}
                                className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white shadow-lg rounded-full p-2 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-gray-100"
                                aria-label="Scroll right"
                              >
                                <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                </svg>
                              </button>
                            </div>
                          ) : (
                            <p className="text-gray-500 text-sm text-center py-4">No colors found</p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Footer */}
                  <div className="px-4 sm:px-6 py-3 sm:py-4 border-t border-gray-200 flex items-center justify-between bg-gray-50">
                    <button
                      onClick={handleClearMoreFilters}
                      className="text-xs sm:text-sm font-medium text-gray-600 hover:text-gray-800 transition-colors"
                    >
                      Clear All
                    </button>
                    <div className="flex items-center gap-2 sm:gap-3">
                      <button
                        onClick={() => setShowMoreFiltersModal(false)}
                        className="px-4 sm:px-6 py-2 sm:py-2.5 text-xs sm:text-sm font-medium text-gray-700 bg-white hover:bg-gray-100 border border-gray-300 rounded-lg transition-colors"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={handleApplyMoreFilters}
                        className="px-4 sm:px-6 py-2 sm:py-2.5 text-xs sm:text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 rounded-lg transition-colors"
                      >
                        Apply Filters
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Products Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {loading
            ? Array.from({ length: 8 }, (_, index) => (
                <ProductSkeleton key={`skeleton-${index}`} />
              ))
            : currentProducts.map((product: Product, index) => (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                >
                  <ProductCard
                    product={product}
                    showAddToCart={true}
                    showWishlist={true}
                  />
                </motion.div>
              ))}
        </div>

        {/* No Products Found */}
        {filteredProducts.length === 0 && !loading && (
          <div className="text-center py-12">
            <h3 className="text-xl font-medium mb-2">No products found</h3>
            <p className="text-gray-600">
              Please try adjusting your filters or check back later for new arrivals.
            </p>
          </div>
        )}

        {/* Pagination */}
        {!loading && filteredProducts.length > 0 && totalPages > 1 && (
          <div className="mt-12 flex flex-col items-center gap-4">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  currentPage === 1
                    ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                    : "bg-white text-gray-700 hover:bg-primary-500 hover:text-white border border-gray-300"
                }`}
              >
                Previous
              </button>

              <div className="flex items-center gap-1">
                {/* Show numbered page buttons */}
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => {
                  const showPage =
                    pageNum === 1 ||
                    pageNum === totalPages ||
                    (pageNum >= currentPage - 1 && pageNum <= currentPage + 1);

                  const showEllipsisBefore = pageNum === currentPage - 2 && currentPage > 3;
                  const showEllipsisAfter = pageNum === currentPage + 2 && currentPage < totalPages - 2;

                  if (showEllipsisBefore || showEllipsisAfter) {
                    return (
                      <span key={pageNum} className="px-2 text-gray-400">
                        ...
                      </span>
                    );
                  }

                  if (!showPage) return null;

                  return (
                    <button
                      key={pageNum}
                      onClick={() => setCurrentPage(pageNum)}
                      className={`min-w-[40px] h-10 rounded-lg font-medium transition-colors ${
                        currentPage === pageNum
                          ? "bg-primary-500 text-white"
                          : "bg-white text-gray-700 hover:bg-gray-100 border border-gray-300"
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
              </div>

              <button
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  currentPage === totalPages
                    ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                    : "bg-white text-gray-700 hover:bg-primary-500 hover:text-white border border-gray-300"
                }`}
              >
                Next
              </button>
            </div>

            {/* Page Info - COMMENTED OUT */}
            {/* <p className="text-sm text-gray-600">
              Showing {indexOfFirstProduct + 1} - {Math.min(indexOfLastProduct, filteredProducts.length)} of {filteredProducts.length} products
            </p> */}
          </div>
        )}
      </div>
    </div>
  );
};

export default CategoryPage;