// Decimal-safe Wedding Pricing Engine (operates in integer paise internally to avoid IEEE-754 drift)

const toPaise = (rupees) => Math.round(Number(rupees || 0) * 100);
const fromPaise = (paise) => Math.round(paise / 100);
const pctOf = (paise, percent) => Math.round((paise * Number(percent || 0)) / 100);

const DECOR_TIER_BASE_RATES = {
  Basic: 85000,
  Standard: 165000,
  Premium: 290000,
  Luxury: 450000,
  'Ultra Luxury': 680000,
};

const PHOTOGRAPHY_RATES_PER_DAY = {
  'Basic Coverage': 55000,
  'Standard Coverage': 110000,
  'Editorial Cinema & Drone': 195000,
  'Royal Multi-Cam Production': 320000,
};

const DEFAULT_CATERING_PER_GUEST = {
  Vegetarian: 1650,
  Jain: 1750,
  'Non-Vegetarian': 2100,
  Mixed: 2000,
};

function isWeekendDate(dateStr) {
  if (!dateStr) return false;
  const d = new Date(`${dateStr}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return false;
  const day = d.getUTCDay(); // 0=Sun, 5=Fri, 6=Sat
  return day === 0 || day === 5 || day === 6;
}

function isPeakSeasonDate(dateStr, peakMonths = [11, 12, 1, 2]) {
  if (!dateStr) return false;
  const d = new Date(`${dateStr}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return false;
  const month = d.getUTCMonth() + 1;
  return peakMonths.includes(month);
}

/**
 * Calculates a complete, itemized wedding quotation breakdown.
 * Never fabricates confirmed vendor prices: marks missing prices as "Request Quote".
 */
function calculateWeddingBudget(input, config = {}, context = {}) {
  const {
    guestCount = 200,
    numberOfDays = 2,
    weddingStartDate,
    packageTier = 'Build Your Own Wedding',
    packageBasePrice = 0,
    events = [],
    venue = null,
    accommodation = {},
    transportation = {},
    selectedEntertainment = [],
    selectedSpecialEffects = [],
    photographyTier = 'Standard Coverage',
    coupon = null,
  } = input;

  const safeGuests = Math.max(10, Number(guestCount) || 10);
  const safeDays = Math.max(1, Number(numberOfDays) || 1);
  const safeEventsCount = Math.max(1, events.length || Number(input.numberOfEvents) || 1);

  const lineItems = [];
  let hasCustomQuoteItems = false;

  // 1. Venue Cost (Per Day * Selected Days)
  let venuePaise = 0;
  if (venue) {
    if (venue.pricingAvailable && venue.pricePerDay != null) {
      venuePaise = toPaise(venue.pricePerDay) * safeDays;
      lineItems.push({
        category: 'Venue',
        title: `${venue.name} (${venue.propertyType})`,
        description: `${safeDays} day(s) venue tariff (${venue.verificationStatus.replace('_', ' ')})`,
        pricingUnit: 'per_day',
        quantity: safeDays,
        unitPrice: Number(venue.pricePerDay),
        isRequestQuote: false,
        lineTotal: fromPaise(venuePaise),
      });
    } else {
      hasCustomQuoteItems = true;
      lineItems.push({
        category: 'Venue',
        title: `${venue.name} (${venue.propertyType})`,
        description: 'Venue tariff unavailable upfront — Request Quote from venue desk',
        pricingUnit: 'custom_quote',
        quantity: safeDays,
        unitPrice: 0,
        isRequestQuote: true,
        lineTotal: 0,
      });
    }
  } else if (packageBasePrice > 0) {
    venuePaise = toPaise(packageBasePrice);
    lineItems.push({
      category: 'Package Baseline',
      title: `${packageTier} Baseline Allocation`,
      description: 'Base curated tier allocation (customizable per service)',
      pricingUnit: 'fixed',
      quantity: 1,
      unitPrice: Number(packageBasePrice),
      isRequestQuote: false,
      lineTotal: fromPaise(venuePaise),
    });
  }

  // 2. Accommodation (Room Price * Rooms * Nights)
  const roomsCount = Math.max(0, Number(accommodation.roomsCount ?? input.roomsCount ?? 0));
  const nightsCount = Math.max(0, Number(accommodation.nightsCount ?? input.nightsCount ?? safeDays));
  const roomRate = Number(
    accommodation.ratePerNight || (venue && venue.roomRatePerNight) || 12000
  );
  const accommodationPaise = roomsCount > 0 && nightsCount > 0 ? toPaise(roomRate) * roomsCount * nightsCount : 0;
  if (accommodationPaise > 0) {
    lineItems.push({
      category: 'Accommodation',
      title: `Guest Room Block (${roomsCount} rooms × ${nightsCount} nights)`,
      description: `${accommodation.roomTier || 'Luxury Guest Rooms'}`,
      pricingUnit: 'per_room_night',
      quantity: roomsCount * nightsCount,
      unitPrice: roomRate,
      isRequestQuote: false,
      lineTotal: fromPaise(accommodationPaise),
    });
  }

  // 3. Per-Event Food + Decoration
  let foodPaise = 0;
  let decorationPaise = 0;

  const effectiveEvents =
    events.length > 0
      ? events
      : Array.from({ length: safeEventsCount }, (_, i) => ({
          eventName: i === 0 ? 'Wedding Ceremony' : `Celebration Event ${i + 1}`,
          decorationTier: 'Premium',
          dietaryType: 'Vegetarian',
          mealsCount: 1,
        }));

  for (const evt of effectiveEvents) {
    const evtGuests = Math.max(10, Number(evt.guestCount || safeGuests));
    const mealsCount = evt.mealsCount != null ? Number(evt.mealsCount) : 1;
    const dietary = evt.dietaryType || 'Vegetarian';
    const perGuestRate =
      evt.cateringPricePerGuest != null
        ? Number(evt.cateringPricePerGuest)
        : DEFAULT_CATERING_PER_GUEST[dietary] || 1750;

    if (mealsCount > 0) {
      const evtFoodPaise = toPaise(perGuestRate) * evtGuests * mealsCount;
      foodPaise += evtFoodPaise;
      lineItems.push({
        category: 'Catering',
        title: `${evt.eventName} — ${evt.cateringCuisine || 'Curated'} (${dietary})`,
        description: `${evtGuests} guests × ${mealsCount} meal(s) @ ₹${perGuestRate.toLocaleString('en-IN')}/guest`,
        pricingUnit: 'per_guest',
        quantity: evtGuests * mealsCount,
        unitPrice: perGuestRate,
        isRequestQuote: false,
        lineTotal: fromPaise(evtFoodPaise),
        eventName: evt.eventName,
      });
    }

    const decorTier = evt.decorationTier || 'Premium';
    const decorBase =
      evt.decorationPrice != null
        ? Number(evt.decorationPrice)
        : DECOR_TIER_BASE_RATES[decorTier] || 220000;
    const evtDecorPaise = toPaise(decorBase);
    decorationPaise += evtDecorPaise;
    lineItems.push({
      category: 'Decoration',
      title: `${evt.eventName} — ${evt.decorationCategory || evt.theme || 'Royal Traditional'} (${decorTier})`,
      description: `Mandap/Stage, floral styling & lighting for ${evt.eventName}`,
      pricingUnit: 'per_event',
      quantity: 1,
      unitPrice: decorBase,
      isRequestQuote: false,
      lineTotal: fromPaise(evtDecorPaise),
      eventName: evt.eventName,
    });
  }

  // 4. Photography & Videography (Coverage Package * Days)
  const photoDailyRate =
    Number(input.photographyDailyRate) ||
    PHOTOGRAPHY_RATES_PER_DAY[photographyTier] ||
    PHOTOGRAPHY_RATES_PER_DAY['Standard Coverage'];
  const photographyPaise = toPaise(photoDailyRate) * safeDays;
  lineItems.push({
    category: 'Photography & Film',
    title: `${photographyTier} (${safeDays} days)`,
    description: 'Candid photography, traditional video & editorial highlights',
    pricingUnit: 'per_day',
    quantity: safeDays,
    unitPrice: photoDailyRate,
    isRequestQuote: false,
    lineTotal: fromPaise(photographyPaise),
  });

  // 5. Entertainment (Artist/Vendor Cost * Event Count or Request Quote)
  let entertainmentPaise = 0;
  for (const item of selectedEntertainment) {
    if (item.pricingAvailable !== false && item.basePrice != null) {
      const units = Math.max(1, Number(item.units || 1));
      const itemPaise = toPaise(item.basePrice) * units;
      entertainmentPaise += itemPaise;
      lineItems.push({
        category: 'Entertainment',
        title: item.name,
        description: `${item.category || 'Artist'} (${item.pricingUnit || 'per_event'})`,
        pricingUnit: item.pricingUnit || 'per_event',
        quantity: units,
        unitPrice: Number(item.basePrice),
        isRequestQuote: false,
        lineTotal: fromPaise(itemPaise),
      });
    } else {
      hasCustomQuoteItems = true;
      lineItems.push({
        category: 'Entertainment',
        title: item.name,
        description: 'Artist availability & custom quotation required — Request Quote',
        pricingUnit: 'custom_quote',
        quantity: 1,
        unitPrice: 0,
        isRequestQuote: true,
        lineTotal: 0,
      });
    }
  }

  // 6. Special Effects (with compliance awareness)
  let specialEffectsPaise = 0;
  for (const fx of selectedSpecialEffects) {
    if (fx.pricingAvailable !== false && fx.basePrice != null) {
      const units = Math.max(1, Number(fx.units || 1));
      const fxPaise = toPaise(fx.basePrice) * units;
      specialEffectsPaise += fxPaise;
      lineItems.push({
        category: 'Special Effects',
        title: fx.name,
        description: fx.isPyrotechnicOrAerial
          ? 'Subject to local NOC, venue approval & licensed operator'
          : 'Venue-safe special effect',
        pricingUnit: fx.pricingUnit || 'per_event',
        quantity: units,
        unitPrice: Number(fx.basePrice),
        isRequestQuote: false,
        lineTotal: fromPaise(fxPaise),
      });
    } else {
      hasCustomQuoteItems = true;
      lineItems.push({
        category: 'Special Effects',
        title: fx.name,
        description: 'Authorized operator & NOC verification required — Request Quote',
        pricingUnit: 'custom_quote',
        quantity: 1,
        unitPrice: 0,
        isRequestQuote: true,
        lineTotal: 0,
      });
    }
  }

  // 7. Transportation (Vehicle Cost * Trips)
  const tripsCount = Math.max(0, Number(transportation.tripsCount || 0));
  const vehicleCostPerTrip = Number(transportation.costPerTrip || 24000);
  const transportationPaise = tripsCount > 0 ? toPaise(vehicleCostPerTrip) * tripsCount : 0;
  if (transportationPaise > 0) {
    lineItems.push({
      category: 'Transportation',
      title: `${transportation.vehicleType || 'Luxury Guest Fleet'} (${tripsCount} trips)`,
      description: 'Airport shuttles, baraat cars & VIP transfers',
      pricingUnit: 'per_trip',
      quantity: tripsCount,
      unitPrice: vehicleCostPerTrip,
      isRequestQuote: false,
      lineTotal: fromPaise(transportationPaise),
    });
  }

  // 8. Selected Marketplace Vendors (if explicitly added)
  let vendorAddonPaise = 0;
  if (Array.isArray(context.vendors)) {
    for (const v of context.vendors) {
      if (v.pricingAvailable && v.basePrice != null) {
        const multiplier =
          v.pricingUnit === 'per_guest'
            ? safeGuests
            : v.pricingUnit === 'per_day'
            ? safeDays
            : 1;
        const vPaise = toPaise(v.basePrice) * multiplier;
        vendorAddonPaise += vPaise;
        lineItems.push({
          category: `Vendor: ${v.category}`,
          title: v.businessName,
          description: `${v.verificationStatus.replace('_', ' ')} (${v.cityName})`,
          pricingUnit: v.pricingUnit,
          quantity: multiplier,
          unitPrice: Number(v.basePrice),
          isRequestQuote: false,
          lineTotal: fromPaise(vPaise),
          vendor: v._id,
        });
      } else {
        hasCustomQuoteItems = true;
        lineItems.push({
          category: `Vendor: ${v.category}`,
          title: v.businessName,
          description: 'Custom quotation required — Request Quote',
          pricingUnit: 'custom_quote',
          quantity: 1,
          unitPrice: 0,
          isRequestQuote: true,
          lineTotal: 0,
          vendor: v._id,
        });
      }
    }
  }

  // Base Subtotal
  const baseSubtotalPaise =
    venuePaise +
    accommodationPaise +
    foodPaise +
    decorationPaise +
    photographyPaise +
    entertainmentPaise +
    specialEffectsPaise +
    transportationPaise +
    vendorAddonPaise;

  // 9. Management Fee (Configured % or Minimum Fixed)
  const mgmtPct = config.managementFeePercentage ?? 8;
  const mgmtMinPaise = toPaise(config.managementFeeFixedMinimum ?? 75000);
  const managementPaise = Math.max(mgmtMinPaise, pctOf(baseSubtotalPaise, mgmtPct));

  // 10. Logistics & Travel Expenses
  const logisticsPerEvent = config.defaultTravelLogisticsPerEvent ?? 18000;
  const logisticsPaise = toPaise(logisticsPerEvent) * effectiveEvents.length;

  // 11. Seasonal & Weekend Pricing Adjustments (applied on Venue + Decor base)
  const peakMonths = config.peakSeasonMonths || [11, 12, 1, 2];
  const peakMultiplier = Number(config.peakSeasonMultiplier || 1.15);
  const weekendMultiplier = Number(config.weekendMultiplier || 1.08);
  const seasonalTargetPaise = venuePaise + decorationPaise;

  const seasonalAdjustmentPaise = isPeakSeasonDate(weddingStartDate, peakMonths)
    ? Math.round(seasonalTargetPaise * (peakMultiplier - 1))
    : 0;
  const weekendAdjustmentPaise = isWeekendDate(weddingStartDate)
    ? Math.round(seasonalTargetPaise * (weekendMultiplier - 1))
    : 0;

  const operatingSubtotalPaise =
    baseSubtotalPaise +
    managementPaise +
    logisticsPaise +
    seasonalAdjustmentPaise +
    weekendAdjustmentPaise;

  // 12. Service Charges, Contingency & Platform Commission
  const serviceChargesPaise = pctOf(operatingSubtotalPaise, config.serviceChargePercentage ?? 5);
  const contingencyPaise = pctOf(operatingSubtotalPaise, config.contingencyPercentage ?? 3);
  const platformCommissionPaise = pctOf(baseSubtotalPaise, config.platformCommissionPercentage ?? 7);

  // 13. Discounts / Coupons
  let discountPaise = 0;
  const grossBeforeDiscountPaise =
    operatingSubtotalPaise + serviceChargesPaise + contingencyPaise + platformCommissionPaise;

  if (coupon && coupon.isActive) {
    const minAmountPaise = toPaise(coupon.minBookingAmount || 0);
    if (grossBeforeDiscountPaise >= minAmountPaise) {
      if (coupon.discountType === 'percentage') {
        discountPaise = pctOf(grossBeforeDiscountPaise, coupon.discountValue);
      } else {
        discountPaise = toPaise(coupon.discountValue);
      }
      if (coupon.maxDiscountAmount) {
        discountPaise = Math.min(discountPaise, toPaise(coupon.maxDiscountAmount));
      }
    }
  }

  const taxablePaise = Math.max(0, grossBeforeDiscountPaise - discountPaise);

  // 14. GST Taxes
  const taxesPaise = pctOf(taxablePaise, config.gstPercentage ?? 18);
  const totalEstimatedPaise = taxablePaise + taxesPaise;

  const perPersonPaise = Math.round(totalEstimatedPaise / safeGuests);
  const advancePct = config.advancePaymentPercentage ?? 25;
  const advancePaise = pctOf(totalEstimatedPaise, advancePct);
  const remainingPaise = totalEstimatedPaise - advancePaise;

  return {
    baseCost: fromPaise(baseSubtotalPaise),
    venueCost: fromPaise(venuePaise),
    foodCost: fromPaise(foodPaise),
    accommodationCost: fromPaise(accommodationPaise),
    decorationCost: fromPaise(decorationPaise),
    photographyCost: fromPaise(photographyPaise),
    entertainmentCost: fromPaise(entertainmentPaise),
    specialEffectsCost: fromPaise(specialEffectsPaise),
    transportationCost: fromPaise(transportationPaise),
    vendorAddonCost: fromPaise(vendorAddonPaise),
    managementFee: fromPaise(managementPaise),
    logisticsAndTravel: fromPaise(logisticsPaise),
    seasonalAdjustment: fromPaise(seasonalAdjustmentPaise),
    weekendAdjustment: fromPaise(weekendAdjustmentPaise),
    serviceCharges: fromPaise(serviceChargesPaise),
    contingency: fromPaise(contingencyPaise),
    platformCommission: fromPaise(platformCommissionPaise),
    discounts: fromPaise(discountPaise),
    taxes: fromPaise(taxesPaise),
    totalEstimatedCost: fromPaise(totalEstimatedPaise),
    perPersonCost: fromPaise(perPersonPaise),
    advancePayment: fromPaise(advancePaise),
    remainingPayment: fromPaise(remainingPaise),
    advancePercentage: advancePct,
    gstPercentage: config.gstPercentage ?? 18,
    hasCustomQuoteItems,
    priceStatusLabel: hasCustomQuoteItems
      ? 'Partial Indicative Estimate — Contains "Request Quote" Items Pending Vendor Confirmation'
      : 'Indicative Live Calculation — Final Confirmation Requires Availability & Admin Approval',
    lineItems,
  };
}

module.exports = {
  calculateWeddingBudget,
  DECOR_TIER_BASE_RATES,
  PHOTOGRAPHY_RATES_PER_DAY,
  DEFAULT_CATERING_PER_GUEST,
};
