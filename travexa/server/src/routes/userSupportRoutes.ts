import { Router, Response } from 'express';
import crypto from 'crypto';
import multer from 'multer';
import path from 'path';
import os from 'os';
import {
  Wishlist,
  Notification,
  SupportTicket,
  Booking,
  DestinationGuide,
  Hotel,
  HolidayPackage,
  Review,
} from '../models';
import { AuthRequest, protect, optionalAuth } from '../middleware/auth';

const router = Router();

const storage = multer.diskStorage({
  destination: (_req, _file, cb) =>
    cb(null, process.env.VERCEL ? os.tmpdir() : path.join(__dirname, '../../uploads')),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `tvx-${Date.now()}-${crypto.randomBytes(4).toString('hex')}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = ['.jpg', '.jpeg', '.png', '.webp', '.pdf'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowed.includes(ext)) cb(null, true);
    else cb(new Error('Only JPG, PNG, WEBP, or PDF files up to 5MB are allowed.'));
  },
});

router.post('/uploads', protect, upload.single('file'), (req: AuthRequest, res: Response): void => {
  if (!req.file) {
    res.status(400).json({ success: false, message: 'No file uploaded.' });
    return;
  }
  res.status(201).json({
    success: true,
    data: {
      url: `/uploads/${req.file.filename}`,
      filename: req.file.filename,
      size: req.file.size,
    },
  });
});

// WISHLIST
router.get('/wishlist', protect, async (req: AuthRequest, res: Response): Promise<void> => {
  const items = await Wishlist.find({ userId: req.user!._id }).sort({ createdAt: -1 });
  res.json({ success: true, data: items });
});

router.post('/wishlist', protect, async (req: AuthRequest, res: Response): Promise<void> => {
  const existing = await Wishlist.findOne({
    userId: req.user!._id,
    itemType: req.body.itemType,
    title: req.body.title,
  });
  if (existing) {
    res.json({ success: true, data: existing, message: 'Already saved in wishlist.' });
    return;
  }
  const item = await Wishlist.create({ ...req.body, userId: req.user!._id });
  res.status(201).json({ success: true, data: item });
});

router.delete('/wishlist/:id', protect, async (req: AuthRequest, res: Response): Promise<void> => {
  await Wishlist.findOneAndDelete({ _id: req.params.id, userId: req.user!._id });
  res.json({ success: true, message: 'Removed from wishlist.' });
});

// NOTIFICATIONS
router.get('/notifications', protect, async (req: AuthRequest, res: Response): Promise<void> => {
  const notifications = await Notification.find({ userId: req.user!._id }).sort({ createdAt: -1 }).limit(30);
  const unreadCount = notifications.filter((n) => !n.isRead).length;
  res.json({ success: true, data: notifications, meta: { unreadCount } });
});

router.patch('/notifications/:id/read', protect, async (req: AuthRequest, res: Response): Promise<void> => {
  const item = await Notification.findOneAndUpdate(
    { _id: req.params.id, userId: req.user!._id },
    { isRead: true },
    { new: true }
  );
  res.json({ success: true, data: item });
});

router.patch('/notifications/read-all', protect, async (req: AuthRequest, res: Response): Promise<void> => {
  await Notification.updateMany({ userId: req.user!._id, isRead: false }, { isRead: true });
  res.json({ success: true, message: 'All notifications marked as read.' });
});

// REVIEWS
router.post('/reviews', protect, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const review = await Review.create({
      ...req.body,
      userId: req.user!._id,
      userName: req.user!.name,
      isVerifiedBooking: true,
    });
    res.status(201).json({ success: true, data: review });
  } catch (err) {
    res.status(400).json({ success: false, message: (err as Error).message });
  }
});

// SUPPORT TICKETS
router.get('/support/tickets', protect, async (req: AuthRequest, res: Response): Promise<void> => {
  const tickets = await SupportTicket.find({ userId: req.user!._id }).sort({ createdAt: -1 });
  res.json({ success: true, data: tickets });
});

router.post('/support/tickets', optionalAuth, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { name, email, category, bookingReference, subject, description, priority } = req.body as Record<
      string,
      string
    >;
    if (!subject || !description) {
      res.status(400).json({ success: false, message: 'Subject and description are required.' });
      return;
    }
    const ticket = await SupportTicket.create({
      ticketNumber: `SUP-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
      userId: req.user?._id,
      name: name || req.user?.name || 'Traveller',
      email: email || req.user?.email || 'guest@travexa.travel',
      category: category || 'General',
      bookingReference,
      subject,
      description,
      priority: priority || 'medium',
    });
    res.status(201).json({ success: true, data: ticket });
  } catch (err) {
    res.status(400).json({ success: false, message: (err as Error).message });
  }
});

