import { Coupon, Customer, IService } from '../models';

export interface PriceEstimateInput {
  service: IService;
  quantity?: number;
  labourCharges?: number;
  materialCharges?: number;
  additionalWorkCharges?: number;
  isEmergency?: boolean;
  couponCode?: string;
  userId?: string;
}

export interface PriceEstimateResult {
  pricingModel: string;
  requiresInspection: boolean;
  requiresCustomQuotation: boolean;
  basePrice: number;
  labourCharges: number;
  materialCharges: number;
  additionalWorkCharges: number;
  emergencyFee: number;
  applicableTaxes: number;
  platformCharges: number;
  discountAmount: number;
  finalAmount: number;
  couponApplied?: string;
  couponMessage?: string;
}

export async function calculateBookingEstimate(input: PriceEstimateInput): Promise<PriceEstimateResult> {
  const qty = Math.max(1, Number(input.quantity || 1));
  const isComplexQuote = input.service.requiresCustomQuotation || input.service.basePriceINR === null;

  const baseUnit = isComplexQuote ? Number(input.service.inspectionFeeINR || 0) : Number(input.service.basePriceINR || 0);
  const basePrice = Math.round(baseUnit * (isComplexQuote ? 1 : qty));
  const labourCharges = Math.max(0, Number(input.labourCharges || 0));
  const materialCharges = Math.max(0, Number(input.materialCharges || 0));
  const additionalWorkCharges = Math.max(0, Number(input.additionalWorkCharges || 0));
  const emergencyFee = input.isEmergency && input.service.supportsEmergency ? Number(input.service.emergencySurchargeINR || 299) : 0;

  const subtotalBeforeTax = basePrice + labourCharges + materialCharges + additionalWorkCharges + emergencyFee;
  const platformCharges = Math.round((subtotalBeforeTax * (input.service.platformChargePercent || 5)) / 100);
  const applicableTaxes = Math.round(((subtotalBeforeTax + platformCharges) * (input.service.taxRatePercent || 18)) / 100);

  let discountAmount = 0;
  let couponApplied: string | undefined;
  let couponMessage: string | undefined;

  if (input.couponCode) {
    const code = input.couponCode.trim().toUpperCase();
    const coupon = await Coupon.findOne({ code, isActive: true });
    const now = new Date();
    if (!coupon || coupon.validFrom > now || coupon.validUntil < now || coupon.usedCount >= coupon.usageLimit) {
      couponMessage = 'Coupon is invalid or expired.';
    } else if (subtotalBeforeTax < coupon.minOrderAmountINR) {
      couponMessage = `Minimum order amount ₹${coupon.minOrderAmountINR} required for ${code}.`;
    } else if (
      coupon.applicableCategories.length > 0 &&
      !coupon.applicableCategories.includes(input.service.categorySlug)
    ) {
      couponMessage = `Coupon ${code} is not applicable to this service category.`;
    } else {
      let eligible = true;
      if (coupon.primeOnly && input.userId) {
        const cust = await Customer.findOne({ userId: input.userId });
        if (!cust?.primeMembership?.active) {
          eligible = false;
          couponMessage = `Coupon ${code} is exclusive to DWELLORA Prime members.`;
        }
      }
      if (eligible) {
        discountAmount =
          coupon.discountType === 'percentage'
            ? Math.round((subtotalBeforeTax * coupon.discountValue) / 100)
            : coupon.discountValue;
        if (coupon.maxDiscountINR) {
          discountAmount = Math.min(discountAmount, coupon.maxDiscountINR);
        }
        discountAmount = Math.min(discountAmount, subtotalBeforeTax);
        couponApplied = coupon.code;
        couponMessage = `Applied ${coupon.code} (-₹${discountAmount})`;
      }
    }
  }

  // Formula: Service base price + Labour + Material + Additional work + Applicable taxes + Platform charges - Discounts
  const finalAmount = Math.max(
    0,
    basePrice + labourCharges + materialCharges + additionalWorkCharges + emergencyFee + applicableTaxes + platformCharges - discountAmount
  );

  return {
    pricingModel: input.service.pricingModel,
    requiresInspection: input.service.requiresInspection,
    requiresCustomQuotation: input.service.requiresCustomQuotation,
    basePrice,
    labourCharges,
    materialCharges,
    additionalWorkCharges,
    emergencyFee,
    applicableTaxes,
    platformCharges,
    discountAmount,
    finalAmount,
    couponApplied,
    couponMessage,
  };
}
