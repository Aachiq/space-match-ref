import { ProductCatgeoriesType, RoomTabItem, RoomTypeItem, SubcategoryToCategory, SubSubcategoriesMapType } from "@/types/home.types";

// Categories from database
export const PRODUCT_CATEGORIES: ProductCatgeoriesType[] = [
  { id: 1, name: "Furniture" },
  { id: 2, name: "Appliances" },
  { id: 3, name: "Lighting" },
  { id: 4, name: "Decor & Accessories" },
  { id: 5, name: "Outdoor" },
  { id: 6, name: "Bedding" },
  { id: 7, name: "Kitchen & Dining" },
  { id: 8, name: "Bathroom" }
];

// Room types data from HomePage
export const roomTypes: RoomTypeItem[] = [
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

// Room tabs structure (same as CategoryPage)
export const roomTabs: Record<string, RoomTabItem> = {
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
      "Rugs", "Curtains & Blinds", "Room Fragrance & Diffusers",
      "Sheets", "Matress", "Duvets & Covers", "Pillows", "Mattress Protection",
      "Bedcovers & Quilts", "Throws & Blankets", "Cushions"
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
      "Decorative Trays",
      "Kitchenware", "Tableware", "Drinkware", "Dining Accessories", "Kitchen Linen"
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
      "Artificial Plants & Planters", "Wall Art & Paintings", "Room Fragrance & Diffusers",
      "Towels & Bath Linen", "Bathroom Accessories", "Toilet Accessories",
      "Bathroom Storage", "Bathroom Mirrors", "Bathroom Decor"
    ],
  },
};

// Mapping of subcategories to their category (based on database)
export const subcategoryToCategory: SubcategoryToCategory = {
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

  // Bedding (category_id: 6)
  "Sheets": "Bedding",
  "Matress": "Bedding",
  "Duvets & Covers": "Bedding",
  "Pillows": "Bedding",
  "Mattress Protection": "Bedding",
  "Bedcovers & Quilts": "Bedding",
  "Throws & Blankets": "Bedding",
  "Cushions": "Bedding",

  // Toilet/Bathroom specific subcategories
  "Vanity Units": "Furniture",
  "Wall Cabinets & Storage": "Furniture",
  "Towel Racks & Holders": "Decor & Accessories",
  "Bathroom Shelving": "Furniture",
  "Lighting Fixtures": "Lighting",
  "Soap Dispensers & Holders": "Decor & Accessories",
  "Toilet Paper Holders": "Decor & Accessories",
  "Bathroom Rugs": "Decor & Accessories",

  // Kitchen & Dining (category_id: 7)
  "Kitchenware": "Kitchen & Dining",
  "Tableware": "Kitchen & Dining",
  "Drinkware": "Kitchen & Dining",
  "Dining Accessories": "Kitchen & Dining",
  "Kitchen Linen": "Kitchen & Dining",

  // Bathroom (category_id: 8)
  "Towels & Bath Linen": "Bathroom",
  "Bathroom Accessories": "Bathroom",
  "Toilet Accessories": "Bathroom",
  "Shower Accessories": "Bathroom",
  "Bathroom Storage": "Bathroom",
  "Bathroom Mirrors": "Bathroom",
  "Bathroom Decor": "Bathroom"
};