router.post('/support/tickets/:id/reply', protect, async (req: AuthRequest, res: Response): Promise<void> => {
  const { message } = req.body as { message?: string };
  if (!message) {
    res.status(400).json({ success: false, message: 'Reply message is required.' });
    return;
  }
  const ticket = await SupportTicket.findByIdAndUpdate(
    req.params.id,
    {
      $push: {
        replies: {
          senderName: req.user!.name,
          senderRole: req.user!.role === 'customer' ? 'customer' : 'support',
          message,
          createdAt: new Date(),
        },
      },
    },
    { new: true }
  );
  res.json({ success: true, data: ticket });
});

// AI TRAVEL ASSISTANT (Never invents confirmations, availability, or refund status)
router.post('/support/ai-chat', optionalAuth, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { message = '' } = req.body as { message?: string };
    const lower = message.toLowerCase();

    // Check if user asks about a specific TVX booking reference
    const refMatch = message.match(/TVX-\d{8}-[A-Z0-9]{6}/i);
    if (refMatch) {
      if (!req.user) {
        res.json({
          success: true,
          data: {
            reply: `I spotted booking reference ${refMatch[0].toUpperCase()}. For your security, please log in to your TRAVEXA account so I can retrieve its verified status from our database.`,
            disclaimer: 'Verified DB lookup only; I never fabricate booking statuses.',
          },
        });
        return;
      }
      const booking = await Booking.findOne({
        bookingReference: refMatch[0].toUpperCase(),
        userId: req.user._id,
      });
      if (!booking) {
        res.json({
          success: true,
          data: {
            reply: `I could not find booking ${refMatch[0].toUpperCase()} under your logged-in account. Please verify the reference in My Bookings or raise a support ticket.`,
          },
        });
        return;
      }
      res.json({
        success: true,
        data: {
          reply: `Booking ${booking.bookingReference} currently has status **${booking.status}** (Payment: ${booking.paymentStatus.toUpperCase()}, Total: ${booking.currency} ${booking.totalAmount.toLocaleString('en-IN')}). You can download your e-ticket or GST invoice directly from Booking Details.`,
        },
      });
      return;
    }

    // Check destination knowledge
    const guides = await DestinationGuide.find({});
    const matchedGuide = guides.find((g) => lower.includes(g.name.toLowerCase()));
    if (matchedGuide) {
      res.json({
        success: true,
        data: {
          reply: `**${matchedGuide.name}, ${matchedGuide.country}** — ${matchedGuide.tagline}\n• Best time to visit: ${matchedGuide.bestTimeToVisit}\n• Est. daily budget: INR ${matchedGuide.estimatedDailyBudgetINR.toLocaleString('en-IN')}/day\n• Must-try food: ${matchedGuide.foodRecommendations.slice(0, 2).join(', ')}\n• Top places: ${matchedGuide.placesToVisit.map((p) => p.name).slice(0, 3).join(', ')}.\n\nWant me to help you open our Customized Trip Planner or browse Holiday Packages for ${matchedGuide.name}?`,
        },
      });
      return;
    }

    if (lower.includes('hotel')) {
      const topHotels = await Hotel.find({ isActive: true }).sort({ rating: -1 }).limit(3);
      const list = topHotels.map((h) => `${h.name} (${h.city}, from INR ${h.startingPricePerNight.toLocaleString('en-IN')}/night)`).join(' • ');
      res.json({
        success: true,
        data: {
          reply: `You can search & filter 3-star to 5-star hotels, villas, resorts, and homestays on our Hotels page. Sample catalog highlights: ${list}. Live room availability is confirmed only at checkout via our hotel provider integration.`,
        },
      });
      return;
    }

    if (lower.includes('refund') || lower.includes('cancel')) {
      res.json({
        success: true,
        data: {
          reply: `To cancel a booking or check your actual refund status, open **My Bookings → Cancellation & Refunds**. I cannot verify or approve refunds in chat without checking your account record, and eligible refunds are reviewed by our Finance team within 3–5 business days.`,
        },
      });
      return;
    }

    if (lower.includes('plan') || lower.includes('itinerary') || lower.includes('package')) {
      const pkgs = await HolidayPackage.find({ isActive: true }).limit(3);
      res.json({
        success: true,
        data: {
          reply: `Try the **TRAVEXA Customized Trip Planner** to generate a day-by-day itinerary and full cost breakdown (stay, cab, food, activities & sightseeing) in seconds! Popular packages currently featured: ${pkgs.map((p) => p.name).join(', ')}.`,
        },
      });
      return;
    }

    res.json({
      success: true,
      data: {
        reply: `Hi! I'm **TRAVEXA AI Concierge**. Ask me about destinations (Goa, Manali, Kashmir, Dubai, Bali, Switzerland...), hotels, our Customized Trip Planner, visa guidance, or share a booking ID (e.g., \`TVX-...\`) while logged in to check its recorded status. Note: I never invent live seat availability or unverified confirmations.`,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: (err as Error).message });
  }
});

export default router;
