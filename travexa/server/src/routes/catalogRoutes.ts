import { Router, Request, Response } from 'express';
import {
  Flight,
  FlightSearch,
  Hotel,
  HotelRoom,
  Train,
  Bus,
  Cab,
  HolidayPackage,
  Itinerary,
  Activity,
  Cruise,
  InsurancePlan,
  VisaService,
  Coupon,
  Review,
  DestinationGuide,
  SiteContent,
  BookingItem,
} from '../models';
import { optionalAuth, AuthRequest } from '../middleware/auth';
import { getIntegrationStatuses } from '../adapters/travelProviders';
import { generateIntelligentItinerary } from '../services/tripPlannerEngine';

const router = Router();

router.get('/integrations', (_req: Request, res: Response) => {
  res.json({ success: true, data: getIntegrationStatuses() });
});

router.get('/home', async (_req: Request, res: Response): Promise<void> => {
  try {
    const [
      domesticDestinations,
      internationalDestinations,
      packages,
      flights,
      hotels,
      cabs,
      activities,
      coupons,
      banners,
      blogs,
      reviews,
    ] = await Promise.all([
      DestinationGuide.find({ regionType: 'Domestic' }).limit(8),
      DestinationGuide.find({ regionType: 'International' }).limit(8),
      HolidayPackage.find({ isActive: true }).sort({ isFeatured: -1, rating: -1 }).limit(8),
      Flight.find({ isActive: true }).limit(6),
      Hotel.find({ isActive: true }).sort({ isFeatured: -1, rating: -1 }).limit(8),
      Cab.find({ isActive: true }).limit(6),
      Activity.find({ isActive: true }).sort({ rating: -1 }).limit(8),
      Coupon.find({ isActive: true, validUntil: { $gt: new Date() } }).limit(6),
      SiteContent.find({ section: 'banner', isActive: true }),
      SiteContent.find({ section: 'blog', isActive: true }),
      Review.find({ status: 'published' }).sort({ createdAt: -1 }).limit(6),
    ]);

    res.json({
      success: true,
      data: {
        domesticDestinations,
        internationalDestinations,
        packages,
        flights,
        hotels,
        cabs,
        activities,
        coupons,
        banners,
        blogs,
        reviews,
        integrationStatuses: getIntegrationStatuses(),
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

router.get('/autocomplete', async (req: Request, res: Response): Promise<void> => {
  try {
    const q = String(req.query.q || '').trim();
    const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    const [destinations, hotels, flights] = await Promise.all([
      DestinationGuide.find(q ? { $or: [{ name: regex }, { country: regex }] } : {}).limit(6).select('name slug country regionType'),
      Hotel.find(q ? { $or: [{ city: regex }, { name: regex }] } : {}).limit(5).select('name city country slug'),
      Flight.find(q ? { $or: [{ fromCity: regex }, { toCity: regex }, { fromCode: regex }, { toCode: regex }] } : {})
        .limit(6)
        .select('fromCode fromCity fromAirport toCode toCity toAirport'),
    ]);

    const airportsMap = new Map<string, { code: string; city: string; airport: string }>();
    flights.forEach((f) => {
      airportsMap.set(f.fromCode, { code: f.fromCode, city: f.fromCity, airport: f.fromAirport });
      airportsMap.set(f.toCode, { code: f.toCode, city: f.toCity, airport: f.toAirport });
    });

    res.json({
      success: true,
      data: {
        destinations,
        hotels,
        airports: Array.from(airportsMap.values()),
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

// FLIGHTS
router.get('/flights', optionalAuth, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const {
      from,
      to,
      cabin = 'economy',
      stops,
      airline,
      refundable,
      maxPrice,
      timeSlot,
      sortBy = 'cheapest',
      page = '1',
      limit = '20',
    } = req.query as Record<string, string>;

    const filter: Record<string, unknown> = { isActive: true };
    if (from) {
      const r = new RegExp(from.trim(), 'i');
      filter.$or = [{ fromCode: r }, { fromCity: r }, { fromAirport: r }];
    }
    if (to) {
      const r = new RegExp(to.trim(), 'i');
      filter.$and = [{ $or: [{ toCode: r }, { toCity: r }, { toAirport: r }] }];
    }
    if (stops !== undefined && stops !== '') {
      if (stops === '0') filter.stops = 0;
      else if (stops === '1+') filter.stops = { $gte: 1 };
    }
    if (airline) {
      filter.airline = new RegExp(airline, 'i');
    }

    let flights = await Flight.find(filter);

    if (refundable === 'true') {
      flights = flights.filter((f) => f.classes.some((c) => c.cabin === cabin && c.refundable));
    }
    if (maxPrice) {
      const max = Number(maxPrice);
      flights = flights.filter((f) => {
        const cls = f.classes.find((c) => c.cabin === cabin) || f.classes[0];
        return cls && cls.baseFare + cls.taxes <= max;
      });
    }
    if (timeSlot) {
      flights = flights.filter((f) => {
        const hr = parseInt(f.departureTime.split(':')[0] || '12', 10);
        if (timeSlot === 'morning') return hr >= 5 && hr < 12;
        if (timeSlot === 'afternoon') return hr >= 12 && hr < 17;
        if (timeSlot === 'evening') return hr >= 17 && hr < 21;
        if (timeSlot === 'night') return hr >= 21 || hr < 5;
        return true;
      });
    }

    flights.sort((a, b) => {
      const ca = a.classes.find((c) => c.cabin === cabin) || a.classes[0];
      const cb = b.classes.find((c) => c.cabin === cabin) || b.classes[0];
      if (sortBy === 'fastest') return a.durationMinutes - b.durationMinutes;
      if (sortBy === 'departure') return a.departureTime.localeCompare(b.departureTime);
      return (ca?.baseFare || 0) - (cb?.baseFare || 0);
    });

    if (from && to) {
      await FlightSearch.create({
        userId: req.user?._id,
        fromCode: from.toUpperCase(),
        toCode: to.toUpperCase(),
        departureDate: req.query.date ? String(req.query.date) : new Date().toISOString().slice(0, 10),
        cabinClass: cabin,
        resultsCount: flights.length,
      });
    }

    const p = Math.max(1, Number(page));
    const lim = Math.min(50, Math.max(1, Number(limit)));
    const paged = flights.slice((p - 1) * lim, p * lim);

    res.json({
      success: true,
      data: paged,
      meta: { total: flights.length, page: p, limit: lim, dataMode: 'DEMO_SAMPLE' },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

router.get('/flights/:id', async (req: Request, res: Response): Promise<void> => {
  const flight = await Flight.findById(req.params.id);
  if (!flight) {
    res.status(404).json({ success: false, message: 'Flight not found.' });
    return;
  }
  res.json({ success: true, data: flight });
});

// HOTELS
router.get('/hotels', async (req: Request, res: Response): Promise<void> => {
  try {
    const { city, category, minRating, maxPrice, starRating, sortBy = 'recommended', amenity } = req.query as Record<
      string,
      string
    >;
    const filter: Record<string, unknown> = { isActive: true };
    if (city) {
      const r = new RegExp(city.trim(), 'i');
      filter.$or = [{ city: r }, { country: r }, { name: r }, { state: r }];
    }
    if (category && category !== 'All') filter.category = category;
    if (starRating) filter.starRating = { $gte: Number(starRating) };
    if (minRating) filter.rating = { $gte: Number(minRating) };
    if (maxPrice) filter.startingPricePerNight = { $lte: Number(maxPrice) };
    if (amenity) filter.amenities = { $in: [new RegExp(amenity, 'i')] };

    let sortObj: Record<string, 1 | -1> = { isFeatured: -1, rating: -1 };
    if (sortBy === 'price_asc') sortObj = { startingPricePerNight: 1 };
    if (sortBy === 'price_desc') sortObj = { startingPricePerNight: -1 };
    if (sortBy === 'rating') sortObj = { rating: -1 };

    const hotels = await Hotel.find(filter).sort(sortObj);
    res.json({ success: true, data: hotels, meta: { total: hotels.length, dataMode: 'DEMO_SAMPLE' } });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

router.get('/hotels/:id', async (req: Request, res: Response): Promise<void> => {
  const param = String(req.params.id);
  const hotel = /^[a-f\d]{24}$/i.test(param)
    ? await Hotel.findById(param)
    : await Hotel.findOne({ slug: param });
  if (!hotel) {
    res.status(404).json({ success: false, message: 'Hotel not found.' });
    return;
  }
  const rooms = await HotelRoom.find({ hotelId: hotel._id });
  const reviews = await Review.find({ serviceRefId: hotel._id, status: 'published' }).limit(10);
  res.json({ success: true, data: { hotel, rooms, reviews } });
});

router.get('/hotels/:id/rooms', async (req: Request, res: Response): Promise<void> => {
  const rooms = await HotelRoom.find({ hotelId: req.params.id });
  res.json({ success: true, data: rooms });
});

// TRAINS
const TRAIN_CITY_ALIASES: Record<string, string> = {
  DEL: 'Delhi',
  NDLS: 'Delhi',
  NZM: 'Delhi',
  BOM: 'Mumbai',
  MMCT: 'Mumbai',
  CSMT: 'Mumbai',
  BLR: 'Bengaluru',
  SBC: 'Bengaluru',
  GOI: 'Goa',
  MAO: 'Goa',
  MAA: 'Chennai',
  MAS: 'Chennai',
  CCU: 'Kolkata',
  HWH: 'Kolkata',
  HYD: 'Hyderabad',
  SC: 'Hyderabad',
  AMD: 'Ahmedabad',
  ADI: 'Ahmedabad',
  JAI: 'Jaipur',
  JP: 'Jaipur',
  PNQ: 'Pune',
  PUNE: 'Pune',
};

const normalizeTrainQuery = (val: string): string => {
  const trimmed = val.trim();
  const parenMatch = trimmed.match(/\(([^)]+)\)/);
  const code = parenMatch ? parenMatch[1].toUpperCase() : trimmed.toUpperCase();
  return TRAIN_CITY_ALIASES[code] || trimmed;
};

router.get('/trains/stations', async (_req: Request, res: Response): Promise<void> => {
  const trains = await Train.find({ isActive: true }).select(
    'fromStationCode fromStationName fromCity toStationCode toStationName toCity routeStops'
  );
  const map = new Map<string, { code: string; name: string; city: string }>();
  trains.forEach((t) => {
    map.set(t.fromStationCode, { code: t.fromStationCode, name: t.fromStationName, city: t.fromCity });
    map.set(t.toStationCode, { code: t.toStationCode, name: t.toStationName, city: t.toCity });
  });
  res.json({ success: true, data: Array.from(map.values()).sort((a, b) => a.city.localeCompare(b.city)) });
});

router.get('/trains', async (req: Request, res: Response): Promise<void> => {
  try {
    const { from, to, q, trainClass, trainType, sortBy = 'departure', timeSlot } = req.query as Record<string, string>;
    const filter: Record<string, unknown> = { isActive: true };
    const andClauses: Record<string, unknown>[] = [];

    if (from) {
      const normalizedFrom = normalizeTrainQuery(from);
      const r = new RegExp(normalizedFrom.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      andClauses.push({
        $or: [{ fromCity: r }, { fromStationCode: r }, { fromStationName: r }, { 'routeStops.stationName': r }, { 'routeStops.stationCode': r }],
      });
    }
    if (to) {
      const normalizedTo = normalizeTrainQuery(to);
      const r = new RegExp(normalizedTo.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      andClauses.push({
        $or: [{ toCity: r }, { toStationCode: r }, { toStationName: r }, { 'routeStops.stationName': r }, { 'routeStops.stationCode': r }],
      });
    }
    if (q) {
      const r = new RegExp(q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      andClauses.push({ $or: [{ trainNumber: r }, { trainName: r }] });
    }
    if (trainType && trainType !== 'All') {
      filter.trainType = trainType;
    }
    if (andClauses.length > 0) {
      filter.$and = andClauses;
    }

    let trains = await Train.find(filter);
    if (trainClass && trainClass !== 'All') {
      trains = trains.filter((t) => t.classes.some((c) => c.code === trainClass));
    }
    if (timeSlot) {
      trains = trains.filter((t) => {
        const hr = parseInt(t.departureTime.split(':')[0] || '12', 10);
        if (timeSlot === 'morning') return hr >= 5 && hr < 12;
        if (timeSlot === 'afternoon') return hr >= 12 && hr < 17;
        if (timeSlot === 'evening') return hr >= 17 && hr < 21;
        if (timeSlot === 'night') return hr >= 21 || hr < 5;
        return true;
      });
    }

    trains.sort((a, b) => {
      if (sortBy === 'fastest') return (a.durationMinutes || 999) - (b.durationMinutes || 999);
      if (sortBy === 'cheapest') {
        const minA = Math.min(...a.classes.map((c) => c.fare));
        const minB = Math.min(...b.classes.map((c) => c.fare));
        return minA - minB;
      }
      return a.departureTime.localeCompare(b.departureTime);
    });

    res.json({
      success: true,
      data: trains,
      meta: {
        total: trains.length,
        dataMode: process.env.IRCTC_PARTNER_API_KEY ? 'LIVE_API' : 'DEMO_SAMPLE',
        notice: 'Live confirmed Indian Railways booking requires authorized IRCTC partner credentials.',
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

router.get('/trains/pnr/:pnr', async (req: Request, res: Response): Promise<void> => {
  const pnr = String(req.params.pnr).trim();
  const item = await BookingItem.findOne({ pnr, serviceType: 'train' }).populate('bookingId', 'bookingReference status travellers');
  if (item) {
    const parent = item.bookingId as unknown as { bookingReference?: string; status?: string; travellers?: Array<{ firstName: string; lastName: string; seatAssigned?: string }> };
    res.json({
      success: true,
      data: {
        pnr,
        found: true,
        status: `${item.status} (Demo Rail Record)`,
        bookingReference: parent?.bookingReference,
        trainTitle: item.title,
        subtitle: item.subtitle,
        travelDate: item.travelDate,
        supplierRef: item.supplierConfirmationRef,
        passengers: (parent?.travellers || []).map((t, i) => ({
          name: `${t.firstName} ${t.lastName}`,
          coachBerth: t.seatAssigned || `B${i + 1}-${21 + i * 3} (Demo)`,
          status: item.status === 'Confirmed' ? 'CNF (Demo)' : item.status,
        })),
        isDemo: true,
      },
    });
    return;
  }
  res.json({
    success: true,
    data: {
      pnr,
      found: false,
      status: 'Demo Preview — Not an official IRCTC PNR',
      trainTitle: 'No local TRAVEXA train booking matched this PNR',
      note: 'Book a train in Demo Mode to generate a trackable 10-digit demo PNR, or connect authorized IRCTC PNR API credentials for live railway status.',
      isDemo: true,
    },
  });
});

router.get('/trains/:id', async (req: Request, res: Response): Promise<void> => {
  const train = await Train.findById(req.params.id);
  if (!train) {
    res.status(404).json({ success: false, message: 'Train not found.' });
    return;
  }
  res.json({ success: true, data: train });
});

// BUSES
router.get('/buses', async (req: Request, res: Response): Promise<void> => {
  try {
    const { from, to, busType, operatorType, acOnly, electricOnly, sortBy = 'fare' } = req.query as Record<string, string>;
    const filter: Record<string, unknown> = { isActive: true };
    if (from) filter.fromCity = new RegExp(from.trim(), 'i');
    if (to) filter.toCity = new RegExp(to.trim(), 'i');
    if (busType && busType !== 'All') filter.busType = busType;
    if (operatorType && operatorType !== 'All') filter.operatorType = operatorType;
    if (acOnly === 'true') filter.isAC = true;
    if (electricOnly === 'true') filter.isElectric = true;

    const sortObj: Record<string, 1 | -1> = sortBy === 'rating' ? { rating: -1 } : { fare: 1 };
    const buses = await Bus.find(filter).sort(sortObj);
    res.json({ success: true, data: buses });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

router.get('/buses/:id', async (req: Request, res: Response): Promise<void> => {
  const bus = await Bus.findById(req.params.id);
  if (!bus) {
    res.status(404).json({ success: false, message: 'Bus not found.' });
    return;
  }
  res.json({ success: true, data: bus });
});

// CABS & AIRPORT TRANSFERS
router.get('/cabs', async (req: Request, res: Response): Promise<void> => {
  try {
    const { city, category, serviceType } = req.query as Record<string, string>;
    const filter: Record<string, unknown> = { isActive: true };
    if (city) filter.city = new RegExp(city.trim(), 'i');
    if (category && category !== 'All') filter.category = category;
    if (serviceType && serviceType !== 'All') filter.serviceType = serviceType;

    const cabs = await Cab.find(filter).sort({ baseFare: 1 });
    res.json({ success: true, data: cabs });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

// HOLIDAY PACKAGES
router.get('/packages', async (req: Request, res: Response): Promise<void> => {
  try {
    const { destination, category, scope, maxPrice, sortBy = 'featured' } = req.query as Record<string, string>;
    const filter: Record<string, unknown> = { isActive: true };
    if (destination) {
      const r = new RegExp(destination.trim(), 'i');
      filter.$or = [{ destination: r }, { country: r }, { name: r }];
    }
    if (category && category !== 'All') filter.categories = category;
    if (scope === 'domestic') filter.isDomestic = true;
    if (scope === 'international') filter.isDomestic = false;
    if (maxPrice) filter.startingPrice = { $lte: Number(maxPrice) };

    const sortObj: Record<string, 1 | -1> =
      sortBy === 'price_asc'
        ? { startingPrice: 1 }
        : sortBy === 'price_desc'
          ? { startingPrice: -1 }
          : { isFeatured: -1, rating: -1 };

    const packages = await HolidayPackage.find(filter).sort(sortObj);
    res.json({ success: true, data: packages });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

router.get('/packages/:idOrSlug', async (req: Request, res: Response): Promise<void> => {
  const param = String(req.params.idOrSlug);
  const pkg = /^[a-f\d]{24}$/i.test(param)
    ? await HolidayPackage.findById(param)
    : await HolidayPackage.findOne({ slug: param });
  if (!pkg) {
    res.status(404).json({ success: false, message: 'Holiday package not found.' });
    return;
  }
  res.json({ success: true, data: pkg });
});

// CUSTOMIZED TRIP PLANNER
router.post('/trip-planner/generate', optionalAuth, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const generated = generateIntelligentItinerary(req.body);
    const saved = await Itinerary.create({
      userId: req.user?._id,
      ...req.body,
      ...generated,
    });
    res.status(201).json({ success: true, data: saved });
  } catch (err) {
    res.status(400).json({ success: false, message: (err as Error).message });
  }
});

router.get('/trip-planner/itineraries', optionalAuth, async (req: AuthRequest, res: Response): Promise<void> => {
  if (!req.user) {
    res.json({ success: true, data: [] });
    return;
  }
  const items = await Itinerary.find({ userId: req.user._id }).sort({ createdAt: -1 });
  res.json({ success: true, data: items });
});

router.put('/trip-planner/:id', optionalAuth, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const updated = await Itinerary.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ success: true, data: updated });
  } catch (err) {
    res.status(400).json({ success: false, message: (err as Error).message });
  }
});

router.post('/trip-planner/:id/quote', optionalAuth, async (req: AuthRequest, res: Response): Promise<void> => {
  const updated = await Itinerary.findByIdAndUpdate(
    req.params.id,
    { quotationRequested: true, quotationStatus: 'requested' },
    { new: true }
  );
  res.json({ success: true, message: 'Custom quotation request submitted to TRAVEXA Holiday Experts.', data: updated });
});

// ACTIVITIES
router.get('/activities', async (req: Request, res: Response): Promise<void> => {
  try {
    const { city, category, maxPrice } = req.query as Record<string, string>;
    const filter: Record<string, unknown> = { isActive: true };
    if (city) filter.city = new RegExp(city.trim(), 'i');
    if (category && category !== 'All') filter.category = category;
    if (maxPrice) filter.pricePerPerson = { $lte: Number(maxPrice) };
    const activities = await Activity.find(filter).sort({ rating: -1 });
    res.json({ success: true, data: activities });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

router.get('/activities/:idOrSlug', async (req: Request, res: Response): Promise<void> => {
  const param = String(req.params.idOrSlug);
  const act = /^[a-f\d]{24}$/i.test(param) ? await Activity.findById(param) : await Activity.findOne({ slug: param });
  if (!act) {
    res.status(404).json({ success: false, message: 'Activity not found.' });
    return;
  }
  res.json({ success: true, data: act });
});

// CRUISES, INSURANCE, VISA, DESTINATIONS
router.get('/cruises', async (req: Request, res: Response): Promise<void> => {
  const { type, theme } = req.query as Record<string, string>;
  const filter: Record<string, unknown> = { isActive: true };
  if (type && type !== 'All') filter.type = type;
  if (theme && theme !== 'All') filter.theme = theme;
  const cruises = await Cruise.find(filter);
  res.json({ success: true, data: cruises });
});

router.get('/insurance', async (req: Request, res: Response): Promise<void> => {
  const { scope } = req.query as Record<string, string>;
  const filter: Record<string, unknown> = { isActive: true };
  if (scope && scope !== 'All') filter.scope = scope;
  const plans = await InsurancePlan.find(filter);
  res.json({ success: true, data: plans });
});

router.get('/visa', async (req: Request, res: Response): Promise<void> => {
  const { q, region } = req.query as Record<string, string>;
  const filter: Record<string, unknown> = { isActive: true };
  if (q) filter.country = new RegExp(q.trim(), 'i');
  if (region && region !== 'All') filter.region = region;
  const visas = await VisaService.find(filter).sort({ country: 1 });
  res.json({ success: true, data: visas });
});

router.get('/destinations', async (req: Request, res: Response): Promise<void> => {
  const { regionType, season, q } = req.query as Record<string, string>;
  const filter: Record<string, unknown> = {};
  if (regionType && regionType !== 'All') filter.regionType = regionType;
  if (season && season !== 'All') filter.bestSeason = new RegExp(season, 'i');
  if (q) {
    const r = new RegExp(q.trim(), 'i');
    filter.$or = [{ name: r }, { country: r }, { tagline: r }];
  }
  const guides = await DestinationGuide.find(filter);
  res.json({ success: true, data: guides });
});

router.get('/destinations/:slug', async (req: Request, res: Response): Promise<void> => {
  const guide = await DestinationGuide.findOne({ slug: req.params.slug });
  if (!guide) {
    res.status(404).json({ success: false, message: 'Destination guide not found.' });
    return;
  }
  res.json({ success: true, data: guide });
});

// COUPONS & REVIEWS & NEWSLETTER
router.get('/coupons', async (_req: Request, res: Response): Promise<void> => {
  const coupons = await Coupon.find({ isActive: true, validUntil: { $gt: new Date() } });
  res.json({ success: true, data: coupons });
});

router.post('/coupons/validate', async (req: Request, res: Response): Promise<void> => {
  const { code, amount, module } = req.body as { code?: string; amount?: number; module?: string };
  if (!code) {
    res.status(400).json({ success: false, message: 'Coupon code is required.' });
    return;
  }
  const coupon = await Coupon.findOne({
    code: code.toUpperCase().trim(),
    isActive: true,
    validUntil: { $gt: new Date() },
  });
  if (!coupon) {
    res.status(404).json({ success: false, message: 'Invalid or expired coupon code.' });
    return;
  }
  const amt = Number(amount || 0);
  if (amt < coupon.minOrderAmount) {
    res.status(400).json({
      success: false,
      message: `Minimum order value of INR ${coupon.minOrderAmount.toLocaleString('en-IN')} required for ${coupon.code}.`,
    });
    return;
  }
  if (coupon.applicableModules.length && module && !coupon.applicableModules.includes('all') && !coupon.applicableModules.includes(module)) {
    res.status(400).json({ success: false, message: `Coupon ${coupon.code} is not valid for ${module} bookings.` });
    return;
  }
  const discount =
    coupon.discountType === 'percentage'
      ? Math.min(coupon.maxDiscount, Math.round((amt * coupon.discountValue) / 100))
      : Math.min(coupon.discountValue, amt);

  res.json({ success: true, data: { coupon, discountAmount: discount } });
});

router.get('/reviews', async (req: Request, res: Response): Promise<void> => {
  const { serviceType, serviceRefId } = req.query as Record<string, string>;
  const filter: Record<string, unknown> = { status: 'published' };
  if (serviceType) filter.serviceType = serviceType;
  if (serviceRefId) filter.serviceRefId = serviceRefId;
  const reviews = await Review.find(filter).sort({ createdAt: -1 }).limit(20);
  res.json({ success: true, data: reviews });
});

router.post('/newsletter', async (req: Request, res: Response): Promise<void> => {
  const { email } = req.body as { email?: string };
  if (!email || !email.includes('@')) {
    res.status(400).json({ success: false, message: 'Valid email address required.' });
    return;
  }
  await SiteContent.findOneAndUpdate(
    { key: `newsletter_${email.toLowerCase()}` },
    { key: `newsletter_${email.toLowerCase()}`, section: 'newsletter', title: email.toLowerCase(), isActive: true },
    { upsert: true, new: true }
  );
  res.json({ success: true, message: 'Subscribed to TRAVEXA travel deals & insider alerts!' });
});

export default router;
