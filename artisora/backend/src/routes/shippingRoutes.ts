import { Router, Request, Response, NextFunction } from "express";
import { ShippingMethod, Shipment, Order } from "../models";
import { calculateShippingAndTaxes } from "../services/shippingService";
import { AppError } from "../middleware/errorHandler";

const router = Router();

router.get("/methods", async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const methods = await ShippingMethod.find({ isActive: true }).lean();
    res.json({ success: true, data: methods });
  } catch (err) {
    next(err);
  }
});

router.post("/calculate", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await calculateShippingAndTaxes({
      destinationCountryCode: String(req.body.countryCode || "US"),
      subtotalUSD: Number(req.body.subtotalUSD || 0),
      totalWeightKg: Number(req.body.totalWeightKg || 1),
      carrierCode: req.body.carrierCode ? String(req.body.carrierCode) : undefined,
    });
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
});

router.get("/track", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const query = String(req.query.q || req.query.tracking || req.query.order || "").trim();
    if (!query) throw new AppError("Tracking number or order number is required.", 400);

    const shipment = await Shipment.findOne({
      $or: [{ trackingNumber: query.toUpperCase() }, { orderNumber: query.toUpperCase() }],
    }).lean();

    if (!shipment) throw new AppError("No shipment found for that order or tracking number.", 404);

    const order = await Order.findById(shipment.orderId)
      .select("orderNumber orderStatus shippingAddress deliveryMethod createdAt displayCurrency displayTotal")
      .lean();

    res.json({ success: true, data: { shipment, order } });
  } catch (err) {
    next(err);
  }
});

export default router;
