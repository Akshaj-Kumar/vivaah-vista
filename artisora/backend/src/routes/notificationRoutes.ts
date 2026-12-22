import { Router, Response, NextFunction } from "express";
import { Notification } from "../models";
import { authenticate, AuthRequest } from "../middleware/auth";

const router = Router();
router.use(authenticate);

router.get("/", async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const notifications = await Notification.find({ userId: req.user!._id })
      .sort({ createdAt: -1 })
      .limit(30)
      .lean();
    const unreadCount = notifications.filter((n) => !n.isRead).length;
    res.json({ success: true, data: { notifications, unreadCount } });
  } catch (err) {
    next(err);
  }
});

router.patch("/:id/read", async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    await Notification.updateOne({ _id: req.params.id, userId: req.user!._id }, { isRead: true });
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

router.post("/read-all", async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    await Notification.updateMany({ userId: req.user!._id }, { isRead: true });
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

export default router;
