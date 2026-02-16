import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ArrowRight, Grid, List, Star, RefreshCw, Heart, Eye, ShoppingCart } from 'lucide-react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination, Autoplay } from 'swiper/modules';
import LuxuryProductCard from '../components/product/LuxuryProductCard';
import { Product } from '../types';
import PageMeta from '../components/seo/PageMeta';

import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';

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

  // Toilet/Bathroom specific subcategories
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

// SubSubcategories mapping based on database (same as CategoryPage)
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

// Room tabs structure (same as CategoryPage)
const roomTabs = {
  "living-room": {
    title: "Living Room",
    items: [
      "Sofas & Sectionals", "Armchairs & Accent Chairs", "Coffee Tables", "Side Tables",
      "Console Tables", "TV Units & Media Consoles", "Bookcases & Shelving",
      "Cabinets & Storage Units", "Room Dividers", "Nursery & Kids Furniture",
      "Chandeliers", "Pendant Lights", "Flush & Semi-Flush Mounts", "Wall Sconces",
      "Picture Lights", "Table Lamps", "Floor Lamps", "Wall Art & Paintings",
      "Mirrors", "Clocks", "Sculptures & Figurines", "Vases & Bowls",
      "Decorative Trays", "Candles & Holders", "Artificial Plants & Planters",
      "Cushions & Throws", "Rugs", "Curtains & Blinds", "Room Fragrance & Diffusers",
      "Tabletop Decor", "Books & Magazines", "Planters & Pots"
    ],
  },
  bedroom: {
    title: "Bedroom",
    items: [
      "Side Tables", "Beds", "Nightstands", "Dressers & Chests", "Wardrobes & Closets",
      "Vanity Tables & Mirrors", "Table Lamps", "Floor Lamps", "Desk Lamps",
      "Wall Art & Paintings", "Mirrors", "Candles & Holders", "Cushions & Throws",
      "Rugs", "Curtains & Blinds", "Room Fragrance & Diffusers"
    ],
  },
  "dining-room": {
    title: "Dining Room",
    items: [
      "Console Tables", "Dining Tables", "Dining Chairs & Benches", "Bar Stools",
      "Chandeliers", "Pendant Lights", "Wall Sconces", "Wall Art & Paintings",
      "Mirrors", "Clocks", "Sculptures & Figurines", "Vases & Bowls",
      "Decorative Trays", "Candles & Holders", "Rugs", "Curtains & Blinds",
      "Tabletop Decor"
    ],
  },
  office: {
    title: "Office",
    items: [
      "Bookcases & Shelving", "Cabinets & Storage Units", "Office Desks",
      "Office Chairs", "Room Dividers", "Track & Rail Lighting", "Recessed Lighting",
      "Table Lamps", "Desk Lamps", "Wall Art & Paintings", "Curtains & Blinds",
      "Home Office Accessories", "Books & Magazines"
    ],
  },
  kitchen: {
    title: "Kitchen",
    items: [
      "Bar Stools", "Kitchen Appliances", "Small Appliances", "Pendant Lights",
      "Flush & Semi-Flush Mounts", "Track & Rail Lighting", "Recessed Lighting",
      "Decorative Trays"
    ],
  },
  entryway: {
    title: "Entryway",
    items: [
      "Console Tables", "Entryway Benches & Shoe Racks", "Wall Sconces",
      "Wall Art & Paintings", "Mirrors", "Clocks", "Vases & Bowls",
      "Artificial Plants & Planters", "Planters & Pots", "Room Fragrance & Diffusers"
    ],
  },
  outdoor: {
    title: "Outdoor",
    items: [
      "Outdoor Lighting", "Artificial Plants & Planters", "Cushions & Throws", "Rugs",
      "Outdoor Sofas & Lounge Chairs", "Outdoor Dining Tables", "Outdoor Dining Chairs",
      "Hammocks & Swings", "Daybeds & Sun Loungers", "Patio Umbrellas",
      "Fire Pits & Heaters", "Outdoor Rugs", "Garden Storage", "Planters & Pots",
      "BBQs & Grills", "Outdoor Cushions", "Outdoor Accessories & Covers"
    ],
  },
  toilet: {
    title: "Toilet",
    items: [
      "Vanity Units", "Mirrors", "Wall Cabinets & Storage", "Towel Racks & Holders",
      "Bathroom Shelving", "Lighting Fixtures", "Wall Sconces", "Shower Accessories",
      "Soap Dispensers & Holders", "Toilet Paper Holders", "Bathroom Rugs",
      "Candles & Holders", "Decorative Trays", "Vases & Bowls",
      "Artificial Plants & Planters", "Wall Art & Paintings", "Room Fragrance & Diffusers"
    ],
  },
};

