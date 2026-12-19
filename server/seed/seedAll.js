require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const { INDIA_STATES_AND_UTS, slugify } = require('./indiaGeography');
const {
  PACKAGES_DATA,
  WEDDING_EVENTS_DATA,
  DECORATIONS_DATA,
  ENTERTAINMENT_DATA,
  SPECIAL_EFFECTS_DATA,
  CATERING_DATA,
  VENDOR_SAMPLES,
  VENUES_DATA,
  COUPONS_DATA,
  CONTENT_ITEMS_DATA,
} = require('./marketplaceData');

const User = require('../models/User');
const State = require('../models/State');
const District = require('../models/District');
const City = require('../models/City');
const Destination = require('../models/Destination');
const Venue = require('../models/Venue');
const WeddingPackage = require('../models/WeddingPackage');
const WeddingEvent = require('../models/WeddingEvent');
const Decoration = require('../models/Decoration');
const Entertainment = require('../models/Entertainment');
const SpecialEffect = require('../models/SpecialEffect');
const Catering = require('../models/Catering');
const Service = require('../models/Service');
const Vendor = require('../models/Vendor');
const Coupon = require('../models/Coupon');
const ContentItem = require('../models/ContentItem');
const PricingConfig = require('../models/PricingConfig');
const WeddingPlanner = require('../models/WeddingPlanner');
const Review = require('../models/Review');

