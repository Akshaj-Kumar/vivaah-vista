import bcrypt from "bcryptjs";
import {
  User,
  Seller,
  SellerProfile,
  ArtisanProfile,
  Category,
  Subcategory,
  Product,
  ProductImage,
  ProductVariant,
  ProductInventory,
  Currency,
  Country,
  ShippingMethod,
  Coupon,
  Review,
  ProductQuestion,
  CMSPage,
  HomepageBanner,
  Order,
  OrderItem,
  Shipment,
  Address,
} from "../models";
import { connectDB } from "../config/db";
import {
  SEED_CURRENCIES,
  SEED_COUNTRIES,
  SEED_CATEGORIES,
  SEED_SHIPPING_METHODS,
  SEED_COUPONS,
  SEED_ARTISANS_AND_SELLERS,
} from "./seedCatalogPart1";
import { SEED_PRODUCTS } from "./seedProductsData";

function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export async function seedDatabase(): Promise<void> {
  const existingProducts = await Product.countDocuments();
  if (existingProducts >= 100) {
    return;
  }

  console.log("[Seed] Initializing ARTISORA Global Marketplace Database...");

  // 1. Currencies
  for (const curr of SEED_CURRENCIES) {
    await Currency.findOneAndUpdate({ code: curr.code }, curr, { upsert: true, new: true });
  }

  // 2. Countries
  for (const country of SEED_COUNTRIES) {
    await Country.findOneAndUpdate({ code: country.code }, country, { upsert: true, new: true });
  }

  // 3. Shipping Methods
  for (const method of SEED_SHIPPING_METHODS) {
    await ShippingMethod.findOneAndUpdate({ carrierCode: method.carrierCode }, method, { upsert: true, new: true });
  }

  // 4. Coupons
  for (const coupon of SEED_COUPONS) {
    await Coupon.findOneAndUpdate({ code: coupon.code }, coupon, { upsert: true, new: true });
  }

  // 5. Core Users (Passwords hashed with bcrypt)
  const adminPasswordHash = await bcrypt.hash("ArtisoraAdmin@2026", 10);
  const userPasswordHash = await bcrypt.hash("ArtisoraUser@2026", 10);

  const superAdmin = await User.findOneAndUpdate(
    { email: "superadmin@artisora.world" },
    {
      fullName: "Aurelia Vance (Super Admin)",
      email: "superadmin@artisora.world",
      passwordHash: adminPasswordHash,
      role: "super_admin",
      isVerified: true,
      status: "active",
      countryCode: "US",
      preferredCurrency: "USD",
      preferredLanguage: "en",
    },
    { upsert: true, new: true }
  );

  await User.findOneAndUpdate(
    { email: "admin@artisora.world" },
    {
      fullName: "Julian Mercer (Marketplace Admin)",
      email: "admin@artisora.world",
      passwordHash: adminPasswordHash,
      role: "admin",
      isVerified: true,
      status: "active",
      countryCode: "GB",
      preferredCurrency: "GBP",
      preferredLanguage: "en",
    },
    { upsert: true, new: true }
  );

  await User.findOneAndUpdate(
    { email: "support@artisora.world" },
    {
      fullName: "Maya Lin (Concierge Support)",
      email: "support@artisora.world",
      passwordHash: adminPasswordHash,
      role: "support_staff",
      isVerified: true,
      status: "active",
      countryCode: "SG",
      preferredCurrency: "SGD",
      preferredLanguage: "en",
    },
    { upsert: true, new: true }
  );

  const demoCustomer = await User.findOneAndUpdate(
    { email: "customer@artisora.world" },
    {
      fullName: "Clara Sterling",
      email: "customer@artisora.world",
      passwordHash: userPasswordHash,
      phone: "+1-212-555-0194",
      role: "customer",
      isVerified: true,
      status: "active",
      countryCode: "US",
      preferredCurrency: "USD",
      preferredLanguage: "en",
      newsletterOptIn: true,
    },
    { upsert: true, new: true }
  );

  await Address.findOneAndUpdate(
    { userId: demoCustomer._id, label: "Gallery Residence" },
    {
      userId: demoCustomer._id,
      label: "Gallery Residence",
      fullName: "Clara Sterling",
      phone: "+1-212-555-0194",
      street: "418 Crosby Street, Apt 4B",
      city: "New York",
      state: "NY",
      postalCode: "10012",
      countryCode: "US",
      countryName: "United States",
      isDefault: true,
    },
    { upsert: true, new: true }
  );

  // 6. Categories & Subcategories (All 35)
  const categoryMap = new Map<string, { _id: any; name: string; slug: string }>();
  for (let i = 0; i < SEED_CATEGORIES.length; i++) {
    const cat = SEED_CATEGORIES[i];
    const doc = await Category.findOneAndUpdate(
      { slug: cat.slug },
      {
        name: cat.name,
        slug: cat.slug,
        description: cat.description,
        imageUrl: cat.imageUrl,
        displayOrder: i + 1,
        featured: cat.featured,
        relatedCollections: cat.relatedCollections,
        isActive: true,
      },
      { upsert: true, new: true }
    );
    categoryMap.set(cat.slug, { _id: doc._id, name: doc.name, slug: doc.slug });

    for (const subName of cat.subcategories) {
      const subSlug = `${cat.slug}-${slugify(subName)}`;
      await Subcategory.findOneAndUpdate(
        { slug: subSlug },
        {
          categoryId: doc._id,
          name: subName,
          slug: subSlug,
          description: `${subName} crafted in ${cat.name}`,
          isActive: true,
        },
        { upsert: true, new: true }
      );
    }
  }

  // 7. Artisans & Sellers
  const sellerByArtisanSlug = new Map<string, { seller: any; artisan: any }>();
  for (let i = 0; i < SEED_ARTISANS_AND_SELLERS.length; i++) {
    const art = SEED_ARTISANS_AND_SELLERS[i];
    const sellerEmail = i === 0 ? "seller@artisora.world" : `${art.slug}@artisora.world`;

    const sellerUser = await User.findOneAndUpdate(
      { email: sellerEmail },
      {
        fullName: art.artisanName,
        email: sellerEmail,
        passwordHash: userPasswordHash,
        phone: `+1-555-010${i}`,
        role: "seller",
        isVerified: true,
        status: "active",
        countryCode: art.countryCode,
        preferredCurrency: art.baseCurrency,
        preferredLanguage: "en",
      },
      { upsert: true, new: true }
    );

    const seller = await Seller.findOneAndUpdate(
      { slug: art.slug },
      {
        userId: sellerUser._id,
        shopName: art.shopName,
        slug: art.slug,
        email: sellerEmail,
        phone: `+1-555-010${i}`,
        countryCode: art.countryCode,
        countryName: art.countryName,
        baseCurrency: art.baseCurrency,
        approvalStatus: "approved",
        isVerifiedSeller: true,
        isSeedDemo: true,
        commissionRate: 12,
        totalSalesCount: 42 + i * 7,
        ratingAverage: 4.85 + (i % 3) * 0.04,
        ratingCount: 18 + i * 3,
      },
      { upsert: true, new: true }
    );

    await SellerProfile.findOneAndUpdate(
      { sellerId: seller._id },
      {
        sellerId: seller._id,
        businessDescription: art.story,
        address: {
          street: "Heritage Artisan Quarter",
          city: art.cityRegion,
          state: art.countryName,
          postalCode: "10001",
          countryCode: art.countryCode,
        },
        profileImageUrl: art.portraitUrl,
        shopBannerUrl: art.bannerUrl,
        shippingDestinations: ["Worldwide"],
        defaultProcessingDays: 3,
      },
      { upsert: true, new: true }
    );

    const artisan = await ArtisanProfile.findOneAndUpdate(
      { slug: art.slug },
      {
        sellerId: seller._id,
        name: art.artisanName,
        slug: art.slug,
        title: art.title,
        story: art.story,
        countryCode: art.countryCode,
        countryName: art.countryName,
        cityRegion: art.cityRegion,
        craftSpecialization: art.craftSpecialization,
        yearsOfExperience: art.yearsOfExperience,
        techniques: art.techniques,
        portraitUrl: art.portraitUrl,
        workshopPhotos: art.workshopPhotos,
        verifiedArtisan: true,
        isSeedDemo: true,
        followersCount: 180 + i * 45,
        ratingAverage: 4.9,
        reviewCount: 24 + i * 4,
        featured: art.featured,
        awards: art.awards,
      },
      { upsert: true, new: true }
    );

    sellerByArtisanSlug.set(art.slug, { seller, artisan });
  }

  // 8. Seed 105+ Products, Images, Variants, Inventory & Reviews
  for (let i = 0; i < SEED_PRODUCTS.length; i++) {
    const spec = SEED_PRODUCTS[i];
    const cat = categoryMap.get(spec.categorySlug);
    const pair = sellerByArtisanSlug.get(spec.artisanSlug);
    if (!cat || !pair) continue;

    const prodSlug = slugify(spec.title);
    const product = await Product.findOneAndUpdate(
      { slug: prodSlug },
      {
        title: spec.title,
        slug: prodSlug,
        description: spec.description,
        shortStory: spec.shortStory,
        sellerId: pair.seller._id,
        artisanId: pair.artisan._id,
        artisanName: pair.artisan.name,
        categoryId: cat._id,
        categorySlug: cat.slug,
        categoryName: cat.name,
        collectionTags: spec.collectionTags,
        images: spec.images,
        images360: spec.images,
        model3dPreset: spec.model3dPreset,
        model3dColors: spec.model3dColors,
        basePrice: spec.basePrice,
        discountPrice: spec.discountPrice,
        baseCurrency: pair.seller.baseCurrency,
        countryOfOrigin: pair.artisan.countryCode,
        countryName: pair.artisan.countryName,
        material: spec.material,
        craftingTechnique: spec.craftingTechnique,
        dimensions: spec.dimensions,
        weightKg: spec.weightKg,
        color: spec.color,
        stockQuantity: spec.stockQuantity,
        availableSizes: spec.availableSizes,
        customizationOptions: spec.customizationOptions,
        productionTimeDays: spec.productionTimeDays,
        shippingDestinations: ["Worldwide"],
        estimatedDeliveryDays: { min: 4, max: 10 },
        ratingAverage: Number((4.65 + (i % 7) * 0.05).toFixed(2)),
        ratingCount: 8 + (i % 15),
        salesCount: 14 + (i % 35),
        viewCount: 140 + i * 11,
        isTrending: spec.isTrending,
        isBestSeller: spec.isBestSeller,
        isNewArrival: spec.isNewArrival,
        isFeatured: spec.isFeatured,
        isSeedDemo: true,
        approvalStatus: "approved",
        isActive: true,
      },
      { upsert: true, new: true }
    );

    const skuBase = `ART-${String(i + 1).padStart(4, "0")}`;
    await ProductInventory.findOneAndUpdate(
      { productId: product._id },
      {
        productId: product._id,
        sellerId: pair.seller._id,
        sku: skuBase,
        quantityAvailable: spec.stockQuantity,
        lowStockThreshold: 3,
        warehouseCountry: pair.artisan.countryCode,
        restockLeadDays: spec.productionTimeDays + 3,
      },
      { upsert: true, new: true }
    );

    await ProductVariant.findOneAndUpdate(
      { sku: `${skuBase}-STD` },
      {
        productId: product._id,
        sku: `${skuBase}-STD`,
        name: "Standard Gallery Edition",
        size: spec.availableSizes[0],
        color: spec.color,
        priceDeltaBase: 0,
        stockQuantity: spec.stockQuantity,
        isActive: true,
      },
      { upsert: true, new: true }
    );

    const imgCount = await ProductImage.countDocuments({ productId: product._id });
    if (imgCount === 0) {
      await ProductImage.insertMany(
        spec.images.map((url, idx) => ({
          productId: product._id,
          url,
          altText: `${spec.title} — angle ${idx + 1}`,
          isPrimary: idx === 0,
          is360Frame: true,
          frameIndex: idx,
          displayOrder: idx,
        }))
      );
    }

    // Seed verified review for first 35 products so every category has real reviews
    if (i < 40) {
      const reviewCount = await Review.countDocuments({ productId: product._id });
      if (reviewCount === 0) {
        await Review.create({
          productId: product._id,
          sellerId: pair.seller._id,
          userId: demoCustomer._id,
          reviewerName: i % 2 === 0 ? "Clara Sterling" : "Henrik Lindqvist",
          reviewerCountry: i % 2 === 0 ? "United States" : "Sweden",
          rating: 5,
          title: "Museum-worthy craftsmanship and careful crating",
          comment: `The texture and finishing on ${spec.title} exceeded every expectation. Arrived in archival packaging with an artisan authenticity card from ${pair.artisan.countryName}.`,
          verifiedPurchase: true,
          helpfulCount: 6 + (i % 9),
          moderationStatus: "approved",
        });
      }
    }

    if (i < 15) {
      const qCount = await ProductQuestion.countDocuments({ productId: product._id });
      if (qCount === 0) {
        await ProductQuestion.create({
          productId: product._id,
          askerName: "Sophia Laurent",
          question: "Is each piece signed or accompanied by a certificate of origin?",
          answer: `Yes — every work from ${pair.seller.shopName} includes a signed workshop provenance card detailing the maker, region, and traditional technique.`,
          answeredBy: pair.artisan.name,
          answeredAt: new Date(),
        });
      }
    }
  }

  // Update category product counts accurately
  for (const [, cat] of categoryMap.entries()) {
    const count = await Product.countDocuments({ categoryId: cat._id, isActive: true, approvalStatus: "approved" });
    await Category.findByIdAndUpdate(cat._id, { productCount: count });
  }

  // 9. Homepage Banners
  const bannerCount = await HomepageBanner.countDocuments();
  if (bannerCount === 0) {
    await HomepageBanner.insertMany([
      {
        placement: "announcement",
        title: "Complimentary Insured Global Express on Orders Over $280 • Code ARTISAN15 for 15% Off",
        subtitle: "Direct from master workshops in 20+ countries with live multi-currency pricing.",
        ctaText: "Explore New Arrivals",
        ctaLink: "/shop?sort=newest",
        displayOrder: 1,
        isActive: true,
      },
      {
        placement: "hero",
        title: "Discover the Art of Handmade.",
        subtitle: "Explore unique handcrafted treasures from talented artisans across the world.",
        ctaText: "Explore Collection",
        ctaLink: "/shop",
        imageUrl: "https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=1800&q=85",
        badgeText: "Curated Global Handicraft Marketplace",
        displayOrder: 1,
        isActive: true,
      },
      {
        placement: "editorial_collection",
        title: "Earth & Kiln: Wood-Fired Stoneware & Quartz Pottery",
        subtitle: "From Kyoto anagama kilns to Jaipur blue quartz ateliers.",
        ctaText: "View Ceramic & Pottery",
        ctaLink: "/categories/handmade-pottery",
        imageUrl: "https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=1200&q=80",
        badgeText: "Editorial Vol. I",
        displayOrder: 1,
        isActive: true,
      },
      {
        placement: "editorial_collection",
        title: "Loom & Heritage: Hand-Knotted Wool & Natural Indigo",
        subtitle: "Zapotec pedal looms, Atlas mountains wool, and Banarasi brocades.",
        ctaText: "Explore Textiles & Rugs",
        ctaLink: "/categories/handwoven-rugs",
        imageUrl: "https://images.unsplash.com/photo-1600166898405-da9535204843?auto=format&fit=crop&w=1200&q=80",
        badgeText: "Editorial Vol. II",
        displayOrder: 2,
        isActive: true,
      },
      {
        placement: "editorial_collection",
        title: "Warm Metal & Stone: Pierced Brass & Pietra Dura",
        subtitle: "Fez lantern guilds, Anatolian copper, and Agra marble inlay.",
        ctaText: "Discover Brass & Marble",
        ctaLink: "/categories/brass-products",
        imageUrl: "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1200&q=80",
        badgeText: "Editorial Vol. III",
        displayOrder: 3,
        isActive: true,
      },
    ]);
  }

  // 10. CMS Pages (About, FAQ, Policies, Blog)
  const cmsPages = [
    {
      slug: "about-us",
      title: "About ARTISORA — The World of Handmade",
      subtitle: "Connecting master artisans in over 20 countries with discerning collectors worldwide.",
      contentMarkdown:
        "ARTISORA was founded to preserve living craft traditions by building a transparent, gallery-grade global marketplace where independent workshops set their own prices in their native currency and reach international patrons without middlemen.",
      updatedBy: superAdmin.email,
    },
    {
      slug: "faq",
      title: "Frequently Asked Questions",
      subtitle: "International shipping, duties, custom commissions, and artisan verification.",
      contentMarkdown:
        "Every artisan on ARTISORA undergoes guild and craftsmanship verification. Prices remain anchored in the artisan's native currency and convert live for your local view. Complimentary insured express shipping applies on orders over $280 USD.",
      updatedBy: superAdmin.email,
    },
    {
      slug: "shipping-policy",
      title: "International Shipping & Customs Policy",
      subtitle: "Insured global dispatch via DHL Express, FedEx International, UPS, and India Post.",
      contentMarkdown:
        "All fragile ceramics, stone, and glass works ship in double-walled eco-archival crating. Estimated VAT and customs duties are transparently calculated before checkout based on your destination country.",
      updatedBy: superAdmin.email,
    },
    {
      slug: "return-policy",
      title: "Returns, Refunds & Artisan Protection",
      subtitle: "14-day Collector Guarantee on every international order.",
      contentMarkdown:
        "If an artwork arrives damaged in transit or differs materially from its listing, you may request an insured return or full refund directly from your Customer Dashboard within 14 days of delivery.",
      updatedBy: superAdmin.email,
    },
    {
      slug: "privacy-policy",
      title: "Privacy Policy & GDPR Data Protection",
      subtitle: "How ARTISORA protects your personal information and payment security.",
      contentMarkdown:
        "We never store raw card numbers or CVV values. All payment authorizations are handled directly via PCI-DSS compliant Stripe and Razorpay gateways. You may export or delete your profile data anytime.",
      updatedBy: superAdmin.email,
    },
    {
      slug: "terms-and-conditions",
      title: "Terms & Conditions",
      subtitle: "Marketplace terms for international buyers and verified artisan sellers.",
      contentMarkdown:
        "By using ARTISORA, buyers and sellers agree to ethical trade practices, authentic handmade provenance disclosures, and transparent multi-currency settlement rules.",
      updatedBy: superAdmin.email,
    },
    {
      slug: "journal-anagama-kilns",
      title: "Inside Kyoto's Five-Day Wood-Fired Anagama Kilns",
      subtitle: "Field notes from Kiyomizu Earth Studio on natural pine-ash glazes.",
      contentMarkdown:
        "For 120 sleepless hours, Master Kenji Takahashi feeds split red pine into a hillside tunnel kiln until temperatures climb past 1,300°C, letting natural wood ash fuse into irreproducible celadon glass.",
      updatedBy: superAdmin.email,
    },
  ];
  for (const page of cmsPages) {
    await CMSPage.findOneAndUpdate({ slug: page.slug }, page, { upsert: true, new: true });
  }

  // 11. Sample Customer Order + Shipment Tracking (so Track Order & Dashboards have live data)
  const existingOrders = await Order.countDocuments();
  if (existingOrders === 0) {
    const firstProd = await Product.findOne({ slug: "jaipur-cobalt-quartz-amphora-vase" });
    if (firstProd) {
      const sampleOrder = await Order.create({
        orderNumber: "ART-2026-10042",
        userId: demoCustomer._id,
        customerInfo: {
          fullName: demoCustomer.fullName,
          email: demoCustomer.email,
          phone: "+1-212-555-0194",
        },
        shippingAddress: {
          fullName: "Clara Sterling",
          phone: "+1-212-555-0194",
          street: "418 Crosby Street, Apt 4B",
          city: "New York",
          state: "NY",
          postalCode: "10012",
          countryCode: "US",
          countryName: "United States",
        },
        deliveryMethod: {
          carrierCode: "DHL_INTL",
          carrierName: "DHL Express Worldwide",
          estimatedDays: "3-6 business days",
          shippingCostUSD: 22,
        },
        giftOptions: {
          isGift: true,
          giftMessage: "Warm wishes for your new gallery space.",
          giftWrapFeeUSD: 0,
        },
        subtotalUSD: 126.46,
        discountUSD: 0,
        shippingUSD: 22,
        taxUSD: 8.85,
        dutiesEstimateUSD: 2.53,
        totalUSD: 159.84,
        displayCurrency: "USD",
        displayTotal: 159.84,
        paymentCurrency: "USD",
        paymentGateway: "sandbox",
        paymentStatus: "paid",
        orderStatus: "in_transit",
        currencyConversion: {
          originalAmount: 10800,
          originalCurrency: "INR",
          exchangeRate: 0.01171,
          displayCurrency: "USD",
          convertedAmount: 126.46,
          conversionTimestamp: new Date(),
        },
        invoiceNumber: "INV-ART-10042",
      });

      await OrderItem.create({
        orderId: sampleOrder._id,
        productId: firstProd._id,
        sellerId: firstProd.sellerId,
        title: firstProd.title,
        imageUrl: firstProd.images[0],
        artisanName: firstProd.artisanName,
        selectedSize: "Standard Gallery Size",
        selectedColor: firstProd.color,
        quantity: 1,
        originalAmount: 10800,
        originalCurrency: "INR",
        exchangeRateToDisplay: 0.01171,
        displayCurrency: "USD",
        convertedUnitAmount: 126.46,
        unitPriceUSD: 126.46,
        lineTotalUSD: 126.46,
        itemStatus: "shipped",
      });

      await Shipment.create({
        orderId: sampleOrder._id,
        orderNumber: sampleOrder.orderNumber,
        sellerId: firstProd.sellerId,
        carrierCode: "DHL_INTL",
        carrierName: "DHL Express Worldwide",
        trackingNumber: "ART-DHL-982410",
        status: "in_transit",
        estimatedDeliveryDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
        events: [
          {
            status: "label_created",
            location: "Jaipur, India",
            note: "Archival protective crating prepared by Jaipur Blue Kiln Atelier.",
            timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
          },
          {
            status: "picked_up",
            location: "Jaipur International Hub",
            note: "Handed over to DHL Express Worldwide courier.",
            timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
          },
          {
            status: "in_transit",
            location: "Leipzig Transit Facility, Germany",
            note: "Cleared export inspection and en route to New York JFK.",
            timestamp: new Date(Date.now() - 12 * 60 * 60 * 1000),
          },
        ],
      });
    }
  }

  console.log(`[Seed] ARTISORA database ready: ${await Category.countDocuments()} categories, ${await Product.countDocuments()} products, ${await ArtisanProfile.countDocuments()} artisans.`);
}

if (require.main === module) {
  connectDB()
    .then(() => seedDatabase())
    .then(() => process.exit(0))
    .catch((err) => {
      console.error("[Seed] Error:", err);
      process.exit(1);
    });
}
