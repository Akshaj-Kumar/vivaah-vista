import { Craft3DPreset } from "../models/Product";

export interface SeedProductSpec {
  title: string;
  categorySlug: string;
  artisanSlug: string;
  material: string;
  craftingTechnique: string;
  dimensions: string;
  weightKg: number;
  color: string;
  basePrice: number;
  discountPrice?: number;
  stockQuantity: number;
  availableSizes: string[];
  customizationOptions: string[];
  productionTimeDays: number;
  model3dPreset: Craft3DPreset;
  model3dColors: { primary: string; secondary: string; accent: string };
  images: string[];
  shortStory: string;
  description: string;
  isTrending?: boolean;
  isBestSeller?: boolean;
  isNewArrival?: boolean;
  isFeatured?: boolean;
  collectionTags: string[];
}

const IMG = {
  pottery1: "https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=1000&q=80",
  pottery2: "https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=1000&q=80",
  pottery3: "https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=1000&q=80",
  ceramic1: "https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=1000&q=80",
  ceramic2: "https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=1000&q=80",
  ceramic3: "https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=1000&q=80",
  wood1: "https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=1000&q=80",
  wood2: "https://images.unsplash.com/photo-1582582621959-48d27397dc69?auto=format&fit=crop&w=1000&q=80",
  wood3: "https://images.unsplash.com/photo-1538688525198-9b88f6f53126?auto=format&fit=crop&w=1000&q=80",
  metal1: "https://images.unsplash.com/photo-1590422749897-47036da0b0ff?auto=format&fit=crop&w=1000&q=80",
  brass1: "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1000&q=80",
  copper1: "https://images.unsplash.com/photo-1584589167171-541ce45f1eea?auto=format&fit=crop&w=1000&q=80",
  jewel1: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=1000&q=80",
  jewel2: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=1000&q=80",
  textile1: "https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=1000&q=80",
  rug1: "https://images.unsplash.com/photo-1600166898405-da9535204843?auto=format&fit=crop&w=1000&q=80",
  carpet1: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1000&q=80",
  embroidery1: "https://images.unsplash.com/photo-1582738411706-bfc8e691d1c2?auto=format&fit=crop&w=1000&q=80",
  handloom1: "https://images.unsplash.com/photo-1528459801416-a9e53bbf4e17?auto=format&fit=crop&w=1000&q=80",
  bamboo1: "https://images.unsplash.com/photo-1595428774223-ef52624120d2?auto=format&fit=crop&w=1000&q=80",
  cane1: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=1000&q=80",
  jute1: "https://images.unsplash.com/photo-1590736969955-71cc94901144?auto=format&fit=crop&w=1000&q=80",
  bag1: "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=1000&q=80",
  leather1: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=1000&q=80",
  decor1: "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1000&q=80",
  wall1: "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1000&q=80",
  paint1: "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=1000&q=80",
  sculpt1: "https://images.unsplash.com/photo-1544967082-d9d25d867d66?auto=format&fit=crop&w=1000&q=80",
  stone1: "https://images.unsplash.com/photo-1577083552431-6e5fd01988ec?auto=format&fit=crop&w=1000&q=80",
  marble1: "https://images.unsplash.com/photo-1615529182904-14819c35db37?auto=format&fit=crop&w=1000&q=80",
  glass1: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1000&q=80",
  candle1: "https://images.unsplash.com/photo-1602874801007-bd458bb1b8b6?auto=format&fit=crop&w=1000&q=80",
  furn1: "https://images.unsplash.com/photo-1538688525198-9b88f6f53126?auto=format&fit=crop&w=1000&q=80",
  toy1: "https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&w=1000&q=80",
  gift1: "https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=1000&q=80",
  festive1: "https://images.unsplash.com/photo-1512909006721-3d6018887383?auto=format&fit=crop&w=1000&q=80",
  sustain1: "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=1000&q=80",
};

interface CategorySeedTemplate {
  categorySlug: string;
  preset: Craft3DPreset;
  colors: { primary: string; secondary: string; accent: string };
  imgs: string[];
  items: Array<{
    title: string;
    artisanSlug: string;
    material: string;
    technique: string;
    dimensions: string;
    weightKg: number;
    color: string;
    basePrice: number;
    discountPrice?: number;
    tags: string[];
    flags?: { trending?: boolean; bestSeller?: boolean; newArrival?: boolean; featured?: boolean };
  }>;
}

