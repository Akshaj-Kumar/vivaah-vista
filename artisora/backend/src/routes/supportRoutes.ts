import { Router, Request, Response, NextFunction } from "express";
import crypto from "crypto";
import { SupportTicket, NewsletterSubscriber, CMSPage, HomepageBanner } from "../models";
import { optionalAuthenticate, authenticate, AuthRequest } from "../middleware/auth";
import { AppError } from "../middleware/errorHandler";
import { sendEmail } from "../services/emailService";

const router = Router();

router.get("/cms/:slug", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const page = await CMSPage.findOne({ slug: req.params.slug, isPublished: true }).lean();
    if (!page) throw new AppError("Page not found.", 404);
    res.json({ success: true, data: page });
  } catch (err) {
    next(err);
  }
});

router.get("/banners", async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const banners = await HomepageBanner.find({ isActive: true }).sort({ displayOrder: 1 }).lean();
    res.json({ success: true, data: banners });
  } catch (err) {
    next(err);
  }
});

router.post("/newsletter", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const email = String(req.body?.email || "").toLowerCase().trim();
    if (!email || !email.includes("@")) throw new AppError("Valid email address is required.", 400);

    const sub = await NewsletterSubscriber.findOneAndUpdate(
      { email },
      {
        email,
        preferredLanguage: String(req.body?.language || "en"),
        countryCode: String(req.body?.country || "US"),
        consentGiven: true,
        isActive: true,
      },
      { upsert: true, new: true }
    );

    await sendEmail({
      to: email,
      subject: "Welcome to the ARTISORA Collector Journal",
      html: "<p>Thank you for subscribing to curated artisan stories, limited editions, and seasonal craft releases.</p>",
    });

    res.status(201).json({ success: true, message: "Subscribed to ARTISORA Collector Journal.", data: sub });
  } catch (err) {
    next(err);
  }
});

router.post("/tickets", optionalAuthenticate, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { name, email, subject, message, category = "general" } = req.body;
    if (!name || !email || !subject || !message) {
      throw new AppError("Name, email, subject, and message are required.", 400);
    }

    const ticketNumber = `SUP-${crypto.randomInt(100000, 999999)}`;
    const ticket = await SupportTicket.create({
      ticketNumber,
      userId: req.user?._id,
      name,
      email: String(email).toLowerCase(),
      subject,
      category,
      status: "open",
      messages: [
        {
          senderRole: req.user?.role === "seller" ? "seller" : "customer",
          senderName: name,
          body: message,
        },
      ],
    });

    res.status(201).json({ success: true, data: ticket });
  } catch (err) {
    next(err);
  }
});

router.get("/tickets/my", authenticate, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const tickets = await SupportTicket.find({ userId: req.user!._id }).sort({ createdAt: -1 }).lean();
    res.json({ success: true, data: tickets });
  } catch (err) {
    next(err);
  }
});

export default router;
