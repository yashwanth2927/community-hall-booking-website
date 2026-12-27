export type MenuDietType = 'veg' | 'nonveg';

export type VegCategory =
  | 'Welcome Drinks'
  | 'Starters'
  | 'Soups'
  | 'Main Course'
  | 'Rice and Breads'
  | 'Desserts';

export type NonVegCategory =
  | 'Welcome Drinks'
  | 'Starters'
  | 'Soups'
  | 'Main Course'
  | 'Rice and Breads'
  | 'Desserts';

export type MenuArtworkKind =
  | 'drink-rose'
  | 'drink-mint'
  | 'soup-tomato'
  | 'soup-corn'
  | 'soup-chicken'
  | 'soup-mutton'
  | 'sweet-pudding'
  | 'sweet-shahi';

export interface MenuItem {
  id: string;
  name: string;
  diet: MenuDietType;
  category: VegCategory | NonVegCategory;
  description: string;
  pricePerPlate: number;
  /** Optional web link to this dish's own photo */
  imageUrl?: string;
  /** Inline crisp dish illustration type for items without a generated photo */
  artworkKind?: MenuArtworkKind;
  tags: string[];
  noOnionGarlicFriendly?: boolean;
  jainFriendly?: boolean;
  halalFriendly?: boolean;
}

export const MENU_BACKGROUND_IMAGE = '/src/assets/images/banana_leaf_feast_bg_1796493898290.jpg';

export const VEG_CATEGORIES: VegCategory[] = [
  'Welcome Drinks',
  'Starters',
  'Soups',
  'Main Course',
  'Rice and Breads',
  'Desserts',
];

export const NON_VEG_CATEGORIES: NonVegCategory[] = [
  'Welcome Drinks',
  'Starters',
  'Soups',
  'Main Course',
  'Rice and Breads',
  'Desserts',
];