async function seedDatabase(options = { reset: true }) {
  if (mongoose.connection.readyState === 0) {
    await connectDB();
  }

  const existingStates = await State.countDocuments();
  if (!options.reset && existingStates >= 36) {
    console.log('Database already seeded. Skipping.');
    return;
  }

  console.log('Seeding VIVAAH VISTA All-India Marketplace database...');

  if (options.reset) {
    await Promise.all([
      State.deleteMany({}),
      District.deleteMany({}),
      City.deleteMany({}),
      Destination.deleteMany({}),
      Venue.deleteMany({}),
      WeddingPackage.deleteMany({}),
      WeddingEvent.deleteMany({}),
      Decoration.deleteMany({}),
      Entertainment.deleteMany({}),
      SpecialEffect.deleteMany({}),
      Catering.deleteMany({}),
      Service.deleteMany({}),
      Vendor.deleteMany({}),
      Coupon.deleteMany({}),
      ContentItem.deleteMany({}),
      PricingConfig.deleteMany({}),
      WeddingPlanner.deleteMany({}),
      Review.deleteMany({}),
    ]);
  }

  // 1. Pricing Config
  await PricingConfig.findOneAndUpdate(
    { key: 'global' },
    {
      key: 'global',
      gstPercentage: 18,
      serviceChargePercentage: 5,
      contingencyPercentage: 3,
      platformCommissionPercentage: 7,
      managementFeePercentage: 8,
      managementFeeFixedMinimum: 75000,
      advancePaymentPercentage: 25,
      peakSeasonMonths: [11, 12, 1, 2],
      peakSeasonMultiplier: 1.15,
      weekendMultiplier: 1.08,
      defaultTravelLogisticsPerEvent: 18000,
    },
    { upsert: true, new: true }
  );

  // 2. Demo Users (clearly flagged isDemoAccount: true)
  const demoUsersSpec = [
    { name: 'Vivaah Admin Concierge', email: 'admin@vivaahvista.in', password: 'Password123!', role: 'admin', phone: '+91 98100 00001', city: 'New Delhi', state: 'Delhi', isDemoAccount: true },
    { name: 'Ananya Sharma (Demo Couple)', email: 'customer@vivaahvista.in', password: 'Password123!', role: 'customer', phone: '+91 98100 00002', city: 'Mumbai', state: 'Maharashtra', isDemoAccount: true, weddingProfile: { partnerName: 'Rohan Malhotra', preferredCity: 'Udaipur', preferredState: 'Rajasthan', estimatedGuests: 250, estimatedBudget: 4500000, weddingStyle: 'Royal Heritage' } },
    { name: 'Aarav Luxury Studios (Demo Vendor)', email: 'vendor@vivaahvista.in', password: 'Password123!', role: 'vendor', phone: '+91 98100 00003', city: 'Udaipur', state: 'Rajasthan', isDemoAccount: true },
    { name: 'Kavya Rathore (Lead Planner)', email: 'planner@vivaahvista.in', password: 'Password123!', role: 'planner', phone: '+91 98100 00004', city: 'Jaipur', state: 'Rajasthan', isDemoAccount: true },
  ];

  const userMap = {};
  for (const spec of demoUsersSpec) {
    let user = await User.findOne({ email: spec.email });
    if (!user) {
      user = await User.create(spec);
    }
    userMap[spec.role] = user;
  }

  // Create WeddingPlanner record
  await WeddingPlanner.findOneAndUpdate(
    { user: userMap.planner._id },
    {
      user: userMap.planner._id,
      fullName: 'Kavya Rathore',
      specialty: 'Royal Palaces, Beachfront & Multi-City Destination Weddings',
      experienceYears: 9,
      languages: ['English', 'Hindi', 'Rajasthani', 'Gujarati'],
      citiesCovered: ['Udaipur', 'Jaipur', 'Jodhpur', 'Goa', 'New Delhi', 'Mussoorie'],
      bio: 'Senior Wedding Director specializing in 3-day destination palace buyouts and multi-cultural ceremonies.',
      phone: '+91 98100 00004',
      isAvailable: true,
      isVerified: true,
    },
    { upsert: true, new: true }
  );

  // 3. States, Districts, Cities, Destinations
  const cityLookup = {}; // key: lowercase city name -> cityDoc
  const stateLookup = {};
  const districtLookup = {};
  const destLookup = {};

  for (const st of INDIA_STATES_AND_UTS) {
    const stateSlug = slugify(st.name);
    const stateDoc = await State.create({
      name: st.name,
      slug: stateSlug,
      code: st.code,
      type: st.type,
      region: st.region,
      capital: st.capital,
      description: st.description,
      image: st.image,
      coordinates: { lat: st.lat, lng: st.lng },
      seoTitle: `Destination Weddings in ${st.name} | VIVAAH VISTA`,
      seoDescription: `Plan a luxury destination wedding in ${st.name}. Explore venues, planners, catering, and transparent pricing across districts and cities.`,
    });
    stateLookup[st.name.toLowerCase()] = stateDoc;

    for (const c of st.cities) {
      const distSlug = slugify(c.district);
      const distKey = `${stateSlug}::${distSlug}`;
      let distDoc = districtLookup[distKey];
      if (!distDoc) {
        distDoc = await District.create({
          name: c.district,
          slug: distSlug,
          state: stateDoc._id,
          stateName: stateDoc.name,
          coordinates: { lat: c.lat, lng: c.lng },
        });
        districtLookup[distKey] = distDoc;
      }

      const citySlug = slugify(c.name);
      const isComingSoon = Boolean(c.comingSoon);
      const cityDoc = await City.create({
        name: c.name,
        slug: citySlug,
        district: distDoc._id,
        districtName: distDoc.name,
        state: stateDoc._id,
        stateName: stateDoc.name,
        stateSlug,
        destinationTypes: c.types,
        isPopularWeddingHub: Boolean(c.popular),
        isDestinationActive: !isComingSoon,
        status: isComingSoon ? 'coming_soon' : 'active',
        description: `${c.name} in ${c.district} district, ${st.name} offers ${c.types.join(' & ').toLowerCase()} destination wedding backdrops.`,
        image: c.image || st.image,
        coordinates: { lat: c.lat, lng: c.lng },
        travelConnectivity: {
          nearestAirport: c.airport || 'Regional Airport Access',
          nearestRailway: c.railway || 'Major Rail Junction',
          roadAccess: 'National Highway & Private Fleet Transfers',
        },
        seasonalInfo: {
          bestMonths: c.bestMonths || 'Oct - Mar',
          peakSeason: 'Nov - Feb',
          monsoonNotes: 'Covered glasshouse or indoor ballroom recommended during peak monsoon.',
        },
        estimatedBudgetRange: {
          min: c.budgetMin || 800000,
          max: c.budgetMax || 4500000,
        },
        localAttractions: [`${c.name} Heritage Circuit`, `${c.name} Scenic Viewpoints`, `Local Culinary Walk`],
        weddingStyles: c.types,
        seoTitle: `Destination Wedding in ${c.name}, ${st.name} | Venues & Packages | VIVAAH VISTA`,
        seoDescription: `Discover wedding venues, decorators, catering, and custom packages in ${c.name}, ${st.name}. Live budget estimator & verified availability.`,
      });
      cityLookup[c.name.toLowerCase()] = cityDoc;

      const destDoc = await Destination.create({
        name: `${c.name}, ${st.name}`,
        slug: citySlug,
        city: cityDoc._id,
        district: distDoc._id,
        state: stateDoc._id,
        stateName: st.name,
        stateSlug,
        cityName: c.name,
        citySlug,
        destinationType: c.types[0] || 'Urban Luxury',
        overview: `${c.name} (${c.district}, ${st.name}) is celebrated for ${c.types.join(', ')} celebrations. Ideal season: ${c.bestMonths || 'Oct - Mar'}.`,
        popularLocations: [`${c.name} Central Heritage Zone`, `${c.name} Resort Corridor`],
        photographs: [c.image || st.image, '/images/floral-mandap.jpg', '/images/sangeet-night.jpg'],
        travelConnectivity: {
          airport: c.airport || 'Nearest Domestic/Intl Airport',
          railway: c.railway || 'Nearest Railhead',
          highway: 'Seamless intercity luxury coach & sedan transfers',
        },
        accommodationOptions: ['Luxury Suites & Palaces', '4-Star & 5-Star Guest Blocks', 'Boutique Heritage Villas'],
        seasonalInfo: {
          bestMonths: c.bestMonths || 'Oct - Mar',
          climateNote: 'Plan outdoor ceremonies around golden hour; indoor backup advised in summer/monsoon.',
        },
        estimatedBudgetMin: c.budgetMin || 800000,
        estimatedBudgetMax: c.budgetMax || 4500000,
        weddingStyles: c.types,
        localAttractions: [`${c.name} Cultural Landmarks`, 'Artisanal Shopping & Guest Excursions'],
        coordinates: { lat: c.lat, lng: c.lng },
        verificationStatus: isComingSoon ? 'coming_soon' : 'active_destination',
        isFeatured: Boolean(c.popular),
        seoTitle: `${c.name} Destination Weddings | ${st.name} | VIVAAH VISTA`,
        seoDescription: `Plan your complete wedding in ${c.name}, ${st.name}. Explore venues, events, custom packages, and dynamic budget quotes.`,
      });
      destLookup[c.name.toLowerCase()] = destDoc;
    }
  }

  // 4. Core Marketplace Catalogs
  await WeddingPackage.insertMany(PACKAGES_DATA);
  await WeddingEvent.insertMany(WEDDING_EVENTS_DATA);
  await Decoration.insertMany(DECORATIONS_DATA);
  await Entertainment.insertMany(ENTERTAINMENT_DATA);
  await SpecialEffect.insertMany(SPECIAL_EFFECTS_DATA);
  await Catering.insertMany(CATERING_DATA);

  // 5. Vendors + Services
  const vendorDocs = [];
  for (let i = 0; i < VENDOR_SAMPLES.length; i++) {
    const v = VENDOR_SAMPLES[i];
    const cityDoc = cityLookup[v.city.toLowerCase()] || Object.values(cityLookup)[0];
    const vendorDoc = await Vendor.create({
      user: i === 0 ? userMap.vendor._id : undefined,
      businessName: v.businessName,
      slug: slugify(`${v.businessName}-${v.city}`),
      category: v.category,
      state: cityDoc.state,
      district: cityDoc.district,
      city: cityDoc._id,
      cityName: cityDoc.name,
      stateName: cityDoc.stateName,
      address: `${cityDoc.name}, ${cityDoc.stateName}`,
      portfolio: v.portfolio,
      bio: v.bio,
      services: v.services,
      pricingUnit: v.pricingUnit,
      basePrice: v.basePrice,
      pricingAvailable: v.pricingAvailable,
      ratingAvg: v.ratingAvg,
      reviewsCount: v.reviewsCount,
      contact: { phone: '+91 98200 11223', email: 'concierge@vivaahvista.in', whatsapp: '919820011223' },
      verificationStatus: v.verificationStatus,
      licenseNumber: v.licenseNumber,
      insuranceValid: Boolean(v.insuranceValid),
    });
    vendorDocs.push(vendorDoc);

    await Service.create({
      name: `${v.businessName} — ${v.category}`,
      category: v.category,
      pricingUnit: v.pricingUnit,
      basePrice: v.basePrice,
      pricingAvailable: v.pricingAvailable,
      description: v.bio,
      inclusions: v.services,
      vendor: vendorDoc._id,
      verificationStatus: v.verificationStatus === 'pending_verification' ? 'independently_listed' : v.verificationStatus,
    });
  }

  // 6. Venues (only in specific cities; we do NOT invent fake venues in cities without data)
  const createdVenues = [];
  for (const vn of VENUES_DATA) {
    const cityDoc = cityLookup[vn.city.toLowerCase()];
    const destDoc = destLookup[vn.city.toLowerCase()];
    if (!cityDoc) continue;
    const venueDoc = await Venue.create({
      ...vn,
      slug: slugify(`${vn.name}-${vn.city}`),
      city: cityDoc._id,
      district: cityDoc.district,
      state: cityDoc.state,
      destination: destDoc ? destDoc._id : undefined,
      cityName: cityDoc.name,
      stateName: cityDoc.stateName,
      coordinates: { lat: vn.lat, lng: vn.lng },
      contactDetails: {
        phone: '+91 98100 00001',
        email: 'venues@vivaahvista.in',
        managerName: 'VIVAAH VISTA Venue Desk',
      },
      ratingAvg: vn.verificationStatus === 'verified_partner' ? 4.9 : 4.7,
      reviewsCount: 1,
    });
    createdVenues.push(venueDoc);

    // Add transparent Sample Review labeled clearly
    await Review.create({
      author: userMap.customer._id,
      authorName: 'Sample Review (Demo Showcase)',
      targetType: 'venue',
      venue: venueDoc._id,
      rating: 5,
      title: `Seamless hospitality & ceremonial readiness at ${venueDoc.name}`,
      comment: 'Sample/demo evaluation demonstrating venue review structure. Real reviews are posted exclusively after verified bookings.',
      isVerifiedBooking: false,
      isDemoSample: true,
    });
  }

  // 7. Coupons & Content Items
  await Coupon.insertMany(COUPONS_DATA);
  await ContentItem.insertMany(CONTENT_ITEMS_DATA);

  const counts = {
    states: await State.countDocuments(),
    districts: await District.countDocuments(),
    cities: await City.countDocuments(),
    destinations: await Destination.countDocuments(),
    venues: createdVenues.length,
    vendors: vendorDocs.length,
    packages: PACKAGES_DATA.length,
    events: WEDDING_EVENTS_DATA.length,
  };
  console.log('Seed completed successfully:', counts);
  return counts;
}

if (require.main === module) {
  seedDatabase({ reset: true })
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('Seed failed:', err);
      process.exit(1);
    });
}

module.exports = { seedDatabase };
