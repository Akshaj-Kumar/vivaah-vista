export interface TripPlannerInput {
  startingCity: string;
  destination: string;
  startDate: string;
  durationDays: number;
  travellersCount: number;
  budget: number;
  preferredTransport: string;
  hotelCategory: string;
  foodPreferences: string;
  activities: string[];
  sightseeingPreferences: string[];
  travelStyle: string;
  tierPreference: 'Budget' | 'Balanced' | 'Luxury';
}

const DESTINATION_ACTIVITIES: Record<string, { sightseeing: string[]; adventure: string[]; food: string[] }> = {
  Manali: {
    sightseeing: ['Hadimba Devi Temple & Cedar Forest', 'Solang Valley & Atal Tunnel', 'Old Manali & Vashisht Hot Springs', 'Naggar Castle & Roerich Art Gallery'],
    adventure: ['Paragliding in Solang Valley', 'River Rafting in Beas (Kullu)', 'Snow Trekking & ATV Ride'],
    food: ['Himachali Dham & Siddu', 'Riverside Cafe Trout Grill', 'Old Manali Wood-Fired Bakery'],
  },
  Goa: {
    sightseeing: ['Fort Aguada & Chapora Fort', 'Basilica of Bom Jesus (Old Goa)', 'Fontainhas Latin Quarter Walk', 'Dudhsagar Falls Excursion'],
    adventure: ['Scuba Diving at Grande Island', 'Parasailing & Jet Ski at Baga', 'Mandovi Sunset Cruise'],
    food: ['Goan Fish Curry & Poi', 'Beach Shack Seafood Platter', 'Feni & Bebinca Tasting'],
  },
  Dubai: {
    sightseeing: ['Burj Khalifa At The Top', 'Museum of the Future & Dubai Frame', 'Palm Jumeirah & Atlantis Boardwalk', 'Old Dubai Creek & Gold Souk'],
    adventure: ['Red Dunes Desert Safari & BBQ', 'Dubai Marina Dhow Cruise', 'Ski Dubai / Sky Views Edge Walk'],
    food: ['Emirati Al Machboos & Luqaimat', 'Marina Waterfront Dining', 'Spice Souk Street Shawarma'],
  },
  Bali: {
    sightseeing: ['Uluwatu Cliff Temple & Kecak Dance', 'Tegalalang Rice Terraces (Ubud)', 'Tanah Lot Sunset Shrine', 'Nusa Penida Kelingking Cliff'],
    adventure: ['Mount Batur Sunrise Trek', 'Ayung River White-Water Rafting', 'Snorkeling at Blue Lagoon'],
    food: ['Balinese Bebek Betutu', 'Jimbaran Beachfront Seafood', 'Ubud Organic Smoothie Bowls'],
  },
};