export const MENU_ITEMS: MenuItem[] = [
  // VEG - Welcome Drinks
  {
    id: 'veg-rose-badam',
    name: 'Rose & Almond Milk',
    diet: 'veg',
    category: 'Welcome Drinks',
    description: 'Chilled saffron-cardamom milk infused with rose petals and slivered almonds.',
    pricePerPlate: 45,
    artworkKind: 'drink-rose',
    tags: ['Pure Veg', 'Jain Option'],
    noOnionGarlicFriendly: true,
    jainFriendly: true,
  },

  {
    id: 'veg-mint-lime',
    name: 'Spiced Mint Lime Cooler',
    diet: 'veg',
    category: 'Welcome Drinks',
    description: 'Fresh garden mint, lime, roasted cumin, and sparkling spring water.',
    pricePerPlate: 35,
    artworkKind: 'drink-mint',
    tags: ['Pure Veg', 'No Onion/Garlic', 'Jain'],
    noOnionGarlicFriendly: true,
    jainFriendly: true,
  },

  // VEG - Starters
  {
    id: 'veg-paneer-tikka',
    name: 'Paneer Tikka',
    diet: 'veg',
    category: 'Starters',
    description: 'Char-grilled cottage cheese skewers marinated in spiced yogurt with mint chutney.',
    pricePerPlate: 95,
    tags: ['Pure Veg', 'Jain / No-Onion Option'],
    noOnionGarlicFriendly: true,
    jainFriendly: true,
  },

  {
    id: 'veg-gobi-manchurian',
    name: 'Gobi Manchurian',
    diet: 'veg',
    category: 'Starters',
    description: 'Crispy cauliflower florets tossed in tangy soy-ginger glaze and spring greens.',
    pricePerPlate: 75,
    tags: ['Pure Veg'],
    noOnionGarlicFriendly: false,
    jainFriendly: false,
  },

  // VEG - Main Course
  {
    id: 'veg-paneer-butter-masala',
    name: 'Paneer Butter Masala',
    diet: 'veg',
    category: 'Main Course',
    description: 'Soft cottage cheese simmered in creamy spiced tomato cashew gravy.',
    pricePerPlate: 130,
    tags: ['Pure Veg', 'Jain Option'],
    noOnionGarlicFriendly: true,
    jainFriendly: true,
  },

  {
    id: 'veg-dal-makhani',
    name: 'Slow-Simmered Dal Makhani',
    diet: 'veg',
    category: 'Main Course',
    description: 'Black lentils slow-cooked overnight with butter, ginger, and mild whole spices.',
    pricePerPlate: 105,
    tags: ['Pure Veg', 'No Onion/Garlic Option'],
    noOnionGarlicFriendly: true,
    jainFriendly: true,
  },

  // VEG - Rice and Breads
  {
    id: 'veg-biryani',
    name: 'Veg Biryani',
    diet: 'veg',
    category: 'Rice and Breads',
    description: 'Fragrant saffron basmati rice layered with garden vegetables, mint, and raita.',
    pricePerPlate: 140,
    tags: ['Pure Veg', 'Festival Favorite'],
    noOnionGarlicFriendly: true,
    jainFriendly: false,
  },

  // VEG - Desserts
  {
    id: 'veg-gulab-jamun',
    name: 'Gulab Jamun',
    diet: 'veg',
    category: 'Desserts',
    description: 'Warm khoya dumplings steeped in saffron cardamom rose syrup with pistachios.',
    pricePerPlate: 55,
    tags: ['Pure Veg', 'Jain', 'No Onion/Garlic'],
    noOnionGarlicFriendly: true,
    jainFriendly: true,
  },

  {
    id: 'veg-payasam',
    name: 'Payasam',
    diet: 'veg',
    category: 'Desserts',
    description: 'Traditional creamy vermicelli and milk pudding with ghee-roasted cashews & raisins.',
    pricePerPlate: 60,
    tags: ['Pure Veg', 'Jain', 'Traditional'],
    noOnionGarlicFriendly: true,
    jainFriendly: true,
  },

  {
    id: 'veg-rasmalai',
    name: 'Rasmalai',
    diet: 'veg',
    category: 'Desserts',
    description: 'Soft milk dumplings served chilled in saffron and cardamom cream.',
    pricePerPlate: 65,
    tags: ['Pure Veg', 'No Onion/Garlic', 'Jain'],
    noOnionGarlicFriendly: true,
    jainFriendly: true,
  },

  // NON-VEG - Starters
  {
    id: 'nonveg-chicken-65',
    name: 'Chicken 65',
    diet: 'nonveg',
    category: 'Starters',
    description: 'Crisp spiced boneless chicken tossed with curry leaves, green chillies, and lime.',
    pricePerPlate: 135,
    tags: ['Non-Veg', 'Halal Available'],
    halalFriendly: true,
  },

  {
    id: 'nonveg-fish-fry',
    name: 'Fish Fry',
    diet: 'nonveg',
    category: 'Starters',
    description: 'Pan-seared coastal spiced seer fish steaks served with pickled red onions.',
    pricePerPlate: 165,
    tags: ['Non-Veg', 'Coastal'],
    halalFriendly: true,
  },

  {
    id: 'nonveg-tandoori-chicken',
    name: 'Tandoori Chicken',
    diet: 'nonveg',
    category: 'Starters',
    description: 'Yogurt-marinated chicken roasted in a clay oven with smoky spices.',
    pricePerPlate: 150,
    tags: ['Non-Veg', 'Halal Available'],
    halalFriendly: true,
  },

  // NON-VEG - Main Course
  {
    id: 'nonveg-butter-chicken',
    name: 'Butter Chicken',
    diet: 'nonveg',
    category: 'Main Course',
    description: 'Tandoor-roasted chicken simmered in a smooth tomato and butter gravy.',
    pricePerPlate: 185,
    tags: ['Non-Veg', 'Halal Available'],
    halalFriendly: true,
  },

  {
    id: 'nonveg-kerala-fish-curry',
    name: 'Kerala Fish Curry',
    diet: 'nonveg',
    category: 'Main Course',
    description: 'Coastal fish simmered with coconut, curry leaves, and tangy tamarind.',
    pricePerPlate: 190,
    tags: ['Non-Veg'],
  },

  // NON-VEG - Rice and Breads
  {
    id: 'nonveg-chicken-biryani',
    name: 'Chicken Biryani',
    diet: 'nonveg',
    category: 'Rice and Breads',
    description: 'Dum-cooked basmati rice layered with spiced chicken and fresh mint.',
    pricePerPlate: 190,
    tags: ['Non-Veg', 'Halal Available'],
    halalFriendly: true,
  },

  // NON-VEG - Desserts
  {
    id: 'nonveg-egg-pudding',
    name: 'Egg Pudding',
    diet: 'nonveg',
    category: 'Desserts',
    description: 'Silky baked vanilla caramel custard pudding chilled with roasted nutmeg.',
    pricePerPlate: 70,
    artworkKind: 'sweet-pudding',
    tags: ['Contains Egg', 'Halal Available'],
    halalFriendly: true,
  },

  {
    id: 'nonveg-caramel-custard',
    name: 'Caramel Custard',
    diet: 'nonveg',
    category: 'Desserts',
    description: 'Silky baked egg custard topped with a smooth golden caramel sauce.',
    pricePerPlate: 65,
    tags: ['Non-Veg', 'No Onion/Garlic', 'Halal Available'],
    noOnionGarlicFriendly: true,
    halalFriendly: true,
  },
];

export function calculateFoodBreakdown(params: {
  selectedMenuIds: string[];
  vegGuests: number;
  nonVegGuests: number;
  foodSkipped: boolean;
}) {
  if (params.foodSkipped) {
    return {
      vegItems: [] as MenuItem[],
      nonVegItems: [] as MenuItem[],
      vegPerPlate: 0,
      nonVegPerPlate: 0,
      vegTotal: 0,
      nonVegTotal: 0,
      totalFoodCost: 0,
    };
  }

  const idSet = new Set(params.selectedMenuIds);
  const selectedItems = MENU_ITEMS.filter((item) => idSet.has(item.id));
  const vegItems = selectedItems.filter((i) => i.diet === 'veg');
  const nonVegItems = selectedItems.filter(
    (item) => item.diet === 'nonveg' || item.category === 'Welcome Drinks'
  );

  const vegPerPlate = vegItems.reduce((sum, i) => sum + i.pricePerPlate, 0);
  const nonVegPerPlate = nonVegItems.reduce((sum, i) => sum + i.pricePerPlate, 0);

  const safeVeg = Math.max(0, Math.round(params.vegGuests || 0));
  const safeNonVeg = Math.max(0, Math.round(params.nonVegGuests || 0));

  const vegTotal = vegPerPlate * safeVeg;
  const nonVegTotal = nonVegPerPlate * safeNonVeg;

  return {
    vegItems,
    nonVegItems,
    vegPerPlate,
    nonVegPerPlate,
    vegTotal,
    nonVegTotal,
    totalFoodCost: vegTotal + nonVegTotal,
  };
}
