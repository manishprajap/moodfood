import type { ProductTranslations } from "./localized-content";

export type Product = {
  id: string;
  name: string;
  category: string;
  cuisine: string;
  description: string;
  price: number;
  pack: string;
  weightGrams: number;
  vegetarian: boolean;
  frozen: boolean;
  ratingAverage?: number;
  ratingCount?: number;
  badge?: string;
  image: string;
  imagePosition?: string;
  ingredients?: string | null;
  storageInstructions?: string | null;
  allergenAdvice?: string | null;
  galleryImages?: string[] | null;
  nutrition?: {
    caloriesKcal: number;
    proteinGrams: number;
    carbohydratesGrams: number;
    fatGrams: number;
  } | null;
  translations?: ProductTranslations | null;
};

function labeledProduct(product: Omit<Product, "pack" | "weightGrams">): Product {
  return { ...product, pack: "500 g", weightGrams: 500 };
}

const freshKebabStorage =
  "Keep refrigerated upon purchase. All kebabs are cooked and ready to serve; heat in a microwave or shallow-fry in a pan on medium flame. If refrigerated, consume within 3 days. May be stored at -18°C for up to 1 week.";
const frozenKebabStorage =
  "Store at -18°C. Thaw to room temperature and shallow-fry until crisp. Consume within 1 week of purchase.";
const marinadeStorage =
  "Cook in an air fryer, microwave, or pan on medium flame. Do not store in the freezer. Consume within 24 hours of purchase.";
const vegetarianAllergenAdvice =
  "Prepared in a kitchen that also handles wheat (gluten), milk, nuts, peanuts, and soy. May contain traces of these allergens.";
const paneerAllergenAdvice =
  "Prepared in a kitchen that also handles wheat (gluten), milk, nuts, peanuts, and soy. May contain traces of these allergens. Contains milk products.";
const chickenAllergenAdvice =
  "Prepared in a kitchen that also handles wheat (gluten), milk, peanuts, and soy. May contain traces of these allergens. Contains milk products.";
const marinadeMeatAllergenAdvice =
  "Prepared in a kitchen that also handles wheat (gluten), milk, nuts, peanuts, and soy. May contain traces of these allergens. Contains milk products.";
const meatKebabAllergenAdvice =
  "Prepared in a kitchen that also handles wheat (gluten), milk, nuts, peanuts, and soy. May contain traces of these allergens. Contains chickpea.";
const chickenKebabIngredients =
  "Chicken, ginger, garlic, curd, salt, spices & condiments, mustard oil.";
const hariyaliChickenIngredients =
  "Chicken, ginger, garlic, mint, fresh coriander, green chillies, curd, salt, spices & condiments, mustard oil.";
const chickenTikkaImage =
  "https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=800&q=85";
const chickenKebabImage =
  "https://images.unsplash.com/photo-1529042410759-befb1204b468?auto=format&fit=crop&w=800&q=85";
const paneerImage =
  "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=800&q=85";