export const subSubcategoriesMap: SubSubcategoriesMapType = {
  "Sofas & Sectionals": ["3-Seater Sofas", "L-Shaped Sofas", "Modular Sofas", "Loveseats", "Recliner Sofas", "2-Seater Sofas", "1-Seater Sofas"],
  "Armchairs & Accent Chairs": ["Wing Chairs", "Lounge Chairs", "Swivel Chairs", "Rocking Chairs", "Club Chairs", "Dining Chair", "Seating ball"],
  "Coffee Tables": ["Wood Coffee Tables", "Glass Coffee Tables", "Marble Coffee Tables", "Storage Coffee Tables"],
  "Side Tables": ["Round Side Tables", "Square Side Tables", "Nesting Tables"],
  "Console Tables": ["Entryway Consoles", "Storage Consoles", "Glass Console Tables"],
  "TV Units & Media Consoles": ["Low TV Units", "Wall-Mounted Units", "Media Cabinets"],
  "Bookcases & Shelving": ["Open Bookcases", "Wall-Mounted Shelves", "Ladder Shelves", "Corner Shelving"],
  "Cabinets & Storage Units": ["Sideboards", "Storage Cabinets", "Tall Cabinets", "Pantry Cabinets"],
  "Dining Tables": ["Round Tables", "Rectangular Tables", "Extendable Tables", "Bar Tables"],
  "Dining Chairs & Benches": ["Upholstered Chairs", "Wooden Chairs", "Dining Benches", "Set of 2 4 Chairs"],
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
  "Sitting Ball": ["Sitting Ball"],

  // Kitchen & Dining sub-subcategories
  "Kitchenware": ["Cookware Sets", "Frying Pans", "Sauce Pans", "Sauté Pans", "Grill Pans", "Woks", "Stock Pots", "Casserole Pots", "Dutch Ovens", "Roasting Pans", "Baking Trays", "Bakeware Sets", "Mixing Bowls", "Measuring Cups & Spoons", "Kitchen Utensils", "Spatulas", "Ladles", "Tongs", "Whisks", "Peelers", "Graters", "Chopping Boards", "Kitchen Knives", "Knife Blocks", "Can Openers", "Bottle Openers", "Colanders & Strainers", "Food Storage Containers", "Storage Jars", "Spice Jars", "Bread Bins", "Kitchen Organizers", "Serving Trays", "Serving Bowls", "Serving Platters", "Salad Bowls"],
  "Tableware": ["Dinner Plates", "Side Plates", "Bowls", "Dinner Sets", "Charger Plates", "Serving Plates", "Cutlery Sets", "Forks", "Spoons", "Table Knives"],
  "Drinkware": ["Water Glasses", "Wine Glasses", "Champagne Glasses", "Cocktail Glasses", "Tumblers", "Mugs", "Cups & Saucers", "Coffee Cups", "Tea Cups", "Pitchers & Jugs", "Carafes"],
  "Dining Accessories": ["Placemats", "Coasters", "Napkin Rings", "Serving Stands", "Cake Stands", "Salt & Pepper Shakers", "Oil & Vinegar Sets"],
  "Kitchen Linen": ["Kitchen Towels", "Tea Towels", "Dish Towels", "Aprons", "Oven Gloves", "Pot Holders", "Napkins", "Tablecloths", "Table Runners", "Fabric Placemats"],

  // Bathroom sub-subcategories
  "Towels & Bath Linen": ["Bath Towels", "Hand Towels", "Face Towels", "Bath Sheets", "Towel Sets", "Bathrobes", "Bath Mats"],
  "Bathroom Accessories": ["Soap Dispensers", "Soap Dishes", "Toothbrush Holders", "Tumblers", "Tissue Box Covers", "Cotton Pad Holders", "Cotton Bud Holders", "Vanity Trays", "Bathroom Sets"],
  "Toilet Accessories": ["Toilet Brushes", "Toilet Brush Holders", "Toilet Roll Holders", "Spare Toilet Roll Holders", "Toilet Bins", "Toilet Seat Covers", "Toilet Plungers"],
  "Shower Accessories": ["Shower Curtains", "Shower Curtain Rings", "Shower Caddies", "Shower Shelves", "Shower Mats", "Bath Pillows", "Loofahs & Sponges", "Shower Squeegees"],
  "Bathroom Storage": ["Laundry Baskets", "Wall Shelves", "Storage Baskets", "Under Sink Storage", "Vanity Organizers", "Towel Racks", "Storage Trolleys"],
  "Bathroom Mirrors": ["Bathroom Mirrors", "LED Mirrors", "Magnifying Mirrors", "Wall Mirrors"],
  "Bathroom Decor": ["Decorative Trays", "Candles", "Diffusers", "Decorative Jars", "Small Plants", "Decorative Baskets"],

  // Bedding sub-subcategories
  "Sheets": ["Sheet Set", "Fitted Sheet", "Flat Sheet"],
  "Matress": ["Memory Foam Mattress", "Spring Mattress", "Hybrid Mattress", "Latex Mattress", "Orthopedic Mattress"],
  "Duvets & Covers": ["Duvet", "Duvet Cover", "Duvet Set"],
  "Pillows": ["Sleeping Pillow", "Pillowcase", "Pillow Protector"],
  "Mattress Protection": ["Mattress Cover", "Mattress Protector", "Mattress Topper"],
  "Bedcovers & Quilts": ["Bedcover", "Quilt", "Coverlet"],
  "Throws & Blankets": ["Throw", "Blanket"],
  "Cushions": ["Cushion", "Cushion Cover", "Cushion Insert"]
};

export const roomTypeToCategories: SubSubcategoriesMapType = {
  "living-room": ["Furniture", "Lighting", "Decor & Accessories"],
  "bedroom": ["Furniture", "Lighting", "Decor & Accessories", "Bedding"],
  "dining-room": ["Furniture", "Lighting", "Decor & Accessories"],
  "office": ["Furniture", "Lighting", "Decor & Accessories"],
  "kitchen": ["Furniture", "Appliances", "Lighting", "Decor & Accessories", "Kitchen & Dining"],
  "entryway": ["Furniture", "Lighting", "Decor & Accessories"],
  "outdoor": ["Outdoor", "Lighting", "Decor & Accessories"],
  "toilet": ["Furniture", "Lighting", "Decor & Accessories", "Bathroom"]
};

export const ROOM_TYPE_MAPPING: { [key: string]: string } = {
  "living-room": "Living Room",
  "bedroom": "Bedroom",
  "dining-room": "Dining Room",
  "office": "Office",
  "kitchen": "Kitchen",
  "entryway": "Entryway",
  "outdoor": "Outdoor",
  "toilet": "Toilet",
};