const TEMPLATES: CategorySeedTemplate[] = [
  {
    categorySlug: "handmade-pottery",
    preset: "amphora_vase",
    colors: { primary: "#2E5A88", secondary: "#F2ECE1", accent: "#C49A45" },
    imgs: [IMG.pottery1, IMG.pottery3, IMG.pottery2],
    items: [
      { title: "Jaipur Cobalt Quartz Amphora Vase", artisanSlug: "jaipur-blue-kiln-atelier", material: "Crushed Quartz & Mineral Glaze", technique: "Molded Quartz Paste & Hand-Painting", dimensions: "34 x 18 x 18 cm", weightKg: 2.1, color: "Cobalt & Warm Ivory", basePrice: 12400, discountPrice: 10800, tags: ["Earth & Kiln", "Global Masters"], flags: { trending: true, bestSeller: true, featured: true } },
      { title: "Oaxaca Barro Negro Burnished Vessel", artisanSlug: "taller-monte-alban", material: "Black Reduction Clay", technique: "River Quartz Burnishing & Pit Firing", dimensions: "28 x 22 x 22 cm", weightKg: 2.6, color: "Obsidian Sheen", basePrice: 3450, tags: ["Earth & Kiln", "Museum Editions"], flags: { trending: true, featured: true } },
      { title: "Bat Trang Terracotta Pouring Pitcher", artisanSlug: "bat-trang-mekong-craft", material: "Red River Stoneware Clay", technique: "Wheel-Thrown & Wood-Kiln Fired", dimensions: "22 x 14 x 14 cm", weightKg: 1.4, color: "Raw Terracotta", basePrice: 1450000, tags: ["Artisan Table"], flags: { newArrival: true } },
    ],
  },
  {
    categorySlug: "ceramic-art",
    preset: "amphora_vase",
    colors: { primary: "#8C9A84", secondary: "#EFE9DF", accent: "#A67C52" },
    imgs: [IMG.ceramic1, IMG.ceramic2, IMG.ceramic3],
    items: [
      { title: "Kyoto Anagama Ash-Glazed Tea Vessel", artisanSlug: "kiyomizu-earth-studio", material: "Shigaraki Stoneware", technique: "5-Day Red Pine Anagama Firing", dimensions: "16 x 14 x 14 cm", weightKg: 0.9, color: "Moss Ash Celadon", basePrice: 32000, discountPrice: 28500, tags: ["Kiln Masters", "Wabi-Sabi Living"], flags: { trending: true, bestSeller: true, featured: true } },
      { title: "Jingdezhen Hand-Painted Cloud Porcelain Jar", artisanSlug: "jingdezhen-suzhou-pavilion", material: "Kaolin Porcelain", technique: "Eggshell Throwing & Mineral Cobalt", dimensions: "26 x 19 x 19 cm", weightKg: 1.7, color: "Porcelain White & Indigo", basePrice: 1480, tags: ["Kiln Masters", "Collector Edition"], flags: { featured: true } },
      { title: "Iznik Botanical Glazed Ceramic Platter", artisanSlug: "anatolia-copper-kilim", material: "Quartz-Frit Ceramic", technique: "Underglaze Brushwork", dimensions: "35 x 35 x 5 cm", weightKg: 1.9, color: "Turquoise & Coral", basePrice: 5200, tags: ["Modern Heritage"], flags: { newArrival: true } },
    ],
  },
  {
    categorySlug: "wooden-handicrafts",
    preset: "carved_bowl",
    colors: { primary: "#7A4E2D", secondary: "#D8C0A2", accent: "#4A2E19" },
    imgs: [IMG.wood1, IMG.wood2, IMG.wood3],
    items: [
      { title: "Cotswold Turned English Walnut Fruit Bowl", artisanSlug: "cotswold-erzgebirge-makers", material: "Seasoned English Walnut", technique: "Hand Lathe Turning & Beeswax Buff", dimensions: "32 x 32 x 11 cm", weightKg: 1.6, color: "Rich Walnut", basePrice: 145, discountPrice: 128, tags: ["Forest & Grain", "Artisan Table"], flags: { bestSeller: true, featured: true } },
      { title: "Ubud Hand-Carved Reclaimed Teak Serving Tray", artisanSlug: "ubud-teak-cane-guild", material: "FSC Reclaimed Teak", technique: "Chisel Carving & Natural Oil Finish", dimensions: "48 x 30 x 4 cm", weightKg: 2.0, color: "Honey Teak", basePrice: 1180000, tags: ["Forest & Grain"], flags: { trending: true } },
      { title: "Kyoto Urushi Lacquered Cypress Bento Box", artisanSlug: "kiyomizu-earth-studio", material: "Hinoki Cypress & Urushi", technique: "Traditional Joinery & Tree Sap Lacquer", dimensions: "21 x 14 x 7 cm", weightKg: 0.7, color: "Chestnut Lacquer", basePrice: 24000, tags: ["Artisan Table"], flags: { newArrival: true } },
    ],
  },
  {
    categorySlug: "wood-carvings",
    preset: "sculpture_bust",
    colors: { primary: "#5C3D24", secondary: "#C4A484", accent: "#2B1D12" },
    imgs: [IMG.wood2, IMG.wood3, IMG.wood1],
    items: [
      { title: "Balinese Suar Wood Lotus Wall Medallion", artisanSlug: "ubud-teak-cane-guild", material: "Sustainably Sourced Suar Wood", technique: "Deep Relief Hand Chiseling", dimensions: "60 x 60 x 5 cm", weightKg: 4.5, color: "Smoked Amber Wood", basePrice: 2950000, discountPrice: 2650000, tags: ["Heirloom Carvings", "Gallery Pieces"], flags: { featured: true } },
      { title: "Oaxacan Hand-Carved Copal Winged Sculpture", artisanSlug: "taller-monte-alban", material: "Aromatic Copal Wood", technique: "Machete & Pocketknife Sculpting", dimensions: "26 x 19 x 12 cm", weightKg: 0.85, color: "Ochre & Terracotta", basePrice: 4100, tags: ["Gallery Pieces"], flags: { trending: true } },
      { title: "Chiang Mai Carved Teak Temple Relief Panel", artisanSlug: "chiang-mai-bamboo-silk", material: "Aged Northern Teak", technique: "Lanna Floral Bas-Relief", dimensions: "50 x 35 x 3.5 cm", weightKg: 3.1, color: "Espresso Teak", basePrice: 6800, tags: ["Heirloom Carvings"], flags: { newArrival: true } },
    ],
  },
  {
    categorySlug: "metal-handicrafts",
    preset: "sculpture_bust",
    colors: { primary: "#4A453E", secondary: "#B8863B", accent: "#2A2622" },
    imgs: [IMG.metal1, IMG.brass1, IMG.sculpt1],
    items: [
      { title: "Patan Hand-Hammered Seven-Metal Singing Bowl", artisanSlug: "himalayan-patan-foundry", material: "Bell Metal & Bronze Alloy", technique: "Anvil Hand-Hammering", dimensions: "22 x 22 x 11 cm", weightKg: 1.8, color: "Aged Antique Bronze", basePrice: 24500, discountPrice: 21900, tags: ["Forge & Fire", "Sacred Metal"], flags: { bestSeller: true, trending: true } },
      { title: "Bastar Lost-Wax Dhokra Ceremonial Bull", artisanSlug: "varanasi-moradabad-guild", material: "Beeswax-Cast Bell Metal", technique: "4,000-Year Lost-Wax Casting", dimensions: "24 x 12 x 19 cm", weightKg: 1.5, color: "Burnished Earth Bronze", basePrice: 8900, tags: ["Forge & Fire", "Indigenous Voices"], flags: { featured: true } },
      { title: "Moradabad Forged Iron Candle Sconce Pair", artisanSlug: "jaipur-blue-kiln-atelier", material: "Hand-Forged Wrought Iron", technique: "Hearth Hammering & Beeswax Seal", dimensions: "34 x 14 x 11 cm", weightKg: 2.2, color: "Matte Charcoal Iron", basePrice: 6400, tags: ["Forge & Fire"], flags: { newArrival: true } },
    ],
  },
  {
    categorySlug: "brass-products",
    preset: "brass_lantern",
    colors: { primary: "#C89B3C", secondary: "#70521B", accent: "#F5DEB3" },
    imgs: [IMG.brass1, IMG.metal1, IMG.decor1],
    items: [
      { title: "Fez Pierced Filigree Brass Medina Lantern", artisanSlug: "atlas-medina-craft", material: "Solid Hand-Pierced Brass", technique: "Traditional Fretwork Chisel Piercing", dimensions: "44 x 22 x 22 cm", weightKg: 2.8, color: "Antique Moroccan Brass", basePrice: 1850, discountPrice: 1620, tags: ["Golden Glow", "Medina Lights"], flags: { trending: true, bestSeller: true, featured: true } },
      { title: "Varanasi Hand-Engraved Solid Brass Lotus Urli", artisanSlug: "varanasi-moradabad-guild", material: "Cast Solid Brass", technique: "Sand Casting & Kanta Engraving", dimensions: "36 x 36 x 14 cm", weightKg: 4.2, color: "Brushed Temple Gold", basePrice: 14900, tags: ["Golden Glow", "Palace Interiors"], flags: { bestSeller: true } },
      { title: "Marrakech Hammered Brass Tea Serving Tray", artisanSlug: "atlas-medina-craft", material: "Heavy-Gauge Brass", technique: "Repoussé Chisel Embossing", dimensions: "45 x 45 x 3 cm", weightKg: 2.1, color: "Warm Satin Brass", basePrice: 1380, tags: ["Artisan Table"], flags: { newArrival: true } },
    ],
  },
  {
    categorySlug: "copper-products",
    preset: "amphora_vase",
    colors: { primary: "#B86B43", secondary: "#E3B89A", accent: "#6B3820" },
    imgs: [IMG.copper1, IMG.metal1, IMG.brass1],
    items: [
      { title: "Gaziantep Hand-Hammered Copper Coffee Ibrik & Pitcher", artisanSlug: "anatolia-copper-kilim", material: "Pure Copper & Food-Safe Tin", technique: "Cold Hammering & Tin Lining", dimensions: "24 x 14 x 14 cm", weightKg: 1.1, color: "Burnished Rose Copper", basePrice: 3900, discountPrice: 3450, tags: ["Hammered Heritage", "Artisan Kitchen"], flags: { trending: true, bestSeller: true } },
      { title: "Anatolian Hammered Copper Grazing Platter", artisanSlug: "anatolia-copper-kilim", material: "Solid Spun Copper", technique: "Planishing Hammer Dimpling", dimensions: "38 x 38 x 4 cm", weightKg: 1.7, color: "Warm Copper", basePrice: 4400, tags: ["Artisan Kitchen"], flags: { featured: true } },
      { title: "Jaipur Pure Copper Water Carafe & Tumbler Set", artisanSlug: "jaipur-blue-kiln-atelier", material: "99.7% Pure Copper", technique: "Hand-Raised Sheet & Hammer Finish", dimensions: "26 x 11 x 11 cm", weightKg: 0.95, color: "Satin Copper", basePrice: 5800, tags: ["Hammered Heritage"], flags: { newArrival: true } },
    ],
  },
  {
    categorySlug: "handmade-jewellery",
    preset: "jewellery_pendant",
    colors: { primary: "#D4AF37", secondary: "#EAE4DC", accent: "#2F6B6B" },
    imgs: [IMG.jewel1, IMG.jewel2, IMG.gift1],
    items: [
      { title: "Jalapão Golden Grass & Citrine Statement Cuff", artisanSlug: "jalapao-golden-grass-studio", material: "Capim Dourado & Recycled Gold Vermeil", technique: "Buriti Palm Fiber Coiling", dimensions: "6.5 x 6 x 3.2 cm", weightKg: 0.12, color: "Natural Metallic Gold", basePrice: 540, discountPrice: 480, tags: ["Adornment Atelier", "Earth First"], flags: { trending: true, featured: true } },
      { title: "Florentine Hammered Sterling & Turquoise Ring", artisanSlug: "bottega-pietra-vetro", material: "925 Sterling Silver & Raw Turquoise", technique: "Bezel Setting & Satin Hammering", dimensions: "2.4 x 2.2 x 1.2 cm", weightKg: 0.08, color: "Brushed Silver & Teal", basePrice: 165, tags: ["Adornment Atelier"], flags: { bestSeller: true } },
      { title: "Oaxacan Hand-Forged Filigree Silver Earrings", artisanSlug: "taller-monte-alban", material: "Taxco .925 Silver", technique: "Fine Wire Filigree Soldering", dimensions: "5.2 x 2.4 x 0.4 cm", weightKg: 0.06, color: "Bright Silver", basePrice: 2650, tags: ["Gems of Earth"], flags: { newArrival: true } },
    ],
  },
  {
    categorySlug: "traditional-jewellery",
    preset: "jewellery_pendant",
    colors: { primary: "#C49A45", secondary: "#8B2635", accent: "#FAF7F2" },
    imgs: [IMG.jewel2, IMG.jewel1, IMG.gift1],
    items: [
      { title: "Jaipur Meenakari Kundan Choker Necklace", artisanSlug: "varanasi-moradabad-guild", material: "22K Gold-Plated Silver, Enamel & Pearl", technique: "Kundan Stone Setting & Meenakari Enamel", dimensions: "18 x 16 x 2 cm", weightKg: 0.25, color: "Ruby, Emerald & Gold", basePrice: 26500, discountPrice: 23900, tags: ["Royal Treasury"], flags: { featured: true, bestSeller: true } },
      { title: "Patan Tibetan Turquoise & Coral Heritage Pendant", artisanSlug: "himalayan-patan-foundry", material: "High-Purity Silver & Natural Stone", technique: "Newar Repoussé Chasing", dimensions: "6.5 x 4.2 x 1 cm", weightKg: 0.14, color: "Silver, Turquoise & Coral", basePrice: 18500, tags: ["Ancestral Silver"], flags: { trending: true } },
      { title: "Berber Engraved Silver Fibula Brooch", artisanSlug: "atlas-medina-craft", material: "Artisanal Atlas Silver & Amber Resin", technique: "Hand Chasing & Niello Inlay", dimensions: "11 x 6 x 0.8 cm", weightKg: 0.16, color: "Patina Silver & Amber", basePrice: 1490, tags: ["Ancestral Silver"], flags: { newArrival: true } },
    ],
  },
  {
    categorySlug: "handmade-textiles",
    preset: "woven_rug",
    colors: { primary: "#264653", secondary: "#F4EFE6", accent: "#A67C52" },
    imgs: [IMG.textile1, IMG.handloom1, IMG.embroidery1],
    items: [
      { title: "Javanese Hand-Drawn Tulis Batik Silk Scarf", artisanSlug: "ubud-teak-cane-guild", material: "100% Mulberry Habotai Silk", technique: "Canting Hot Wax Resist & Sogan Dye", dimensions: "210 x 65 cm", weightKg: 0.35, color: "Indigo & Sogan Ochre", basePrice: 1650000, discountPrice: 1490000, tags: ["Indigo & Loom", "Botanical Dye"], flags: { trending: true, featured: true } },
      { title: "Jaipur Bagru Natural-Indigo Block-Print Tablecloth", artisanSlug: "jaipur-blue-kiln-atelier", material: "Organic Unbleached Cotton", technique: "Hand-Carved Teak Woodblock Printing", dimensions: "240 x 150 cm", weightKg: 0.9, color: "Natural Indigo & Cream", basePrice: 6800, tags: ["Botanical Dye", "Artisan Table"], flags: { bestSeller: true } },
      { title: "Provençal Hand-Loomed Flax Linen Throw", artisanSlug: "maison-luberon-atelier", material: "French Normandie Flax Linen", technique: "Shuttle Loom Weaving & Stonewash", dimensions: "200 x 145 cm", weightKg: 1.1, color: "Oatmeal Sand", basePrice: 185, tags: ["Warm Minimalism"], flags: { newArrival: true } },
    ],
  },
  {
    categorySlug: "handwoven-rugs",
    preset: "woven_rug",
    colors: { primary: "#A84A32", secondary: "#EFE7DA", accent: "#3B312B" },
    imgs: [IMG.rug1, IMG.carpet1, IMG.textile1],
    items: [
      { title: "Oaxacan Cochineal-Dyed Zapotec Wool Runner", artisanSlug: "taller-monte-alban", material: "100% Hand-Spun Highland Wool", technique: "Pedal Loom & Cochineal Botanical Dye", dimensions: "240 x 80 cm", weightKg: 4.5, color: "Terracotta, Sand & Charcoal", basePrice: 9200, discountPrice: 8300, tags: ["Loom & Floor", "Desert Weaves"], flags: { trending: true, bestSeller: true, featured: true } },
      { title: "Anatolian Flat-Weave Geometric Kilim Rug", artisanSlug: "anatolia-copper-kilim", material: "Natural-Dyed Turkish Wool", technique: "Slit-Tapestry Flat Weaving", dimensions: "180 x 120 cm", weightKg: 5.2, color: "Saffron, Indigo & Ivory", basePrice: 14500, tags: ["Loom & Floor"], flags: { featured: true } },
      { title: "Jaipur Hand-Woven Cotton & Jute Dhurrie", artisanSlug: "varanasi-moradabad-guild", material: "Recycled Cotton & Golden Jute", technique: "Pit-Loom Flat Weaving", dimensions: "210 x 150 cm", weightKg: 4.8, color: "Warm Oatmeal & Brown", basePrice: 11200, tags: ["Sustainable Living"], flags: { newArrival: true } },
    ],
  },
  {
    categorySlug: "carpets",
    preset: "woven_rug",
    colors: { primary: "#EFE9DF", secondary: "#2B2520", accent: "#8C5A3C" },
    imgs: [IMG.carpet1, IMG.rug1, IMG.decor1],
    items: [
      { title: "High Atlas Beni Ourain Hand-Knotted Wool Carpet", artisanSlug: "atlas-medina-craft", material: "Unbleached Atlas Mountain Wool", technique: "Hand-Knotted Double Pile (14 Weeks)", dimensions: "250 x 170 cm", weightKg: 11.5, color: "Warm Ivory & Charcoal Diamond", basePrice: 6800, discountPrice: 6150, tags: ["Heirloom Knots", "Palace Interiors"], flags: { bestSeller: true, featured: true } },
      { title: "Kathmandu Valley Hand-Knotted Silk-Wool Carpet", artisanSlug: "himalayan-patan-foundry", material: "Tibetan Highland Wool & Bamboo Silk", technique: "100-Knot Tibetan Loop Weaving", dimensions: "240 x 180 cm", weightKg: 10.2, color: "Mineral Taupe & Bronze", basePrice: 125000, tags: ["Heirloom Knots"], flags: { featured: true } },
      { title: "Anatolian Double-Knotted Heirloom Medallion Carpet", artisanSlug: "anatolia-copper-kilim", material: "Combed Wool on Cotton Warp", technique: "Ghiordes Symmetrical Knotting", dimensions: "220 x 150 cm", weightKg: 9.8, color: "Madder Rust & Sand", basePrice: 28500, tags: ["Heirloom Knots"], flags: { newArrival: true } },
    ],
  },
  {
    categorySlug: "embroidery",
    preset: "woven_rug",
    colors: { primary: "#8C4A32", secondary: "#FAF7F2", accent: "#D4AF37" },
    imgs: [IMG.embroidery1, IMG.textile1, IMG.handloom1],
    items: [
      { title: "Suzhou Double-Sided Silk Crane Framed Embroidery", artisanSlug: "jingdezhen-suzhou-pavilion", material: "Mulberry Silk Thread on Silk Gauze", technique: "1/16 Split-Thread Suzhou Needlecraft", dimensions: "45 x 35 x 3 cm", weightKg: 1.4, color: "Ivory, Jade & Vermilion", basePrice: 2850, discountPrice: 2590, tags: ["Thread & Needle", "Collector Edition"], flags: { featured: true } },
      { title: "Kutch Hand-Stitched Abhla Mirrorwork Cushion Pair", artisanSlug: "varanasi-moradabad-guild", material: "Handloom Cotton & Hand-Cut Glass Mirrors", technique: "Rabari Chain-Stitch Embroidery", dimensions: "45 x 45 cm", weightKg: 0.8, color: "Ochre, Rust & Mirror", basePrice: 4900, tags: ["Nomad Stitch"], flags: { trending: true, bestSeller: true } },
      { title: "Provençal Botanical Lavender Linen Runner", artisanSlug: "maison-luberon-atelier", material: "Heavy Organic Linen", technique: "French Knot & Satin Stitch", dimensions: "180 x 42 cm", weightKg: 0.55, color: "Ecru & Botanical Sage", basePrice: 118, tags: ["Thread & Needle"], flags: { newArrival: true } },
    ],
  },
  {
    categorySlug: "handloom-products",
    preset: "woven_rug",
    colors: { primary: "#D8C8B4", secondary: "#5C3D24", accent: "#8C6D46" },
    imgs: [IMG.handloom1, IMG.textile1, IMG.rug1],
    items: [
      { title: "Varanasi Handwoven Katan Silk Zari Stole", artisanSlug: "varanasi-moradabad-guild", material: "Pure Katan Mulberry Silk & Tested Zari", technique: "Traditional Pit-Loom Brocade", dimensions: "215 x 75 cm", weightKg: 0.42, color: "Champagne Ivory & Antique Gold", basePrice: 15800, discountPrice: 13900, tags: ["Pure Loom", "Royal Treasury"], flags: { bestSeller: true, featured: true } },
      { title: "Himalayan Hand-Spun Cashmere Herringbone Throw", artisanSlug: "himalayan-patan-foundry", material: "100% Changra Goat Cashmere", technique: "Hand-Combed & Shuttle Loomed", dimensions: "210 x 135 cm", weightKg: 0.65, color: "Undyed Warm Oatmeal", basePrice: 36000, tags: ["Pure Loom", "Winter Warmth"], flags: { trending: true } },
      { title: "Chiang Mai Indigo Mudmee Handloom Shawl", artisanSlug: "chiang-mai-bamboo-silk", material: "Hand-Reeled Thai Silk", technique: "Ikat Tie-Dye & Frame Loom", dimensions: "195 x 60 cm", weightKg: 0.3, color: "Deep Indigo & Charcoal", basePrice: 4200, tags: ["Indigo & Loom"], flags: { newArrival: true } },
    ],
  },
  {
    categorySlug: "bamboo-crafts",
    preset: "woven_basket",
    colors: { primary: "#C8A46B", secondary: "#7A5B32", accent: "#EFE7DA" },
    imgs: [IMG.bamboo1, IMG.cane1, IMG.jute1],
    items: [
      { title: "Chiang Mai Hand-Woven Bamboo Dome Pendant Lamp", artisanSlug: "chiang-mai-bamboo-silk", material: "Kiln-Cured Northern Bamboo", technique: "Double-Layer Hexagonal Split Weaving", dimensions: "52 x 52 x 38 cm", weightKg: 1.5, color: "Natural Honey Bamboo", basePrice: 5400, discountPrice: 4750, tags: ["Botanical Light", "Zero-Waste Craft"], flags: { trending: true, bestSeller: true, featured: true } },
      { title: "Kyoto Madake Bamboo Flower Basket (Hanakago)", artisanSlug: "kiyomizu-earth-studio", material: "Smoked Madake Bamboo & Urushi", technique: "Cross-Plaiting & Rattan Rim Binding", dimensions: "28 x 22 x 34 cm", weightKg: 0.6, color: "Smoked Chestnut", basePrice: 39000, tags: ["Museum Editions"], flags: { featured: true } },
      { title: "Mekong Hand-Split Bamboo Serving Tray Set", artisanSlug: "bat-trang-mekong-craft", material: "Sun-Dried Bamboo & Rattan", technique: "Herringbone Coiled Rim", dimensions: "42 x 42 x 6 cm", weightKg: 0.9, color: "Warm Blonde Bamboo", basePrice: 1250000, tags: ["Zero-Waste Craft"], flags: { newArrival: true } },
    ],
  },
  {
    categorySlug: "cane-products",
    preset: "wooden_chair",
    colors: { primary: "#C7A67B", secondary: "#5C4028", accent: "#F2ECE1" },
    imgs: [IMG.cane1, IMG.bamboo1, IMG.furn1],
    items: [
      { title: "Ubud Steam-Bent Rattan & Cane Lounge Chair", artisanSlug: "ubud-teak-cane-guild", material: "Indonesian Manau Rattan & Split Cane", technique: "Steam Bending & Open Hexagonal Caning", dimensions: "74 x 68 x 78 cm", weightKg: 7.4, color: "Natural Honey Cane", basePrice: 4850000, discountPrice: 4400000, tags: ["Tropical Modern", "Woven Living"], flags: { trending: true, featured: true } },
      { title: "Hanoi Sunburst Braided Cane Wall Mirror", artisanSlug: "bat-trang-mekong-craft", material: "Natural Rattan Cane & Beveled Glass", technique: "Radial Cane Binding", dimensions: "72 x 72 x 4 cm", weightKg: 3.2, color: "Toasted Sand Cane", basePrice: 2100000, tags: ["Woven Living"], flags: { bestSeller: true } },
      { title: "Chiang Mai Lidded Cane Storage Hamper Trio", artisanSlug: "chiang-mai-bamboo-silk", material: "Peel Cane & Cotton Liner", technique: "Continuous Coil Weaving", dimensions: "45 x 45 x 52 cm", weightKg: 2.9, color: "Natural Cane", basePrice: 4600, tags: ["Woven Living"], flags: { newArrival: true } },
    ],
  },
  {
    categorySlug: "jute-products",
    preset: "woven_basket",
    colors: { primary: "#B6915B", secondary: "#FAF7F2", accent: "#5A4631" },
    imgs: [IMG.jute1, IMG.bamboo1, IMG.bag1],
    items: [
      { title: "Mekong Braided Golden Jute Floor Planter Trio", artisanSlug: "bat-trang-mekong-craft", material: "100% Organic Golden Jute", technique: "Heavy Braid & Lock-Stitch Coiling", dimensions: "36 x 36 x 34 cm", weightKg: 2.1, color: "Natural Golden Fiber", basePrice: 1380000, discountPrice: 1180000, tags: ["Sustainable Living", "Golden Fiber"], flags: { bestSeller: true } },
      { title: "Varanasi Hand-Braided Circular Jute Mandala Rug", artisanSlug: "varanasi-moradabad-guild", material: "Unbleached Bengal Jute", technique: "Concentric Rope Braiding", dimensions: "160 x 160 x 1.2 cm", weightKg: 5.5, color: "Natural Straw", basePrice: 7400, tags: ["Golden Fiber"], flags: { trending: true } },
      { title: "Jalapão Jute & Buriti Woven Table Placemat Set", artisanSlug: "jalapao-golden-grass-studio", material: "Jute & Buriti Palm Fiber", technique: "Hand Loom & Whipstitch Border", dimensions: "46 x 34 cm (Set of 4)", weightKg: 0.9, color: "Sand & Warm Gold", basePrice: 320, tags: ["Artisan Table"], flags: { newArrival: true } },
    ],
  },
  {
    categorySlug: "handmade-bags",
    preset: "woven_basket",
    colors: { primary: "#8C5A3C", secondary: "#E8DFD1", accent: "#2B2520" },
    imgs: [IMG.bag1, IMG.leather1, IMG.jute1],
    items: [
      { title: "Jalapão Capim Dourado Structured Evening Clutch", artisanSlug: "jalapao-golden-grass-studio", material: "Golden Grass & Organic Cotton Lining", technique: "Hand-Coiled Golden Grass Stitching", dimensions: "26 x 14 x 5 cm", weightKg: 0.32, color: "Luminous Natural Gold", basePrice: 490, discountPrice: 430, tags: ["Carry Craft", "Earth First"], flags: { trending: true, featured: true } },
      { title: "Mekong Handwoven Water Hyacinth Market Tote", artisanSlug: "bat-trang-mekong-craft", material: "Water Hyacinth & Bridle Leather Straps", technique: "Sun-Cured Fiber Plaiting", dimensions: "42 x 32 x 16 cm", weightKg: 0.75, color: "Warm Natural Straw", basePrice: 1650000, tags: ["Carry Craft"], flags: { bestSeller: true } },
      { title: "Oaxacan Hand-Loomed Zapotec Weekender Bag", artisanSlug: "taller-monte-alban", material: "Handwoven Wool & Saddle Leather", technique: "Pedal-Loom Tapestry & Brass Hardware", dimensions: "50 x 30 x 24 cm", weightKg: 1.5, color: "Earth Terracotta & Indigo", basePrice: 4650, tags: ["Travel Atelier"], flags: { newArrival: true } },
    ],
  },
  {
    categorySlug: "leather-handicrafts",
    preset: "woven_basket",
    colors: { primary: "#6E3B23", secondary: "#C48A5A", accent: "#2E1A11" },
    imgs: [IMG.leather1, IMG.bag1, IMG.furn1],
    items: [
      { title: "Florentine Vegetable-Tanned Leather Messenger Satchel", artisanSlug: "bottega-pietra-vetro", material: "Full-Grain Tuscan Vachetta Leather", technique: "Chestnut Bark Tanning & Waxed Saddle Stitch", dimensions: "39 x 29 x 11 cm", weightKg: 1.35, color: "Cognac Chestnut", basePrice: 340, discountPrice: 298, tags: ["Tannery Masters", "Saddle & Stitch"], flags: { trending: true, bestSeller: true, featured: true } },
      { title: "Marrakech Hand-Embroidered Goat Leather Pouf", artisanSlug: "atlas-medina-craft", material: "Vegetable-Dyed Moroccan Leather", technique: "Hand-Pieced & Silk Thread Embroidery", dimensions: "55 x 55 x 34 cm", weightKg: 2.8, color: "Warm Camel Tan", basePrice: 1950, tags: ["Tannery Masters", "Medina Lights"], flags: { bestSeller: true } },
      { title: "Cotswold Hand-Tooled Leather Field Journal", artisanSlug: "cotswold-erzgebirge-makers", material: "Bridle Leather & Cotton Rag Paper", technique: "Blind Debossing & Hand Coptic Binding", dimensions: "22 x 16 x 3 cm", weightKg: 0.6, color: "Espresso Bridle", basePrice: 78, tags: ["Saddle & Stitch"], flags: { newArrival: true } },
    ],
  },
  {
    categorySlug: "home-decor",
    preset: "amphora_vase",
    colors: { primary: "#EAE4DC", secondary: "#8C5A3C", accent: "#B8863B" },
    imgs: [IMG.decor1, IMG.pottery1, IMG.marble1],
    items: [
      { title: "Kyoto Minimalist Fluted Stoneware Centerpiece Bowl", artisanSlug: "kiyomizu-earth-studio", material: "Coarse Iron-Speckled Stoneware", technique: "Wheel Throwing & Hand Fluting", dimensions: "34 x 34 x 12 cm", weightKg: 2.4, color: "Warm Chalk & Clay", basePrice: 27500, discountPrice: 24800, tags: ["Warm Minimalism", "Quiet Luxury"], flags: { trending: true, featured: true } },
      { title: "Provençal Brass & Linen Arch Table Mirror", artisanSlug: "maison-luberon-atelier", material: "Unlacquered Brass & Linen Backing", technique: "Hand-Brazed Frame", dimensions: "42 x 28 x 6 cm", weightKg: 2.1, color: "Brushed Antique Brass", basePrice: 215, tags: ["Quiet Luxury"], flags: { bestSeller: true } },
      { title: "Florence Travertine & Walnut Pedestal Catchall", artisanSlug: "bottega-pietra-vetro", material: "Tivoli Travertine & Walnut", technique: "Honed Stone Turning", dimensions: "24 x 24 x 9 cm", weightKg: 2.9, color: "Cream Travertine", basePrice: 175, tags: ["Warm Minimalism"], flags: { newArrival: true } },
    ],
  },
  {
    categorySlug: "wall-art",
    preset: "stone_mandala",
    colors: { primary: "#D8C8B4", secondary: "#5C3D24", accent: "#1F1B18" },
    imgs: [IMG.wall1, IMG.embroidery1, IMG.wood2],
    items: [
      { title: "Atlas Hand-Woven Wool & Cotton Wall Tapestry", artisanSlug: "atlas-medina-craft", material: "Raw Berber Wool & Organic Cotton", technique: "Vertical Loom Relief Knotting", dimensions: "95 x 65 cm", weightKg: 2.3, color: "Ivory, Sand & Charcoal", basePrice: 1780, discountPrice: 1590, tags: ["Gallery Walls", "Textured Spaces"], flags: { trending: true, featured: true } },
      { title: "Ubud Hand-Carved Tropical Leaf Timber Relief", artisanSlug: "ubud-teak-cane-guild", material: "Kiln-Dried Teak Wood", technique: "Chisel Bas-Relief", dimensions: "80 x 50 x 4 cm", weightKg: 4.1, color: "Warm Teak", basePrice: 2450000, tags: ["Textured Spaces"], flags: { bestSeller: true } },
      { title: "Bavaria Hand-Cast Plaster & Brass Geometric Plaque", artisanSlug: "bavaria-glass-wood-guild", material: "Mineral Gypsum & Brass Leaf", technique: "Hand-Carved Mold & Gilding", dimensions: "50 x 50 x 3.5 cm", weightKg: 3.4, color: "Chalk & Brushed Gold", basePrice: 240, tags: ["Gallery Walls"], flags: { newArrival: true } },
    ],
  },
  {
    categorySlug: "handmade-paintings",
    preset: "stone_mandala",
    colors: { primary: "#9E3B2B", secondary: "#E8C587", accent: "#1F3B4D" },
    imgs: [IMG.paint1, IMG.wall1, IMG.decor1],
    items: [
      { title: "Patan Mineral-Pigment Mandala Thangka Painting", artisanSlug: "himalayan-patan-foundry", material: "Lapis Lazuli, Malachite & 24K Gold on Cotton", technique: "Traditional Himalayan Scroll Painting", dimensions: "62 x 48 cm", weightKg: 0.7, color: "Lapis Blue, Gold & Crimson", basePrice: 42000, discountPrice: 38500, tags: ["Collector Canvas", "Sacred Pigments"], flags: { featured: true, trending: true } },
      { title: "Jaipur Royal Miniature Painting on Handmade Wasli", artisanSlug: "jaipur-blue-kiln-atelier", material: "Natural Stone Pigments & Squirrel-Hair Brush", technique: "Kishangarh Miniature Detail", dimensions: "38 x 28 cm", weightKg: 0.4, color: "Saffron, Indigo & Gold", basePrice: 16500, tags: ["Sacred Pigments"], flags: { bestSeller: true } },
      { title: "Provençal Botanical Olive Branch Oil Study", artisanSlug: "maison-luberon-atelier", material: "Linen Canvas & Cold-Pressed Linseed Oil", technique: "Impasto Palette Knife", dimensions: "50 x 40 cm", weightKg: 1.2, color: "Sage, Ochre & Ivory", basePrice: 380, tags: ["Collector Canvas"], flags: { newArrival: true } },
    ],
  },
  {
    categorySlug: "sculptures",
    preset: "sculpture_bust",
    colors: { primary: "#4A433C", secondary: "#C49A45", accent: "#D8C8B4" },
    imgs: [IMG.sculpt1, IMG.stone1, IMG.metal1],
    items: [
      { title: "Patan Lost-Wax Bronze Tara Meditative Sculpture", artisanSlug: "himalayan-patan-foundry", material: "Solid Cast Heritage Bronze", technique: "Lost-Wax Casting & Fire Gilding Accent", dimensions: "30 x 19 x 14 cm", weightKg: 4.8, color: "Antique Temple Bronze", basePrice: 54000, discountPrice: 48500, tags: ["Museum Editions", "Form & Soul"], flags: { featured: true, bestSeller: true } },
      { title: "Florentine Abstract Arch Carrara Bust Sculpture", artisanSlug: "bottega-pietra-vetro", material: "White Statuario Carrara Marble", technique: "Hand Point-Chisel & Rasp", dimensions: "32 x 16 x 12 cm", weightKg: 6.2, color: "Veined Ivory Marble", basePrice: 490, tags: ["Museum Editions"], flags: { trending: true } },
      { title: "Ubud Hand-Carved Suar Wood Embracing Form", artisanSlug: "ubud-teak-cane-guild", material: "Single-Block Suar Timber", technique: "Organic Freeform Chiseling", dimensions: "38 x 18 x 15 cm", weightKg: 3.1, color: "Golden Brown Grain", basePrice: 2200000, tags: ["Form & Soul"], flags: { newArrival: true } },
    ],
  },
  {
    categorySlug: "stone-carvings",
    preset: "stone_mandala",
    colors: { primary: "#6D6A65", secondary: "#D8D3C8", accent: "#8C7A5B" },
    imgs: [IMG.stone1, IMG.marble1, IMG.sculpt1],
    items: [
      { title: "Agra Hand-Carved Sandstone Jali Lattice Lantern", artisanSlug: "varanasi-moradabad-guild", material: "Dholpur Pink-Sand Sandstone", technique: "Hand-Drilled & Chiseled Geometric Jali", dimensions: "34 x 20 x 20 cm", weightKg: 7.5, color: "Warm Desert Sandstone", basePrice: 13500, discountPrice: 11900, tags: ["Monolith", "Garden Sanctuary"], flags: { featured: true } },
      { title: "Jingdezhen Hand-Carved Soapstone Scholar Seal & Bowl", artisanSlug: "jingdezhen-suzhou-pavilion", material: "Qingtian Natural Soapstone", technique: "Intaglio Relief Carving", dimensions: "18 x 18 x 8 cm", weightKg: 1.9, color: "Celadon Grey-Green", basePrice: 980, tags: ["Monolith"], flags: { trending: true } },
      { title: "Ubud Volcanic Basalt River Stone Basin", artisanSlug: "ubud-teak-cane-guild", material: "Indonesian Volcanic Basalt", technique: "Hand-Hollowed Stone Dressing", dimensions: "35 x 35 x 14 cm", weightKg: 9.2, color: "Charcoal Basalt", basePrice: 2800000, tags: ["Garden Sanctuary"], flags: { newArrival: true } },
    ],
  },
  {
    categorySlug: "marble-handicrafts",
    preset: "carved_bowl",
    colors: { primary: "#F4F0EA", secondary: "#2E6B5E", accent: "#C49A45" },
    imgs: [IMG.marble1, IMG.stone1, IMG.decor1],
    items: [
      { title: "Agra Pietra Dura Malachite Inlaid Marble Plate", artisanSlug: "varanasi-moradabad-guild", material: "Makrana White Marble, Malachite & Lapis", technique: "Parchin Kari Semi-Precious Stone Inlay", dimensions: "30 x 30 x 2.5 cm", weightKg: 2.3, color: "Pure White & Malachite Green", basePrice: 19800, discountPrice: 17500, tags: ["Agra Pietra Dura", "Palace Interiors"], flags: { trending: true, bestSeller: true, featured: true } },
      { title: "Carrara Honed Marble Fluted Pedestal Bowl", artisanSlug: "bottega-pietra-vetro", material: "Italian Carrara Marble", technique: "Lathe Stone Turning & Acid-Free Honing", dimensions: "28 x 28 x 14 cm", weightKg: 4.4, color: "Carrara Pearl Grey", basePrice: 285, tags: ["Carrara Atelier"], flags: { featured: true } },
      { title: "Florentine Nero Marquina Marble Taper Holders (Pair)", artisanSlug: "bottega-pietra-vetro", material: "Nero Marquina Marble & Brass Insert", technique: "Precision Hand Turning", dimensions: "16 x 8 x 8 cm", weightKg: 1.8, color: "Veined Charcoal Black", basePrice: 135, tags: ["Carrara Atelier"], flags: { newArrival: true } },
    ],
  },
  {
    categorySlug: "glass-art",
    preset: "glass_decanter",
    colors: { primary: "#4A8B9C", secondary: "#D9ECEF", accent: "#C49A45" },
    imgs: [IMG.glass1, IMG.candle1, IMG.decor1],
    items: [
      { title: "Murano Free-Blown Amber & Seafoam Carafe Set", artisanSlug: "bottega-pietra-vetro", material: "Hand-Blown Murano Soda-Lime Glass", technique: "Off-Hand Blowpipe Shaping", dimensions: "28 x 12 x 12 cm", weightKg: 1.4, color: "Amber & Seafoam", basePrice: 225, discountPrice: 198, tags: ["Light & Prism", "Venetian Blown"], flags: { trending: true, bestSeller: true, featured: true } },
      { title: "Istanbul Hand-Cut Mosaic Glass Table Lamp", artisanSlug: "anatolia-copper-kilim", material: "Stained Kiln Glass & Antique Brass", technique: "Hand-Cut Tesserae & Plaster Setting", dimensions: "36 x 18 x 18 cm", weightKg: 1.9, color: "Warm Amber & Garnet", basePrice: 3600, tags: ["Light & Prism"], flags: { bestSeller: true } },
      { title: "Bavarian Mouth-Blown Crystal Decanter", artisanSlug: "bavaria-glass-wood-guild", material: "Lead-Free Bavarian Crystal", technique: "Beechwood Mold Blowing", dimensions: "31 x 13 x 13 cm", weightKg: 1.6, color: "Clear Fluted Crystal", basePrice: 190, tags: ["Light & Prism"], flags: { newArrival: true } },
    ],
  },
  {
    categorySlug: "handmade-candles",
    preset: "candle_vessel",
    colors: { primary: "#F2E8D5", secondary: "#7A5230", accent: "#C49A45" },
    imgs: [IMG.candle1, IMG.pottery1, IMG.gift1],
    items: [
      { title: "Luberon Wild Fig & Cedar Stoneware Candle", artisanSlug: "maison-luberon-atelier", material: "Pure French Beeswax, Soy & Cotton Wick", technique: "Small-Batch Pour in Wheel-Thrown Jar", dimensions: "11 x 9.5 x 9.5 cm", weightKg: 0.72, color: "Cream Wax in Sand Ceramic", basePrice: 68, discountPrice: 58, tags: ["Scent & Ritual", "Provence Botanicals"], flags: { trending: true, bestSeller: true } },
      { title: "Cotswold Hand-Dipped Beeswax Taper Trio", artisanSlug: "cotswold-erzgebirge-makers", material: "100% Unfiltered Cotswold Apiaries Beeswax", technique: "24-Dip Traditional Frame Dipping", dimensions: "28 x 2.2 cm (Set of 6)", weightKg: 0.55, color: "Natural Honey Gold", basePrice: 44, tags: ["Scent & Ritual"], flags: { bestSeller: true } },
      { title: "Kyoto Hinoki Cypress Ceramic Incense & Wax Vessel", artisanSlug: "kiyomizu-earth-studio", material: "Rice Bran Wax & Hinoki Essential Oil", technique: "Hand-Poured in Shigaraki Cup", dimensions: "9 x 8 x 8 cm", weightKg: 0.48, color: "Ash Charcoal Ceramic", basePrice: 8200, tags: ["Scent & Ritual"], flags: { newArrival: true } },
    ],
  },
  {
    categorySlug: "wooden-furniture",
    preset: "wooden_chair",
    colors: { primary: "#6B4423", secondary: "#D8C0A2", accent: "#3B2614" },
    imgs: [IMG.furn1, IMG.cane1, IMG.wood3],
    items: [
      { title: "Cotswold Wedged-Tenon English Ash Low Stool", artisanSlug: "cotswold-erzgebirge-makers", material: "Solid English Ash Timber", technique: "Traditional Wedged Through-Tenon Joinery", dimensions: "44 x 34 x 46 cm", weightKg: 6.8, color: "Soap-Finished Pale Ash", basePrice: 295, discountPrice: 260, tags: ["Joinery & Timber", "Living Sanctum"], flags: { featured: true, bestSeller: true } },
      { title: "Ubud Hand-Carved Solid Teak Console Bench", artisanSlug: "ubud-teak-cane-guild", material: "Aged Plantation Teak", technique: "Pegged Mortise Joinery", dimensions: "120 x 38 x 45 cm", weightKg: 16.5, color: "Natural Teak", basePrice: 6400000, tags: ["Living Sanctum"], flags: { trending: true } },
      { title: "Kyoto Low Chabudai Foldable Cedar Tea Table", artisanSlug: "kiyomizu-earth-studio", material: "Japanese Cedar & Walnut", technique: "Sashimono Nail-Free Joinery", dimensions: "75 x 75 x 30 cm", weightKg: 8.2, color: "Warm Cedar", basePrice: 68000, tags: ["Joinery & Timber"], flags: { newArrival: true } },
    ],
  },
  {
    categorySlug: "traditional-toys",
    preset: "toy" as unknown as Craft3DPreset, // will set valid preset below
    colors: { primary: "#B84A39", secondary: "#E3B868", accent: "#2A4D69" },
    imgs: [IMG.toy1, IMG.wood1, IMG.gift1],
    items: [
      { title: "Erzgebirge Hand-Turned Wooden Nutcracker Guard", artisanSlug: "bavaria-glass-wood-guild", material: "German Beech & Maple Wood", technique: "Precision Woodturning & Hand Painting", dimensions: "34 x 11 x 10 cm", weightKg: 0.95, color: "Heritage Crimson & Gold", basePrice: 145, discountPrice: 129, tags: ["Childhood Heritage", "Heirloom Play"], flags: { bestSeller: true, featured: true } },
      { title: "Channapatna Natural-Lacquer Stacking Toy Set", artisanSlug: "varanasi-moradabad-guild", material: "Ivory Wood & Vegetable Lacquer", technique: "Lathe Turning & Natural Dye Polishing", dimensions: "22 x 10 x 10 cm", weightKg: 0.65, color: "Turmeric, Indigo & Vermilion", basePrice: 2400, tags: ["Childhood Heritage"], flags: { trending: true } },
      { title: "Cotswold Hand-Carved Ash & Walnut Travel Chess", artisanSlug: "cotswold-erzgebirge-makers", material: "English Ash & Black Walnut", technique: "Hand-Carved Staunton Pieces", dimensions: "32 x 32 x 5 cm", weightKg: 1.8, color: "Natural Ash & Walnut", basePrice: 175, tags: ["Heirloom Play"], flags: { newArrival: true } },
    ],
  },
  {
    categorySlug: "handmade-gifts",
    preset: "gift_box" as unknown as Craft3DPreset,
    colors: { primary: "#D8C8B4", secondary: "#7A5230", accent: "#B8863B" },
    imgs: [IMG.gift1, IMG.candle1, IMG.ceramic1],
    items: [
      { title: "Kyoto Matcha Ceremony Artisan Gift Box", artisanSlug: "kiyomizu-earth-studio", material: "Stoneware Bowl, Madake Bamboo Whisk & Scoop", technique: "Hand-Thrown Glaze & Split Bamboo", dimensions: "26 x 20 x 12 cm", weightKg: 1.3, color: "Moss Celadon & Bamboo", basePrice: 22000, discountPrice: 19500, tags: ["Curated Gifting", "Artisan Keepsakes"], flags: { trending: true, bestSeller: true, featured: true } },
      { title: "Provençal Apothecary Wax & Linen Keepsake Set", artisanSlug: "maison-luberon-atelier", material: "Beeswax Candle, Linen Towel & Olive Soap", technique: "Small-Batch Atelier Packaging", dimensions: "28 x 22 x 10 cm", weightKg: 1.4, color: "Cream & Botanical Sage", basePrice: 128, tags: ["Curated Gifting"], flags: { bestSeller: true } },
      { title: "Jaipur Inlaid Rosewood & Brass Keepsake Box", artisanSlug: "jaipur-blue-kiln-atelier", material: "Indian Rosewood & Brass Wire Inlay", technique: "Tarkashi Brass Inlay", dimensions: "22 x 15 x 8 cm", weightKg: 1.1, color: "Deep Rosewood & Brass", basePrice: 5400, tags: ["Artisan Keepsakes"], flags: { newArrival: true } },
    ],
  },
  {
    categorySlug: "festive-decorations",
    preset: "brass_lantern",
    colors: { primary: "#B8863B", secondary: "#9E2A2B", accent: "#F5E6C8" },
    imgs: [IMG.festive1, IMG.brass1, IMG.glass1],
    items: [
      { title: "Bavarian Mouth-Blown Silvered Glass Ornament Set", artisanSlug: "bavaria-glass-wood-guild", material: "Free-Blown Glass & Pure Silver Lining", technique: "Lauscha Mold Blowing & Hand Frosting", dimensions: "8 x 8 x 8 cm (Set of 6)", weightKg: 0.55, color: "Champagne Gold & Ivory", basePrice: 115, discountPrice: 98, tags: ["Celebrations of Light", "Winter Guild"], flags: { bestSeller: true, featured: true } },
      { title: "Varanasi Hand-Cast Brass Peacock Standing Diya", artisanSlug: "varanasi-moradabad-guild", material: "Heavy Cast Solid Brass", technique: "Multi-Part Sand Casting", dimensions: "38 x 16 x 16 cm", weightKg: 2.3, color: "Antique Temple Brass", basePrice: 7800, tags: ["Celebrations of Light"], flags: { trending: true } },
      { title: "Chiang Mai Dried Botanical & Bamboo Door Wreath", artisanSlug: "chiang-mai-bamboo-silk", material: "Split Bamboo, Lotus Pods & Cotton", technique: "Hand-Bound Dried Botanicals", dimensions: "45 x 45 x 9 cm", weightKg: 0.8, color: "Warm Earth Neutrals", basePrice: 2800, tags: ["Winter Guild"], flags: { newArrival: true } },
    ],
  },
  {
    categorySlug: "sustainable-crafts",
    preset: "woven_basket",
    colors: { primary: "#C8A44D", secondary: "#7A5B32", accent: "#EAE4DC" },
    imgs: [IMG.sustain1, IMG.jute1, IMG.bamboo1],
    items: [
      { title: "Jalapão Capim Dourado Woven Fruit & Bread Basket", artisanSlug: "jalapao-golden-grass-studio", material: "Wild Harvested Golden Grass & Buriti", technique: "Zero-Dye Coiled Basketry", dimensions: "34 x 34 x 11 cm", weightKg: 0.65, color: "Natural Harvest Gold", basePrice: 410, discountPrice: 365, tags: ["Earth First", "Circular Craft"], flags: { trending: true, bestSeller: true, featured: true } },
      { title: "Oaxacan Recycled Amber Glass Table Tumblers (Set of 4)", artisanSlug: "taller-monte-alban", material: "100% Post-Consumer Recycled Glass", technique: "Blown Without Molds", dimensions: "11 x 8.5 x 8.5 cm", weightKg: 1.4, color: "Warm Recycled Amber", basePrice: 1450, tags: ["Circular Craft"], flags: { bestSeller: true } },
      { title: "Mekong Upcycled Indigo Denim & Seagrass Floor Mat", artisanSlug: "bat-trang-mekong-craft", material: "Upcycled Loom Ends & Seagrass", technique: "Braided Zero-Waste Weaving", dimensions: "150 x 90 cm", weightKg: 2.8, color: "Indigo & Natural Grass", basePrice: 1850000, tags: ["Earth First"], flags: { newArrival: true } },
    ],
  },
  {
    categorySlug: "tribal-art",
    preset: "sculpture_bust",
    colors: { primary: "#3B312B", secondary: "#A65A38", accent: "#D8C8B4" },
    imgs: [IMG.sculpt1, IMG.wood2, IMG.paint1],
    items: [
      { title: "Bastar Lost-Wax Tribal Drummer Bronze Trio", artisanSlug: "varanasi-moradabad-guild", material: "Reclaimed Brass & Bell Metal", technique: "Hand-Rolled Wax Thread Casting", dimensions: "22 x 28 x 10 cm", weightKg: 1.75, color: "Dark Aged Bronze", basePrice: 9600, discountPrice: 8400, tags: ["Indigenous Voices", "Heritage Archive"], flags: { featured: true, trending: true } },
      { title: "Jalapão Indigenous Karajá Clay & Fiber Figure", artisanSlug: "jalapao-golden-grass-studio", material: "River Clay & Natural Charcoal Pigment", technique: "Hand-Coiled Terracotta", dimensions: "24 x 11 x 11 cm", weightKg: 0.9, color: "Ochre, Clay & Charcoal", basePrice: 460, tags: ["Indigenous Voices"], flags: { bestSeller: true } },
      { title: "Chiang Mai Hill-Tribe Indigo Hemp Ceremonial Panel", artisanSlug: "chiang-mai-bamboo-silk", material: "Hand-Spun Hemp & Natural Indigo", technique: "Wax Batik & Appliqué", dimensions: "90 x 55 cm", weightKg: 0.85, color: "Midnight Indigo & Ivory", basePrice: 5200, tags: ["Heritage Archive"], flags: { newArrival: true } },
    ],
  },
  {
    categorySlug: "regional-traditional-crafts",
    preset: "carved_bowl",
    colors: { primary: "#2B2623", secondary: "#D8C8B4", accent: "#C49A45" },
    imgs: [IMG.metal1, IMG.ceramic1, IMG.wood1],
    items: [
      { title: "Jaipur Hand-Painted Papier-Mâché & Gold Leaf Box", artisanSlug: "jaipur-blue-kiln-atelier", material: "Recycled Paper Pulp & 24K Gold Leaf", technique: "Sakhta Molding & Naqqashi Painting", dimensions: "20 x 14 x 8 cm", weightKg: 0.55, color: "Saffron, Forest & Gold", basePrice: 6200, discountPrice: 5500, tags: ["GI Heritage", "Endangered Crafts"], flags: { featured: true } },
      { title: "Jingdezhen Hand-Carved Lacquerware Tea Caddy", artisanSlug: "jingdezhen-suzhou-pavilion", material: "Wood Core & 36 Coats Natural Lacquer", technique: "Cinnabar Relief Carving", dimensions: "14 x 10 x 10 cm", weightKg: 0.5, color: "Deep Cinnabar Red", basePrice: 1280, tags: ["GI Heritage"], flags: { trending: true } },
      { title: "Marrakech Hand-Inlaid Thuya Wood Jewelry Chest", artisanSlug: "atlas-medina-craft", material: "Aromatic Essaouira Thuya Burl & Lemonwood", technique: "Micro-Marquetry Inlay", dimensions: "24 x 17 x 10 cm", weightKg: 1.3, color: "Rich Burled Amber", basePrice: 1450, tags: ["Endangered Crafts"], flags: { newArrival: true } },
    ],
  },
  {
    categorySlug: "international-artisan-collections",
    preset: "amphora_vase",
    colors: { primary: "#5C3D24", secondary: "#FAF7F2", accent: "#B8863B" },
    imgs: [IMG.decor1, IMG.ceramic1, IMG.brass1],
    items: [
      { title: "Kyoto × Florence Clay & Travertine Collector Edition", artisanSlug: "kiyomizu-earth-studio", material: "Shigaraki Stoneware & Tivoli Travertine", technique: "Cross-Guild Master Collaboration", dimensions: "36 x 20 x 20 cm", weightKg: 3.8, color: "Stone Ivory & Ash Brown", basePrice: 58000, discountPrice: 52000, tags: ["Global Masters", "Collector Edition", "Museum Capsule"], flags: { trending: true, bestSeller: true, featured: true } },
      { title: "Fez × Jaipur Brass & Blue Quartz Heritage Table Set", artisanSlug: "atlas-medina-craft", material: "Pierced Moroccan Brass & Jaipur Quartzware", technique: "Dual-Workshop Artisan Capsule", dimensions: "42 x 42 x 16 cm", weightKg: 4.1, color: "Antique Brass & Cobalt", basePrice: 3400, tags: ["Global Masters", "Limited Editions"], flags: { featured: true } },
      { title: "Oaxaca × Provence Wool & Linen Archive Capsule", artisanSlug: "taller-monte-alban", material: "Highland Wool & French Flax Linen", technique: "Limited Numbered Loom Edition", dimensions: "220 x 150 cm", weightKg: 3.6, color: "Natural Sand, Rust & Cream", basePrice: 8900, tags: ["Limited Editions", "Museum Capsule"], flags: { newArrival: true, featured: true } },
    ],
  },
];