export const generateIntelligentItinerary = (input: TripPlannerInput) => {
  const days = Math.max(1, Math.min(15, Number(input.durationDays) || 4));
  const travellers = Math.max(1, Number(input.travellersCount) || 2);
  const totalBudget = Math.max(5000, Number(input.budget) || 50000);

  const destCatalog = DESTINATION_ACTIVITIES[input.destination] || {
    sightseeing: [
      `${input.destination} Heritage & Old Town Tour`,
      `${input.destination} Iconic Landmarks & Viewpoints`,
      `Regional Cultural Museum & Botanical Walk`,
      `Scenic Day Excursion around ${input.destination}`,
    ],
    adventure: input.activities.length ? input.activities : ['Guided Nature Trail', 'Local Experience & Water/Outdoor Activity', 'Evening Cultural Show'],
    food: [`Signature ${input.destination} Local Cuisine`, 'Top-Rated Evening Bistro', 'Artisanal Street Food & Dessert Walk'],
  };

  // Expense ratios
  const tierMultiplier = input.tierPreference === 'Luxury' ? 1.15 : input.tierPreference === 'Budget' ? 0.85 : 1.0;
  const accommodation = Math.round(totalBudget * 0.36 * tierMultiplier);
  const transportation = Math.round(totalBudget * 0.22);
  const food = Math.round(totalBudget * 0.16);
  const activities = Math.round(totalBudget * 0.14);
  const sightseeing = Math.round(totalBudget * 0.07);
  const additionalServices = Math.max(500, totalBudget - (accommodation + transportation + food + activities + sightseeing));
  const totalEstimated = accommodation + transportation + food + activities + sightseeing + additionalServices;

  const perDayEstimate = Math.round(totalEstimated / days);

  const planDays = Array.from({ length: days }, (_, idx) => {
    const dayNum = idx + 1;
    if (dayNum === 1) {
      return {
        day: 1,
        heading: `Arrival in ${input.destination} & Hotel Check-in`,
        summary: `Arrive from ${input.startingCity} via ${input.preferredTransport}, seamless transfer and ${input.hotelCategory} check-in.`,
        morning: `Departure from ${input.startingCity} and arrival into ${input.destination}. Private pickup transfer.`,
        afternoon: `Check-in to your ${input.hotelCategory} stay, freshen up, and enjoy ${input.foodPreferences} welcome lunch.`,
        evening: `Gentle promenade walk & ${destCatalog.food[0]}.`,
        estimatedCost: perDayEstimate,
      };
    }
    if (dayNum === days) {
      return {
        day: dayNum,
        heading: `Leisure Morning, Souvenirs & Return to ${input.startingCity}`,
        summary: `Relaxed breakfast, local market shopping, and scheduled departure transfer.`,
        morning: `Breakfast at hotel & local artisanal market visit for souvenirs.`,
        afternoon: `Check-out and transfer to station/airport for return journey to ${input.startingCity}.`,
        evening: `Arrival back in ${input.startingCity} with curated TRAVEXA trip memories.`,
        estimatedCost: Math.round(perDayEstimate * 0.75),
      };
    }
    if (dayNum === 2) {
      return {
        day: 2,
        heading: `Local Sightseeing & Iconic Landmarks`,
        summary: `Full-day guided exploration matching your ${input.travelStyle} travel style.`,
        morning: destCatalog.sightseeing[0] || `Guided city highlights in ${input.destination}`,
        afternoon: `${destCatalog.sightseeing[1] || 'Scenic viewpoint & museum visit'} + lunch (${input.foodPreferences}).`,
        evening: `Sunset viewpoint and dinner at ${destCatalog.food[1] || 'curated local restaurant'}.`,
        estimatedCost: perDayEstimate,
      };
    }
    if (dayNum === 3) {
      return {
        day: 3,
        heading: `Adventure Activities & Immersive Experiences`,
        summary: `Action-packed day featuring your selected experiences for ${travellers} travellers.`,
        morning: input.activities[0] || destCatalog.adventure[0],
        afternoon: input.activities[1] || destCatalog.adventure[1] || 'Local cultural workshop & scenic picnic',
        evening: `Relaxed spa/cafe evening & ${destCatalog.food[2] || 'regional dinner'}.`,
        estimatedCost: Math.round(perDayEstimate * 1.15),
      };
    }
    const sight = destCatalog.sightseeing[(dayNum - 1) % destCatalog.sightseeing.length];
    return {
      day: dayNum,
      heading: `Nearby Destination Exploration & Hidden Gems`,
      summary: `Day excursion around ${input.destination} tailored to ${input.sightseeingPreferences.join(', ') || 'scenic & cultural discovery'}.`,
      morning: `Scenic drive to ${sight}.`,
      afternoon: `Guided local exploration and photography stops.`,
      evening: `Farewell cultural dinner and stargazing / night market stroll.`,
      estimatedCost: perDayEstimate,
    };
  });

  return {
    title: `${days}-Day ${input.destination} ${input.tierPreference} Escape for ${travellers}`,
    days: planDays,
    expenseBreakdown: {
      accommodation,
      transportation,
      food,
      activities,
      sightseeing,
      additionalServices,
      totalEstimated,
    },
  };
};