export const products: Product[] = [
  {
    id: "haryali-kebab",
    name: "Hariyali Kebab",
    category: "Kebabs",
    cuisine: "House special",
    description: "A blend of greens, bold spices and mashed potatoes crisped to perfection.",
    price: 325,
    pack: "500 g",
    weightGrams: 500,
    vegetarian: true,
    frozen: false,
    image:
      "https://images.unsplash.com/photo-1603360946369-dc9bb6258143?auto=format&fit=crop&w=800&q=85",
    ingredients:
      "Potatoes, peas, spinach, fresh coriander, green chillies, ginger, garlic, salt, spices & condiments, mustard oil.",
    storageInstructions: freshKebabStorage,
    allergenAdvice: vegetarianAllergenAdvice,
  },
  {
    id: "chicken-tikka-chapata",
    name: "Chicken Tikka Chatpata",
    category: "Kebabs",
    cuisine: "House special",
    description: "Marinated in chatpate spices, grilled till tender.",
    price: 500,
    pack: "500 g",
    weightGrams: 500,
    vegetarian: false,
    frozen: false,
    image: chickenTikkaImage,
    ingredients: chickenKebabIngredients,
    storageInstructions: freshKebabStorage,
    allergenAdvice: chickenAllergenAdvice,
  },
  {
    id: "awadhi-shammi",
    name: "Awadhi Shami Mutton",
    category: "Kebabs",
    cuisine: "Lucknowi",
    description: "The famed old-world recipe with the unforgettable taste of Lucknow.",
    price: 900,
    pack: "500 g",
    weightGrams: 500,
    vegetarian: false,
    frozen: false,
    image:
      "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=85",
    ingredients:
      "Mutton, onion, raw papaya, ginger, garlic, fresh coriander, mint, chickpea flour, salt, spices & condiments, mustard oil.",
    storageInstructions: freshKebabStorage,
    allergenAdvice: meatKebabAllergenAdvice,
  },
  labeledProduct({
    id: "afghani-paneer-tikka",
    name: "Afghani Paneer Tikka",
    category: "Kebabs",
    cuisine: "House special",
    description: "Soft paneer, rich creamy magic!",
    price: 425,
    vegetarian: true,
    frozen: false,
    image: paneerImage,
    ingredients:
      "Paneer, curd, fresh cream, ginger, garlic, salt, spices & condiments, mustard oil.",
    storageInstructions: freshKebabStorage,
    allergenAdvice: paneerAllergenAdvice,
  }),
  labeledProduct({
    id: "dadi-paneer-tikka",
    name: "Dadi's Paneer Tikka",
    category: "Kebabs",
    cuisine: "House special",
    description: "Old-school recipe of soft paneer, coated in fragrant spices.",
    price: 425,
    vegetarian: true,
    frozen: false,
    image: paneerImage,
    ingredients:
      "Paneer, curd, ginger, garlic, salt, spices & condiments, mustard oil.",
    storageInstructions: freshKebabStorage,
    allergenAdvice: paneerAllergenAdvice,
  }),
  labeledProduct({
    id: "hariyali-chicken-tikka",
    name: "Hariyali Chicken Tikka",
    category: "Kebabs",
    cuisine: "Mughlai",
    description: "A refreshing herby twist to your favourite chicken tikka.",
    price: 600,
    vegetarian: false,
    frozen: false,
    image: chickenTikkaImage,
    ingredients: hariyaliChickenIngredients,
    storageInstructions: freshKebabStorage,
    allergenAdvice: chickenAllergenAdvice,
  }),
  labeledProduct({
    id: "rustic-chicken-seekh",
    name: "Rustic Chicken Kebab",
    category: "Kebabs",
    cuisine: "House special",
    description: "Kebabs that are rustic at heart, rich in flavour.",
    price: 550,
    vegetarian: false,
    frozen: false,
    image: chickenKebabImage,
    ingredients:
      "Chicken, onion, raw papaya, ginger, garlic, fresh coriander, chickpea flour, salt, spices & condiments, mustard oil.",
    storageInstructions: freshKebabStorage,
    allergenAdvice: meatKebabAllergenAdvice,
  }),
  labeledProduct({
    id: "bhutta-kebab",
    name: "Bhutta Kebab",
    category: "Kebabs",
    cuisine: "House special",
    description: "Sweet corn, spicy crunch, total addiction!",
    price: 325,
    vegetarian: true,
    frozen: false,
    image:
      "https://images.unsplash.com/photo-1551754655-cd27e38d2076?auto=format&fit=crop&w=800&q=85",
    ingredients:
      "Potatoes, corn, green chillies, ginger, garlic, salt, spices & condiments, mustard oil.",
    storageInstructions: freshKebabStorage,
    allergenAdvice: vegetarianAllergenAdvice,
  }),
  labeledProduct({
    id: "hariyali-kebab-frozen",
    name: "Hariyali Kebab",
    category: "Frozen Foods",
    cuisine: "House special",
    description: "A blend of greens, bold spices and mashed potatoes crisped to perfection.",
    price: 325,
    vegetarian: true,
    frozen: true,
    image:
      "https://images.unsplash.com/photo-1603360946369-dc9bb6258143?auto=format&fit=crop&w=800&q=85",
    ingredients:
      "Potatoes, peas, spinach, fresh coriander, green chillies, ginger, garlic, salt, spices & condiments, mustard oil.",
    storageInstructions: frozenKebabStorage,
    allergenAdvice: vegetarianAllergenAdvice,
  }),
  labeledProduct({
    id: "bhutta-kebab-frozen",
    name: "Bhutta Kebab",
    category: "Frozen Foods",
    cuisine: "House special",
    description: "Sweet corn, spicy crunch, total addiction!",
    price: 325,
    vegetarian: true,
    frozen: true,
    image:
      "https://images.unsplash.com/photo-1551754655-cd27e38d2076?auto=format&fit=crop&w=800&q=85",
    ingredients:
      "Potatoes, corn, green chillies, ginger, garlic, salt, spices & condiments, mustard oil.",
    storageInstructions: frozenKebabStorage,
    allergenAdvice: vegetarianAllergenAdvice,
  }),
  labeledProduct({
    id: "dahi-ke-kebab-frozen",
    name: "Dahi Ke Kebab",
    category: "Frozen Foods",
    cuisine: "House special",
    description: "Melt-in-mouth from inside, crisp from outside.",
    price: 425,
    vegetarian: true,
    frozen: true,
    image:
      "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=800&q=85",
    ingredients:
      "Curd, paneer, onion, green chillies, ginger, salt, spices & condiments, bread crumbs, mustard oil.",
    storageInstructions: frozenKebabStorage,
    allergenAdvice:
      "Prepared in a kitchen that also handles wheat (gluten), milk, nuts, peanuts, and soy. Contains milk and wheat.",
  }),
  labeledProduct({
    id: "chicken-tikka-chatpata-frozen",
    name: "Chicken Tikka Chatpata",
    category: "Frozen Foods",
    cuisine: "House special",
    description: "Marinated in chatpate spices, grilled till tender.",
    price: 600,
    vegetarian: false,
    frozen: true,
    image: chickenTikkaImage,
    ingredients: chickenKebabIngredients,
    storageInstructions: frozenKebabStorage,
    allergenAdvice: chickenAllergenAdvice,
  }),
  labeledProduct({
    id: "hariyali-chicken-tikka-frozen",
    name: "Hariyali Chicken Tikka",
    category: "Frozen Foods",
    cuisine: "Mughlai",
    description: "A refreshing herby twist to your favourite chicken tikka.",
    price: 700,
    vegetarian: false,
    frozen: true,
    image: chickenTikkaImage,
    ingredients: hariyaliChickenIngredients,
    storageInstructions: frozenKebabStorage,
    allergenAdvice: chickenAllergenAdvice,
  }),
  labeledProduct({
    id: "rustic-chicken-kebab-frozen",
    name: "Rustic Chicken Kebab",
    category: "Frozen Foods",
    cuisine: "House special",
    description: "Kebabs that are rustic at heart, rich in flavour.",
    price: 600,
    vegetarian: false,
    frozen: true,
    image: chickenKebabImage,
    ingredients:
      "Chicken, onion, raw papaya, ginger, garlic, fresh coriander, chickpea flour, salt, spices & condiments, mustard oil.",
    storageInstructions: frozenKebabStorage,
    allergenAdvice: meatKebabAllergenAdvice,
  }),
  labeledProduct({
    id: "awadhi-shami-kebab-frozen",
    name: "Awadhi Shami Kebab",
    category: "Frozen Foods",
    cuisine: "Lucknowi",
    description: "The famed old-world recipe with the unforgettable taste of Lucknow.",
    price: 900,
    vegetarian: false,
    frozen: true,
    image:
      "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=85",
    ingredients:
      "Mutton, onion, raw papaya, ginger, garlic, fresh coriander, mint, chickpea flour, salt, spices & condiments, mustard oil.",
    storageInstructions: frozenKebabStorage,
    allergenAdvice: meatKebabAllergenAdvice,
  }),
  labeledProduct({
    id: "afghani-paneer-tikka-marinade",
    name: "Afghani Paneer Tikka Marinade",
    category: "Marinades",
    cuisine: "House special",
    description: "Soft paneer, rich creamy magic!",
    price: 425,
    vegetarian: true,
    frozen: false,
    badge: "Marinade",
    image: paneerImage,
    ingredients:
      "Paneer, curd, fresh cream, ginger, garlic, salt, spices & condiments, mustard oil.",
    storageInstructions: marinadeStorage,
    allergenAdvice: paneerAllergenAdvice,
  }),
  labeledProduct({
    id: "dadi-paneer-tikka-marinade",
    name: "Dadi's Paneer Tikka Marinade",
    category: "Marinades",
    cuisine: "House special",
    description: "Old-school recipe of soft paneer, coated in fragrant spices.",
    price: 425,
    vegetarian: true,
    frozen: false,
    badge: "Marinade",
    image: paneerImage,
    ingredients:
      "Paneer, curd, ginger, garlic, salt, spices & condiments, mustard oil.",
    storageInstructions: marinadeStorage,
    allergenAdvice: paneerAllergenAdvice,
  }),
  labeledProduct({
    id: "chicken-tikka-chatpata-marinade",
    name: "Chicken Tikka Chatpata Marinade",
    category: "Marinades",
    cuisine: "House special",
    description: "Marinated in chatpate spices, grilled till tender.",
    price: 600,
    vegetarian: false,
    frozen: false,
    badge: "Marinade",
    image: chickenTikkaImage,
    ingredients: chickenKebabIngredients,
    storageInstructions: marinadeStorage,
    allergenAdvice: chickenAllergenAdvice,
  }),
  labeledProduct({
    id: "hariyali-chicken-tikka-marinade",
    name: "Hariyali Chicken Tikka Marinade",
    category: "Marinades",
    cuisine: "House special",
    description: "A refreshing herby twist to your favourite chicken tikka.",
    price: 700,
    vegetarian: false,
    frozen: false,
    badge: "Marinade",
    image: chickenTikkaImage,
    ingredients: hariyaliChickenIngredients,
    storageInstructions: marinadeStorage,
    allergenAdvice: chickenAllergenAdvice,
  }),
  labeledProduct({
    id: "mutton-chaap-masaledar-marinade",
    name: "Mutton Chaap Masaledar Marinade",
    category: "Marinades",
    cuisine: "House special",
    description: "A royal chaap with fiery twist.",
    price: 900,
    vegetarian: false,
    frozen: false,
    badge: "Marinade",
    image:
      "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=85",
    ingredients:
      "Mutton, raw papaya, ginger, garlic, mint, fresh coriander, green chillies, curd, salt, spices & condiments, mustard oil.",
    storageInstructions: marinadeStorage,
    allergenAdvice: marinadeMeatAllergenAdvice,
  }),
  {
    id: "mini-veg-cutlets",
    name: "Mini veg cutlets",
    category: "Snacks",
    cuisine: "House special",
    description: "Crisp, bite-sized snacks made for sharing (or not).",
    price: 300,
    pack: "500 g",
    weightGrams: 500,
    vegetarian: true,
    frozen: true,
    image:
      "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=800&q=85",
  },
  {
    id: "andhra-chicken-marinade",
    name: "Andhra chicken marinade",
    category: "Marinades",
    cuisine: "Andhra",
    description: "A bold, warming marinade with the unmistakable taste of Andhra.",
    price: 350,
    pack: "500 g",
    weightGrams: 500,
    vegetarian: false,
    frozen: false,
    image:
      "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=800&q=85",
  },
  {
    id: "mughlai-chicken-curry",
    name: "Mughlai chicken curry",
    category: "Curries",
    cuisine: "Mughlai",
    description: "A comforting, slow-simmered favourite for the dinner table.",
    price: 475,
    pack: "500 g",
    weightGrams: 500,
    vegetarian: false,
    frozen: false,
    image:
      "/products/butter-chicken-1.jpeg",
    galleryImages: ["/products/butter-chicken-2.jpeg"],
  },
];

export const categories = ["All", "Kebabs", "Frozen Foods", "Marinades", "Curries", "Snacks"] as const;
export const minimumOrderGrams = 1000;
export const advanceOrderHours = 48;
export const whatsappNumber = "919599944745";

export function formatPrice(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}