// Normalize presets cleanly to valid Craft3DPreset enum values
function normalizePreset(p: string): Craft3DPreset {
  if (p === "toy") return "sculpture_bust";
  if (p === "gift_box") return "carved_bowl";
  return p as Craft3DPreset;
}

export const SEED_PRODUCTS: SeedProductSpec[] = TEMPLATES.flatMap((tpl) =>
  tpl.items.map((item, idx) => ({
    title: item.title,
    categorySlug: tpl.categorySlug,
    artisanSlug: item.artisanSlug,
    material: item.material,
    craftingTechnique: item.technique,
    dimensions: item.dimensions,
    weightKg: item.weightKg,
    color: item.color,
    basePrice: item.basePrice,
    discountPrice: item.discountPrice,
    stockQuantity: 12 + idx * 4,
    availableSizes: ["Standard Gallery Size", "Bespoke Collector Size"],
    customizationOptions: ["Artisan Signature Plaque", "Complimentary Archival Gift Wrap", "Custom Dimensions Inquiry"],
    productionTimeDays: 3 + idx * 2,
    model3dPreset: normalizePreset(tpl.preset),
    model3dColors: tpl.colors,
    images: tpl.imgs,
    shortStory: `Crafted in small batches using ${item.technique.toLowerCase()}, preserving centuries-old lineage.`,
    description: `${item.title} is an authentic museum-grade creation made from ${item.material.toLowerCase()} through ${item.technique.toLowerCase()}. Each piece carries subtle natural variations that attest to genuine handwork, packed in moisture-protected eco-archival crating for safe international delivery.`,
    isTrending: Boolean(item.flags?.trending),
    isBestSeller: Boolean(item.flags?.bestSeller),
    isNewArrival: Boolean(item.flags?.newArrival),
    isFeatured: Boolean(item.flags?.featured),
    collectionTags: item.tags,
  }))
);
