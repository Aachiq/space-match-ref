import { PRODUCT_CATEGORIES, roomTabs, roomTypeToCategories, subSubcategoriesMap } from "@/data/home";
import { Product } from "@/types";
import { ProductCatgeoriesType, RoomTabItem, SubcategoryToCategory } from "@/types/home.types";
import { FurnitureProductTransformingApi, FurnitureTransformedOutputProduct, TransformedProduct } from "@/types/product.types";

export const formatPrice = (price: number): string => {
  if (isNaN(price) || price === 0) return "0";
  return price.toLocaleString("en-US");
};

/* helper: kebab-case + replace & */
export const kebab = (str: string) =>
  str.replace(/&/g, "and").replace(/\s+/g, "-").toLowerCase();

export const parsePrice = (price: string | number): number => {
  if (price === null || price === undefined || price === "") return 0;
  if (typeof price === "number") return price;
  if (typeof price === "string") {
    const parsed = parseFloat(price.replace(/,/g, ""));
    return isNaN(parsed) ? 0 : parsed;
  }
  return 0;
};

export const parsePriceCart = (price: string | number): number => {
  if (typeof price === "number") return price;
  if (typeof price === "string") {
    return parseFloat(price.replace(/,/g, "")) || 0;
  }
  return 0;
};

export const getSourceBadgeColor = (source?: string) => {
  switch (source) {
    case 'designer':
      return 'bg-purple-100 text-purple-700';
    default:
      return 'bg-blue-100 text-blue-700';
  }
};

export const getSourceDisplayName = (source?: string) => {
  switch (source) {
    case 'designer':
      return 'Designer Collection';
    default:
      return 'Individual product';
  }
};


export const getColorHex = (colorName: string): string => {
  const colorMap: { [key: string]: string } = {
    'red': '#FF0000',
    'blue': '#0000FF',
    'green': '#00FF00',
    'yellow': '#FFFF00',
    'orange': '#FFA500',
    'purple': '#800080',
    'pink': '#FFC0CB',
    'brown': '#A52A2A',
    'black': '#000000',
    'white': '#FFFFFF',
    'gray': '#808080',
    'grey': '#808080',
    'beige': '#F5F5DC',
    'cream': '#F5F5DC',
    'navy': '#000080',
    'maroon': '#800000',
    'teal': '#008080',
    'silver': '#C0C0C0',
    'gold': '#FFD700'
  };

  const normalizedColor = colorName.toLowerCase().trim();
  return colorMap[normalizedColor] || '#000000';
};