const FurniturePage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);

  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState('featured');
  const [selectedRoomType, setSelectedRoomType] = useState<string>(searchParams.get('roomType') || 'all');
  const [selectedProductCategory, setSelectedProductCategory] = useState(searchParams.get('category') || 'all');
  const [selectedSubcategory, setSelectedSubcategory] = useState(searchParams.get('subcategory') || 'all');
  const [selectedSubSubcategory, setSelectedSubSubcategory] = useState(searchParams.get('subsubcategory') || 'all');

  // Filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [priceRange, setPriceRange] = useState('all');
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [availableColors, setAvailableColors] = useState<string[]>([]);

  // More filters modal state
  const [showMoreFiltersModal, setShowMoreFiltersModal] = useState(false);
  const [colorSearchQuery, setColorSearchQuery] = useState('');
  const [tempSelectedColors, setTempSelectedColors] = useState<string[]>([]);
  const [tempSortBy, setTempSortBy] = useState('featured');
  const [tempSelectedProductCategory, setTempSelectedProductCategory] = useState('all'); // NEW
  const [tempSelectedSubcategory, setTempSelectedSubcategory] = useState('all'); // NEW
  const [tempSelectedSubSubcategory, setTempSelectedSubSubcategory] = useState('all'); // NEW

  // Product state management
  const [products, setProducts] = useState<any[]>([]);
  const [productsLoading, setLoading] = useState(false);
  const [productsError, setError] = useState<string | null>(null);

  // Modal ref
  const moreFiltersModalRef = useRef<HTMLDivElement>(null);

  // Get available subcategories based on selected room type and category
  const getAvailableSubcategories = (roomType: string, category: string) => {
    if (roomType === 'all') {
      // When no room type selected, show all subcategories for the selected category
      if (category === 'all') return [];

      // Get all subcategories across all room types that match the category
      const allSubcats: string[] = [];
      Object.keys(roomTabs).forEach((room) => {
        const roomSubcats = roomTabs[room as keyof typeof roomTabs]?.items || [];
        roomSubcats.forEach(subcat => {
          if (subcategoryToCategory[subcat] === category && !allSubcats.includes(subcat)) {
            allSubcats.push(subcat);
          }
        });
      });
      return allSubcats;
    }

    const allSubcatsForRoom = roomTabs[roomType as keyof typeof roomTabs]?.items || [];
    if (category === 'all') return allSubcatsForRoom;
    return allSubcatsForRoom.filter(subcat => subcategoryToCategory[subcat] === category);
  };

  const availableSubcategories = getAvailableSubcategories(selectedRoomType, selectedProductCategory);
  const tempAvailableSubcategories = getAvailableSubcategories(selectedRoomType, tempSelectedProductCategory);

  // Get available subsubcategories based on selected subcategory
  const availableSubSubcategories = selectedSubcategory !== "all"
    ? (subSubcategoriesMap[selectedSubcategory] || [])
    : [];

  const tempAvailableSubSubcategories = tempSelectedSubcategory !== "all"
    ? (subSubcategoriesMap[tempSelectedSubcategory] || [])
    : [];

  // Room types data from HomePage
  const roomTypes = [
    {
      id: 'living-room',
      name: 'Living Room',
      image: '/home/living room.jpeg',
      description: 'Premium living room collections'
    },
    {
      id: 'bedroom',
      name: 'Bedroom',
      image: '/home/bedroom.jpeg',
      description: 'Create your dream bedroom sanctuary'
    },
    {
      id: 'dining-room',
      name: 'Dining Room',
      image: '/home/dining room.jpeg',
      description: 'Sophisticated dining furniture'
    },
    {
      id: 'office',
      name: 'Office',
      image: '/home/office.webp',
      description: 'Executive office furniture'
    },
    {
      id: 'kitchen',
      name: 'Kitchen',
      image: '/home/kitchen.webp',
      description: 'Modern kitchen essentials'
    },
    {
      id: 'entryway',
      name: 'Entryway',
      image: '/home/entryway.jpeg',
      description: 'Welcome guests in style'
    },
    {
      id: 'outdoor',
      name: 'Outdoor',
      image: '/home/outdoor.jpeg',
      description: 'Outdoor furniture & accessories'
    },
    {
      id: 'toilet',
      name: 'Toilet',
      image: '/home/toilet.jpeg',
      description: 'Toilet furniture & accessories'
    }
  ];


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
    // Handle multiple color formats from API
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

    // Clean color strings
    productColors = productColors
      .filter((color) => color && color.toString().trim())
      .map((color) => {
        let cleanColor = color.toString();
        cleanColor = cleanColor.replace(/^["']|["']$/g, "");
        cleanColor = cleanColor.replace(/^["']|["']$/g, "");
        return cleanColor.trim();
      })
      .filter((color) => color.length > 0);

    return {
      id: apiProduct.id,
      name: apiProduct.name,
      brand: apiProduct.brand || 'Unknown Brand',
      front_png: apiProduct.front_png || '',
      additional_images: apiProduct.additional_images || [],
      designer: apiProduct.brand || 'Unknown Designer',
      price: apiProduct.price || 0,
      originalPrice: apiProduct.retail_price || undefined,
      currency: 'AED',
      images: [apiProduct.front_png, ...(apiProduct.additional_images || [])].filter(Boolean),
      colors: productColors.map((color: string) => ({
        name: color,
        hex: getColorHex(color)
      })),
      category: apiProduct.category?.toLowerCase() || 'furniture',
      subcategory: apiProduct.subcategory || '',
      rating: 4.5,
      reviews: 12,
      stock: apiProduct.stock_quantity || 0,
      description: apiProduct.description || '',
      inStock: (apiProduct.stock_quantity || 0) > 0,
      featured: false,
      isNew: apiProduct.new_in || false,
      stockQuantity: apiProduct.stock_quantity || 0,
      materials: apiProduct.materials || '',
      dimensions: {
        length: apiProduct.dimensions_l || 0,
        width: apiProduct.dimensions_w || 0,
        height: apiProduct.dimensions_h || 0
      },
      weight: apiProduct.weight || 0,
      features: [],
      warranty: apiProduct.warranty || '',
      careInstructions: apiProduct.care_instructions || '',
      assemblyRequired: apiProduct.assembly_required || false,
      style: apiProduct.style || '',
      roomType: apiProduct.room_type || '',
      sku: apiProduct.sku || '',
      countryOfOrigin: apiProduct.country_of_origin || '',
      finish: apiProduct.finish || '',
      shippingCost: apiProduct.shipping_cost || 0,
      tags: apiProduct.tag ? [apiProduct.tag] : []
    };
  };

  // Fetch products with all filters
  useEffect(() => {
    const fetchProductsWithFilters = async () => {
      try {
        setLoading(true);
        setError(null);

        // Build API URL
        let endpoint = `${import.meta.env.VITE_API_BASE_URL}/api/category/${selectedRoomType || 'all'}`;

        // Build query parameters
        const params = new URLSearchParams();

        // Add category filter
        if (selectedProductCategory && selectedProductCategory !== 'all') {
          params.append('category', selectedProductCategory);
        }

        // Add subcategory filter
        if (selectedSubcategory && selectedSubcategory !== 'all') {
          params.append('subcategory', selectedSubcategory);
        }

        // Add subsubcategory filter
        if (selectedSubSubcategory && selectedSubSubcategory !== 'all') {
          params.append('subsubcategory', selectedSubSubcategory);
        }

        const queryString = params.toString();
        const url = queryString ? `${endpoint}?${queryString}` : endpoint;

        

        const response = await fetch(url);
        if (!response.ok) {
          throw new Error(`Response status: ${response.status}`);
        }

        const json = await response.json();

        if (json.result === 'success' && json.data) {
          setProducts(json.data);
        } else {
          setProducts([]);
        }
      } catch (err) {
        console.error('Error fetching products:', err);
        setError(err instanceof Error ? err.message : 'Failed to load products');
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchProductsWithFilters();
  }, [selectedRoomType, selectedProductCategory, selectedSubcategory, selectedSubSubcategory]);

  // Transform products first
  const transformedProducts = products.map(transformProduct);

  // Extract available colors from transformed products
  useEffect(() => {
    if (transformedProducts.length > 0) {
      const colors = new Set<string>();
      transformedProducts.forEach((product) => {
        if (product.colors && Array.isArray(product.colors)) {
          product.colors.forEach((colorObj: any) => {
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
  }, [transformedProducts.length, JSON.stringify(transformedProducts.map(p => p.colors))]);

  // Apply filters
  let filteredProducts = [...transformedProducts];

  // Search filter
  if (searchQuery.trim()) {
    const query = searchQuery.toLowerCase().trim();
    const searchWords = query.split(/\s+/);
    filteredProducts = filteredProducts.filter((p: Product) => {
      const nameText = p.name.toLowerCase();
      const brandText = p.brand.toLowerCase();
      const descText = (p.description || '').toLowerCase();
      const combinedText = `${nameText} ${brandText} ${descText}`;
      return searchWords.every(word => combinedText.includes(word));
    });
  }

  // Price range filter
  if (priceRange !== 'all') {
    const [min, max] = priceRange.split('-').map(Number);
    filteredProducts = filteredProducts.filter((p: Product) => {
      const numericPrice = typeof p.price === 'string'
        ? parseFloat(p.price.replace(/,/g, ''))
        : p.price;
      if (max) {
        return numericPrice >= min && numericPrice <= max;
      } else {
        return numericPrice >= min;
      }
    });
  }

  // Color filter
  if (selectedColors.length > 0) {
    filteredProducts = filteredProducts.filter((p: Product) =>
      p.colors?.some((c) =>
        selectedColors.some(
          (selectedColor) =>
            selectedColor.toLowerCase() === c.name.toLowerCase()
        )
      )
    );
  }

  // Sort products
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    switch (sortBy) {
      case 'price-low':
        const priceA = typeof a.price === 'string' ? parseFloat(a.price.replace(/,/g, '')) : a.price;
        const priceB = typeof b.price === 'string' ? parseFloat(b.price.replace(/,/g, '')) : b.price;
        return priceA - priceB;
      case 'price-high':
        const priceA2 = typeof a.price === 'string' ? parseFloat(a.price.replace(/,/g, '')) : a.price;
        const priceB2 = typeof b.price === 'string' ? parseFloat(b.price.replace(/,/g, '')) : b.price;
        return priceB2 - priceA2;
      case 'newest':
        return (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0);
      case 'rating':
        return b.rating - a.rating;
      default:
        return 0;
    }
  });


  // Add this debugging effect after your existing useEffect hooks
  useEffect(() => {
    
    
    
    
    
    
    if (products.length > 0) {
      
      
    }
    
  }, [products, productsLoading, productsError, selectedRoomType, availableColors]);

  // Close modal when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (moreFiltersModalRef.current && !moreFiltersModalRef.current.contains(event.target as Node)) {
        setShowMoreFiltersModal(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Handler functions for filters
  const handleOpenMoreFilters = () => {
    setTempSelectedColors([...selectedColors]);
    setTempSortBy(sortBy);
    setTempSelectedProductCategory(selectedProductCategory);
    setTempSelectedSubcategory(selectedSubcategory);
    setTempSelectedSubSubcategory(selectedSubSubcategory);
    setColorSearchQuery('');
    setShowMoreFiltersModal(true);
  };

  const handleApplyMoreFilters = () => {
    setSelectedColors(tempSelectedColors);
    setSortBy(tempSortBy);
    setSelectedProductCategory(tempSelectedProductCategory);
    setSelectedSubcategory(tempSelectedSubcategory);
    setSelectedSubSubcategory(tempSelectedSubSubcategory);
    setShowMoreFiltersModal(false);
  };

  const handleClearMoreFilters = () => {
    // Clear temp states
    setTempSelectedColors([]);
    setTempSortBy('featured');
    setTempSelectedProductCategory('all');
    setTempSelectedSubcategory('all');
    setTempSelectedSubSubcategory('all');

    // Apply cleared states immediately
    setSelectedColors([]);
    setSortBy('featured');
    setSelectedProductCategory('all');
    setSelectedSubcategory('all');
    setSelectedSubSubcategory('all');

    // Close modal
    setShowMoreFiltersModal(false);
  };

  const handleClearAllFilters = () => {
    setSortBy('featured');
    setPriceRange('all');
    setSelectedColors([]);
    setSearchQuery('');
    setSelectedRoomType('all');
    setSelectedProductCategory('all');
    setSelectedSubcategory('all');
    setSelectedSubSubcategory('all');
  };

  // Filter colors based on search
  const filteredColors = availableColors.filter(color =>
    color.toLowerCase().includes(colorSearchQuery.toLowerCase())
  );

  const DESCRIPTION = "Discover our curated selection of premium furniture pieces, each designed to transform your space into a sanctuary of style and comfort.";

  return (
    <div className="min-h-screen bg-gray-50">
      <PageMeta title="Furniture"  desc={DESCRIPTION}/>
      {/* Hero Section */}
      <section className="relative py-20 bg-white">
        <div className="container-custom">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center max-w-4xl mx-auto"
          >
            <h1 className="font-serif text-4xl md:text-6xl text-gray-900 mb-6">
              Furniture Collections
            </h1>
            <p className="text-xl text-gray-600 mb-8 leading-relaxed">
              Discover our curated selection of premium furniture pieces, each designed to transform 
              your space into a sanctuary of style and comfort.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <div className="flex items-center text-gray-600">
                <Star className="w-5 h-5 text-yellow-500 fill-current mr-2" />
                <span className="font-medium">4.8 Average Rating</span>
              </div>
              <div className="hidden sm:block w-1 h-1 bg-gray-400 rounded-full" />
              <div className="text-gray-600">
                <span className="font-medium">{roomTypes.length}+ Categories</span>
              </div>
              <div className="hidden sm:block w-1 h-1 bg-gray-400 rounded-full" />
              <div className="text-gray-600">
                <span className="font-medium">Free Delivery</span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Shop by Category - Horizontal Slider from HomePage */}
      <section className="py-16 bg-gray-50">
        <div className="container-custom">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="font-serif text-3xl md:text-4xl mb-4">Shop by Category</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Discover our carefully curated collections designed for every space in your home
            </p>
          </motion.div>

          {/* Desktop Horizontal Swiper */}
          <div className="hidden md:block">
            <Swiper
              modules={[Navigation, Autoplay]}
              spaceBetween={24}
              slidesPerView="auto"
              navigation={true}
              autoplay={{
                delay: 4000,
                disableOnInteraction: false,
              }}
              className="room-types-swiper"
              style={{
                paddingBottom: '16px',
                '--swiper-navigation-color': '#000',
                '--swiper-navigation-size': '20px',
              } as any}
            >
              {roomTypes.map((roomType, index) => (
                <SwiperSlide key={roomType.id} style={{ width: '320px' }}>
                  <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                    className="group cursor-pointer"
                  >
                    <Link to={`/category/${roomType.id}`}>
                      <div className="relative aspect-[4/3] overflow-hidden rounded-lg mb-4">
                        <img
                          src={roomType.image}
                          alt={roomType.name}
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                        />
                        <div className="absolute inset-0 bg-black/20 group-hover:bg-black/30 transition-all duration-300" />
                        <div className="absolute bottom-4 left-4 text-white">
                          <h3 className="font-serif text-xl mb-1 text-white font-bold">{roomType.name}</h3>
                          <p className="text-sm text-white/80">{roomType.description}</p>
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                </SwiperSlide>
              ))}
            </Swiper>
          </div>

          {/* Mobile Swiper */}
          <div className="md:hidden">
            <Swiper
              modules={[Pagination]}
              spaceBetween={16}
              slidesPerView={1.1}
              pagination={{ clickable: true }}
              className="room-types-mobile-swiper"
              style={{
                paddingBottom: '40px',
                '--swiper-pagination-color': '#000',
                '--swiper-pagination-bullet-inactive-color': '#999',
              } as any}
            >
              {roomTypes.map((roomType, index) => (
                <SwiperSlide key={roomType.id}>
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                    className="group cursor-pointer"
                  >
                    <Link to={`/category/${roomType.id}`}>
                      <div className="relative aspect-[16/9] overflow-hidden rounded-lg mb-4">
                        <img
                          src={roomType.image}
                          alt={roomType.name}
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                        />
                        <div className="absolute inset-0 bg-black/20 group-hover:bg-black/30 transition-all duration-300" />
                        <div className="absolute bottom-4 left-4 text-white">
                          <h3 className="font-serif text-xl mb-1 text-white">{roomType.name}</h3>
                          <p className="text-sm text-white/80">{roomType.description}</p>
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                </SwiperSlide>
              ))}
            </Swiper>
          </div>
        </div>
      </section>

      {/* Featured Products Section */}
      <section className="py-16 bg-white">
        <div className="container-custom">
          <div className="mb-8">
            <h2 className="font-serif text-3xl md:text-4xl text-gray-900 mb-2">
              Featured Products
            </h2>
            <p className="text-gray-600">
              Handpicked pieces from our premium collections
            </p>
          </div>

          {/* FILTERS SECTION */}
          <div className="bg-gray-50 p-6 rounded-lg shadow-sm mb-8">
            {/* Main Filters Row */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
              {/* Search - 5 columns */}
              <div className="md:col-span-5">
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Search products..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full px-4 py-2.5 pl-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-black outline-none"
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
                  onChange={(e) => setSelectedRoomType(e.target.value)}
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-black outline-none"
                  disabled={productsLoading}
                >
                  <option value="all">All Rooms</option>
                  {roomTypes.map(room => (
                    <option key={room.id} value={room.id}>{room.name}</option>
                  ))}
                </select>
              </div>

              {/* Price Range - 2 columns */}
              <div className="md:col-span-2">
                <select
                  value={priceRange}
                  onChange={(e) => setPriceRange(e.target.value)}
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-black focus:border-black outline-none"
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
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-gray-700 bg-white hover:bg-gray-100 rounded-lg transition-colors border border-gray-300"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
                  </svg>
                  More Filters
                  {(selectedColors.length > 0 || sortBy !== "featured" || selectedProductCategory !== "all" || selectedSubcategory !== "all" || selectedSubSubcategory !== "all") && (
                    <span className="bg-black text-white text-xs px-2 py-0.5 rounded-full">
                      {[
                        selectedColors.length > 0 ? 1 : 0,
                        sortBy !== "featured" ? 1 : 0,
                        selectedProductCategory !== "all" ? 1 : 0,
                        selectedSubcategory !== "all" ? 1 : 0,
                        selectedSubSubcategory !== "all" ? 1 : 0,
                      ].reduce((a, b) => a + b, 0)}
                    </span>
                  )}
                </button>
              </div>

              {/* Clear Filters Button - 1 column */}
              <div className="md:col-span-1">
                <button
                  onClick={handleClearAllFilters}
                  disabled={sortBy === "featured" && priceRange === "all" && selectedColors.length === 0 && !searchQuery.trim() && selectedRoomType === 'all' && selectedProductCategory === 'all' && selectedSubcategory === 'all' && selectedSubSubcategory === 'all'}
                  className={`w-full px-3 py-2.5 text-sm font-medium rounded-lg border transition-colors ${sortBy === "featured" && priceRange === "all" && selectedColors.length === 0 && !searchQuery.trim() && selectedRoomType === 'all' && selectedProductCategory === 'all' && selectedSubcategory === 'all' && selectedSubSubcategory === 'all'
                    ? "bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed"
                    : "bg-white text-gray-700 hover:text-gray-900 border-gray-300 hover:border-gray-400"
                    }`}
                >
                  Clear
                </button>
              </div>
            </div>

            {/* View Mode Toggle */}
            <div className="flex items-center justify-end gap-2 mt-4">
              <span className="text-sm text-gray-600 mr-2">View:</span>
              <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 ${viewMode === 'grid' ? 'bg-gray-200' : 'bg-white'} transition-colors`}
                  title="Grid view"
                >
                  <Grid className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2 ${viewMode === 'list' ? 'bg-gray-200' : 'bg-white'} transition-colors`}
                  title="List view"
                >
                  <List className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Products Loading State */}
          {productsLoading && (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-gray-900 mx-auto mb-4"></div>
              <p className="text-gray-600">Loading products...</p>
            </div>
          )}

          {/* Products Error State */}
          {productsError && (
            <div className="text-center py-12">
              <p className="text-red-600 mb-4">Error loading products: {productsError}</p>
              <button
                onClick={() => window.location.reload()}
                className="bg-black text-white px-6 py-2 rounded hover:bg-gray-800 transition-colors inline-flex items-center"
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                Retry
              </button>
            </div>
          )}

          {/* Products Grid/List */}
          {!productsLoading && !productsError && (
            <>
              {viewMode === 'grid' ? (
                <div className="grid gap-0 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {sortedProducts.slice(0, 8).map((product, index) => (
                    <LuxuryProductCard
                      key={product.id}
                      product={product}
                      index={index}
                      variant="detailed"
                      showWishlist={true}
                      showRating={true}
                      showAddToCart={true}
                      className="shadow-sm hover:shadow-md transition-all duration-300"
                    />
                  ))}
                </div>
              ) : (
                <div className="space-y-4">
                  {sortedProducts.slice(0, 8).map((product, index) => (
                    <motion.div
                      key={product.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: index * 0.05 }}
                      className="bg-white rounded-lg shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden"
                    >
                      <Link to={`/product/${product.id}`} className="flex flex-col sm:flex-row gap-4 p-4">
                        {/* Product Image */}
                        <div className="relative w-full sm:w-48 h-48 sm:h-32 flex-shrink-0 bg-gray-100 rounded-lg overflow-hidden">
                          <img
                            src={product.front_png || product.images?.[0]}
                            alt={product.name}
                            className="w-full h-full object-cover"
                          />
                          {product.isNew && (
                            <span className="absolute top-2 left-2 bg-black text-white text-xs px-2 py-1 rounded">
                              New
                            </span>
                          )}
                          {!product.inStock && (
                            <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                              <span className="text-white text-sm font-medium">Out of Stock</span>
                            </div>
                          )}
                        </div>

                        {/* Product Info */}
                        <div className="flex-1 flex flex-col justify-between min-w-0">
                          <div>
                            <h3 className="font-medium text-gray-900 text-base mb-1 truncate">
                              {product.name}
                            </h3>
                            <p className="text-sm text-gray-500 mb-2">{product.brand}</p>
                            {product.description && (
                              <p className="text-sm text-gray-600 line-clamp-2 mb-2">
                                {product.description}
                              </p>
                            )}
                            {/* Colors */}
                            {product.colors && product.colors.length > 0 && (
                              <div className="flex items-center gap-2 mb-2">
                                <span className="text-xs text-gray-500">Colors:</span>
                                <div className="flex gap-1">
                                  {product.colors.slice(0, 5).map((color, idx) => (
                                    <div
                                      key={idx}
                                      className="w-4 h-4 rounded-full border border-gray-300"
                                      style={{ backgroundColor: color.hex }}
                                      title={color.name}
                                    />
                                  ))}
                                  {product.colors.length > 5 && (
                                    <span className="text-xs text-gray-500">+{product.colors.length - 5}</span>
                                  )}
                                </div>
                              </div>
                            )}
                          </div>

                          {/* Price and Actions */}
                          <div className="flex items-center justify-between mt-2">
                            <div>
                              <div className="flex items-baseline gap-2">
                                <span className="text-lg font-semibold text-gray-900">
                                  {typeof product.price === 'string' ? product.price : product.price.toLocaleString()} AED
                                </span>
                                {product.originalPrice && (
                                  <span className="text-sm text-gray-500 line-through">
                                    {typeof product.originalPrice === 'string' ? product.originalPrice : product.originalPrice.toLocaleString()} AED
                                  </span>
                                )}
                              </div>
                              {product.stock && (
                                <p className="text-xs text-gray-500 mt-1">
                                  {product.stock > 10 ? 'In Stock' : `Only ${product.stock} left`}
                                </p>
                              )}
                            </div>

                            {/* Quick Actions */}
                            <div className="flex items-center gap-2">
                              <button
                                onClick={(e) => {
                                  e.preventDefault();
                                  // Add to wishlist logic
                                }}
                                className="p-2 rounded-full hover:bg-gray-100 transition-colors"
                                title="Add to wishlist"
                              >
                                <Heart className="w-5 h-5 text-gray-600" />
                              </button>
                              <button
                                onClick={(e) => {
                                  e.preventDefault();
                                  // Quick view logic
                                }}
                                className="p-2 rounded-full hover:bg-gray-100 transition-colors"
                                title="Quick view"
                              >
                                <Eye className="w-5 h-5 text-gray-600" />
                              </button>
                              <button
                                onClick={(e) => {
                                  e.preventDefault();
                                  // Add to cart logic
                                }}
                                disabled={!product.inStock}
                                className="px-4 py-2 bg-black text-white text-sm rounded hover:bg-gray-800 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
                              >
                                <ShoppingCart className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </Link>
                    </motion.div>
                  ))}
                </div>
              )}

              {/* No Products Message */}
              {sortedProducts.length === 0 && (
                <div className="text-center py-12">
                  <p className="text-gray-600">No products found for the selected category.</p>
                </div>
              )}
            </>
          )}

          {/* View All Products Button */}
          {sortedProducts.length > 0 && (
            <div className="text-center mt-12">
              <Link
                to="/category/all"
                className="inline-flex items-center bg-black text-white px-8 py-4 font-medium hover:bg-gray-900 transition-colors uppercase tracking-wide"
              >
                View All Products
                <ArrowRight className="w-4 h-4 ml-2" />
              </Link>
            </div>
          )}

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
                                className={`px-3 sm:px-4 py-2.5 sm:py-3 rounded-lg border-2 text-sm font-medium transition-colors ${tempSortBy === option.value
                                    ? "border-black bg-gray-100 text-black"
                                    : "border-gray-200 hover:border-gray-300 text-gray-700"
                                  }`}
                              >
                                {option.label}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Category Section - Always visible */}
                        <div>
                          <h3 className="font-medium text-gray-900 mb-3 text-sm sm:text-base">Category</h3>
                          <select
                            value={tempSelectedProductCategory}
                            onChange={(e) => {
                              setTempSelectedProductCategory(e.target.value);
                              setTempSelectedSubcategory('all');
                              setTempSelectedSubSubcategory('all');
                            }}
                            className="w-full px-3 sm:px-4 py-2.5 sm:py-3 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-black focus:border-black outline-none"
                          >
                            <option value="all">All Categories</option>
                            {PRODUCT_CATEGORIES.map((cat) => (
                              <option key={cat.id} value={cat.name}>{cat.name}</option>
                            ))}
                          </select>
                        </div>

                        {/* Subcategory Section - Show when room type or category is selected */}
                        {tempAvailableSubcategories.length > 0 && (
                          <div>
                            <h3 className="font-medium text-gray-900 mb-3 text-sm sm:text-base">Subcategory</h3>
                            <select
                              value={tempSelectedSubcategory}
                              onChange={(e) => {
                                setTempSelectedSubcategory(e.target.value);
                                setTempSelectedSubSubcategory('all');
                              }}
                              className="w-full px-3 sm:px-4 py-2.5 sm:py-3 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-black focus:border-black outline-none"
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
                              className="w-full px-3 sm:px-4 py-2.5 sm:py-3 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-black focus:border-black outline-none"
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
                              className="w-full px-3 sm:px-4 py-2 sm:py-2.5 pl-9 sm:pl-10 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-black focus:border-black outline-none"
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
                                    const container = document.getElementById('furniture-color-scroll-container');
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
                                  id="furniture-color-scroll-container"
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
                                        className="w-4 h-4 text-black rounded focus:ring-2 focus:ring-black"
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
                                    const container = document.getElementById('furniture-color-scroll-container');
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
                          className="px-4 sm:px-6 py-2 sm:py-2.5 text-xs sm:text-sm font-medium text-white bg-black hover:bg-gray-800 rounded-lg transition-colors"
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
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-16" style={{ backgroundColor: '#FAF6E7' }}>
        <div className="container-custom">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-3xl mx-auto"
          >
            <h2 className="font-serif text-3xl md:text-4xl text-gray-900 mb-6">
              Need Help Choosing?
            </h2>
            <p className="text-gray-600 text-lg mb-8">
              Our design experts are here to help you create the perfect space. 
              Get personalized recommendations and styling advice.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/virtual-stores"
                className="bg-black text-white px-8 py-4 font-medium hover:bg-gray-900 transition-colors uppercase tracking-wide"
              >
                Explore Virtual Showrooms
              </Link>
              <button className="border border-black text-black px-8 py-4 font-medium hover:bg-black hover:text-white transition-colors uppercase tracking-wide">
                Book Design Consultation
              </button>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default FurniturePage;