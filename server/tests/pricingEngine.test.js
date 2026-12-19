const { describe, it } = require('node:test');
const assert = require('node:assert');
const { calculateWeddingBudget } = require('../services/pricingEngine');

describe('VIVAAH VISTA Pricing Engine', () => {
  it('computes decimal-safe totals, per-person, advance, and remaining amounts', () => {
    const result = calculateWeddingBudget(
      {
        guestCount: 200,
        numberOfDays: 2,
        weddingStartDate: '2026-12-18', // Peak season (Dec) + Friday (weekend)
        venue: {
          name: 'Test Palace',
          propertyType: 'Royal Palaces',
          pricePerDay: 500000,
          roomRatePerNight: 15000,
          pricingAvailable: true,
          verificationStatus: 'verified_partner',
        },
        accommodation: { roomsCount: 30, nightsCount: 2 },
        transportation: { tripsCount: 5, costPerTrip: 20000 },
        events: [
          { eventName: 'Sangeet', decorationTier: 'Premium', cateringPricePerGuest: 2000, mealsCount: 1 },
          { eventName: 'Wedding Ceremony', decorationTier: 'Luxury', cateringPricePerGuest: 2500, mealsCount: 1 },
        ],
      },
      { gstPercentage: 18, advancePaymentPercentage: 25 }
    );

    assert.strictEqual(result.venueCost, 1000000);
    assert.strictEqual(result.accommodationCost, 900000);
    assert.strictEqual(result.foodCost, 200 * 2000 + 200 * 2500);
    assert.strictEqual(result.transportationCost, 100000);
    assert.ok(result.seasonalAdjustment > 0, 'Peak season multiplier should apply in Dec');
    assert.ok(result.weekendAdjustment > 0, 'Weekend multiplier should apply on Friday');
    assert.strictEqual(result.advancePayment + result.remainingPayment, result.totalEstimatedCost);
  });

  it('flags missing vendor/venue prices as Request Quote without fabricating prices', () => {
    const result = calculateWeddingBudget({
      guestCount: 150,
      numberOfDays: 1,
      venue: {
        name: 'Unpriced Heritage Estate',
        propertyType: 'Private Estates',
        pricingAvailable: false,
        pricePerDay: null,
        verificationStatus: 'independently_listed',
      },
      selectedEntertainment: [
        { name: 'Celebrity Playback Singer', pricingAvailable: false, basePrice: null },
      ],
    });

    assert.strictEqual(result.venueCost, 0);
    assert.strictEqual(result.entertainmentCost, 0);
    assert.strictEqual(result.hasCustomQuoteItems, true);
    assert.ok(result.lineItems.some((li) => li.isRequestQuote === true));
  });
});