export const transformArrivalProducts = (apiProduct: Product): TransformedProduct => {
  // Handle colors - use both 'colors' array and 'color' text fields from database
  let productColors: string[] = [];

  if (apiProduct.colors && Array.isArray(apiProduct.colors)) {
    productColors = apiProduct.colors.map(item => item.name);
  } else if (apiProduct.colors) {
    productColors = [apiProduct.colors];
  } else if (apiProduct.available_colors && Array.isArray(apiProduct.available_colors)) {
    productColors = apiProduct.available_colors.map(item => item.name);
  }

  // Clean up color names - handle nested quotes like "'Red'" -> "Red"
  productColors = productColors
    .filter(color => color && color.toString().trim()) // Remove empty/null colors
    .map(color => {
      let cleanColor = color.toString();
      // Remove outer quotes first, then inner quotes
      cleanColor = cleanColor.replace(/^["']|["']$/g, ''); // Remove outer quotes
      cleanColor = cleanColor.replace(/^["']|["']$/g, ''); // Remove inner quotes (in case of nested quotes)
      return cleanColor.trim();
    })
    .filter(color => color.length > 0); // Remove empty strings after cleaning

  // Parse prices to ensure they're numbers for calculations
  const parsedPrice = parsePriceCart(apiProduct.price || 0);
  const parsedOriginalPrice = apiProduct.retail_price ? parsePriceCart(apiProduct.retail_price) : undefined;


  return {
    id: apiProduct.id,
    name: apiProduct.name,
    brand: apiProduct.brand || 'Unknown Brand',
    front_png: apiProduct.front_png || '',
    additional_images: apiProduct.additional_images || [],
    designer: apiProduct.brand || 'Unknown Designer',
    price: parsedPrice,
    originalPrice: parsedOriginalPrice,
    currency: 'AED',
    images: [apiProduct.front_png || "", ...(apiProduct.additional_images || [])].filter(Boolean),
    colors: productColors.map((color: string) => ({
      name: color,
      hex: getColorHex(color),
    })),
    category: apiProduct.category?.toLowerCase() || 'furniture',
    subcategory: apiProduct.subcategory || '',
    rating: apiProduct.rating ?? 0,
    reviews: (apiProduct as any).review_count ?? apiProduct.reviews ?? 0,
    stock: apiProduct.stockQuantity || 0,
    description: apiProduct.description || '',
    inStock: (apiProduct.stockQuantity || 0) > 0,
    featured: apiProduct.featured ?? false,
    isNew: true, // All products from new arrivals API are new
    stockQuantity: apiProduct.stockQuantity || 0,
    materials: apiProduct.materials || '',
    dimensions: {
      length: apiProduct.dimensions?.length || 0,
      width: apiProduct.dimensions?.width || 0,
      height: apiProduct.dimensions?.height || 0
    },
    weight: apiProduct.weight || 0,
    features: [],
    warranty: apiProduct.warranty || '',
    careInstructions: apiProduct.careInstructions || '',
    assemblyRequired: apiProduct.assemblyRequired || false,
    style: apiProduct.style || '',
    roomType: apiProduct.roomType || '',
    sku: apiProduct.sku || '',
    countryOfOrigin: apiProduct.countryOfOrigin || '',
    finish: apiProduct.finish || '',
    shippingCost: apiProduct.shippingCost || 0,
    tags: apiProduct.tags || [],
    //
    side_png: apiProduct.side_png || '',
    detail_png: apiProduct.detail_png || '',
    lifestyle_png: apiProduct.lifestyle_png || '',
    discount: apiProduct.discount || 0,
    retail_price: apiProduct.retail_price || 0,
    vat_percent: apiProduct.vat_percent || 0,
  };
};

// Helper function to convert color names to hex values
export const getProductColorHex = (colorName: string): string => {
  const colorMap: { [key: string]: string } = {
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
    beige: "#F5F5DC",
    cream: "#F5F5DC",
    navy: "#000080",
    maroon: "#800000",
    teal: "#008080",
    silver: "#C0C0C0",
    gold: "#FFD700",
    walnut: "#8B4513",
    oak: "#B8860B",
    mahogany: "#C04000",
    cherry: "#DE3163",
    charcoal: "#36454F",
    taupe: "#483C32",
    natural: "#F5F5DC",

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

  };

  const normalizedColor = colorName.toLowerCase().trim();
  return colorMap[normalizedColor] || "#000000";
};

// ## BEST SELLERS HELPERS
// Helper function to convert color names to hex values
export const getBestSellerColorHex = (colorName: string): string => {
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
    default: "#000000",
  };

  const normalizedColor = colorName.toLowerCase().trim();
  return colorMap[normalizedColor] || colorMap["default"];
};

// Transform API product to match Product interface
export const transformBestSellerProduct = (apiProduct: any): Product => {
  // Handle colors - prioritize 'color' string field over unreliable 'colors' array
  let productColors = [];

  // First try to use the color string field
  if (apiProduct.color && typeof apiProduct.color === "string") {
    const colorString = apiProduct.color.trim();
    if (colorString) {
      productColors = colorString
        .split(",")
        .map((color: string) => color.trim())
        .filter((color: string) => color.length > 0);
    }
  }
  // Fallback to colors array
  else if (apiProduct.colors && Array.isArray(apiProduct.colors)) {
    productColors = apiProduct.colors;
  }

  // Clean up color names
  productColors = productColors
    .filter((color: string) => color && color.toString().trim())
    .map((color: string) => {
      let cleanColor = color.toString();
      cleanColor = cleanColor.replace(/^["']|["']$/g, "");
      cleanColor = cleanColor.replace(/^["']|["']$/g, "");
      return cleanColor.trim();
    })
    .filter((color: string) => color.length > 0);

  // Handle images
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
    stock: apiProduct.stock_quantity || 0,
    description: apiProduct.description || "",
    inStock: (apiProduct.stock_quantity || 0) > 0,
    featured: false,
    isNew: apiProduct.new_in || false,
    stockQuantity: apiProduct.stock_quantity || 0,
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

    // Bestseller-specific fields
    bestsellerRank: apiProduct.bestseller_rank,
    totalOrders: apiProduct.total_orders,
    totalQuantitySold: apiProduct.total_quantity_sold,
  };
};


// ## FURNITURE HOME PAGE
// Helper function to convert color names to hex values
export const getFurnitureProductColorHex = (colorName: string): string => {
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
export const transformFurnitureProduct = (apiProduct: FurnitureProductTransformingApi): FurnitureTransformedOutputProduct => {
  // Handle multiple color formats from API
  let productColors = [];

  if (apiProduct.color && typeof apiProduct.color === "string") {
    const colorString = apiProduct.color.trim();
    if (colorString) {
      productColors = colorString
        .split(",")
        .map((color: any) => color.trim())
        .filter((color: any) => color.length > 0);
    }
  } else if (apiProduct.colors && Array.isArray(apiProduct.colors)) {
    productColors = apiProduct.colors;
  } else if (apiProduct.available_colors && Array.isArray(apiProduct.available_colors)) {
    productColors = apiProduct.available_colors;
  }

  // Clean color strings
  productColors = productColors
    .filter((color: any) => color && color.toString().trim())
    .map((color: any) => {
      let cleanColor = color.toString();
      cleanColor = cleanColor.replace(/^["']|["']$/g, "");
      cleanColor = cleanColor.replace(/^["']|["']$/g, "");
      return cleanColor.trim();
    })
    .filter((color: any) => color.length > 0);

  return {
    id: apiProduct.id,
    slug: apiProduct.slug,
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
      hex: getFurnitureProductColorHex(color)
    })),
    category: apiProduct.category?.toLowerCase() || 'furniture',
    subcategory: apiProduct.subcategory || '',
    rating: apiProduct.rating ?? 0,
    reviews: apiProduct.review_count ?? apiProduct.reviews ?? 0,
    stock: apiProduct.stock_quantity || 0,
    description: apiProduct.description || '',
    inStock: (apiProduct.stock_quantity || 0) > 0,
    featured: apiProduct.featured ?? false,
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
    tags: apiProduct.tag ? [apiProduct.tag] : [],
    bestsellerRank: apiProduct.bestseller_rank,
    totalOrders: apiProduct.total_orders,
    totalQuantitySold: apiProduct.total_quantity_sold,
  };
};

// Get available subcategories based on selected room type and category
export const getAvailableSubcategories = (roomType: string, category: string, roomTabs: Record<string, RoomTabItem>, subcategoryToCategory: SubcategoryToCategory): string[] => {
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

// Get available subcategories for categories pages
export const getAvailableSubcategoriesForCategoryPage = (roomType: string, category: string, roomTabs: Record<string, RoomTabItem>, subcategoryToCategory: SubcategoryToCategory) => {
  if (roomType === 'all') return [];
  const allSubcatsForRoom = roomTabs[roomType as keyof typeof roomTabs]?.items || [];

  if (category === 'all') {
    return allSubcatsForRoom;
  }

  // Filter subcategories by category
  return allSubcatsForRoom.filter(subcat => subcategoryToCategory[subcat] === category);
};


// Get available categories based on selected room type
export const getAvailableCategories = (roomType: string): ProductCatgeoriesType[] => {
  if (roomType === 'all') return PRODUCT_CATEGORIES;

  // Get allowed categories for this room type from the mapping
  const allowedCategoryNames = roomTypeToCategories[roomType] || [];

  // Filter PRODUCT_CATEGORIES to only include allowed categories
  return PRODUCT_CATEGORIES.filter(cat => allowedCategoryNames.includes(cat.name));
};

// Helper function to convert color names to hex values
export const getProductByCatgeoryColorHex = (colorName: string): string => {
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


// mapper to structure roomType with its own subCategories
export const roomTypeWithSubcategories = Object.entries(roomTabs).map(([roomType, value]) => ({
  roomType: roomType,
  subcategories: value.items
})
);


export const getRoomTypeBySubCategory = (subCategory: string) => {
  return roomTypeWithSubcategories.filter((roomType) => roomType.subcategories.length > 0).find(item =>
    item.subcategories.includes(subCategory)
  )?.roomType;
}

// mapper to structure subCategory with its own subSubCategories
export const SubCatWithSubSubCategoriesArray = Object.entries(subSubcategoriesMap).map(([item, value]) => ({
  subCategory: item,
  subSubCategories: value
}))


// convert queryParams onject into string
export const queryParamsObjectToUrlString = (
    params?: Record<string, string | string[] | undefined> | URLSearchParams
): string => {
    if (!params) return "";

    const searchParams = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
      if (value === undefined) continue;

      if (Array.isArray(value)) {
          value.forEach((v) => {
              if (v !== "") searchParams.append(key, v);
          });
      } else {
          if (value !== "") searchParams.set(key, value);
      }
    }

    const querySearch = searchParams.toString();
    return querySearch ? `?${querySearch}` : "";
}