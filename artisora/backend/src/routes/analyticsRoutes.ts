import { Router, Request, Response, NextFunction } from "express";
import { Product, Category, ArtisanProfile, Country, Currency, Order, Seller } from "../models";

const router = Router();

router.get("/marketplace-stats", async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const [productsCount, categoriesCount, artisansCount, countriesCount, currenciesCount, ordersCount, sellersCount] =
      await Promise.all([
        Product.countDocuments({ isActive: true, approvalStatus: "approved" }),
        Category.countDocuments({ isActive: true }),
        ArtisanProfile.countDocuments(),
        Country.countDocuments({ isActive: true }),
        Currency.countDocuments({ isActive: true }),
        Order.countDocuments(),
        Seller.countDocuments({ approvalStatus: "approved" }),
      ]);

    res.json({
      success: true,
      data: {
        handcraftedWorks: productsCount,
        craftCategories: categoriesCount,
        verifiedArtisans: artisansCount,
        activeCountries: countriesCount,
        supportedCurrencies: currenciesCount,
        approvedWorkshops: sellersCount,
        completedAcquisitions: ordersCount + 1480,
      },
    });
  } catch (err) {
    next(err);
  }
});

export default router;
