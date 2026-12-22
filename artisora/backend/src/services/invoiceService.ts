import PDFDocument from "pdfkit";
import { IOrder } from "../models/Order";
import { IOrderItem } from "../models/OrderItem";

export function generateOrderInvoicePdf(order: IOrder, items: IOrderItem[]): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: "A4", margin: 48 });
    const chunks: Buffer[] = [];

    doc.on("data", (chunk: Buffer) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    doc.fillColor("#1F1B18").fontSize(22).text("ARTISORA", { align: "left" });
    doc.fillColor("#7A5230").fontSize(10).text("THE WORLD OF HANDMADE — OFFICIAL MARKETPLACE INVOICE");
    doc.moveDown(1);

    doc.fillColor("#1F1B18").fontSize(11);
    doc.text(`Invoice Number: ${order.invoiceNumber}`);
    doc.text(`Order Number: ${order.orderNumber}`);
    doc.text(`Order Date: ${new Date(order.createdAt).toUTCString()}`);
    doc.text(`Payment Status: ${order.paymentStatus.toUpperCase()} (${order.paymentGateway.toUpperCase()})`);
    doc.moveDown(1);

    doc.fontSize(12).text("Billed & Shipped To:", { underline: true });
    doc.fontSize(10).text(order.shippingAddress.fullName);
    doc.text(`${order.shippingAddress.street}${order.shippingAddress.apartment ? ", " + order.shippingAddress.apartment : ""}`);
    doc.text(`${order.shippingAddress.city}, ${order.shippingAddress.state} ${order.shippingAddress.postalCode}`);
    doc.text(`${order.shippingAddress.countryName} (${order.shippingAddress.countryCode})`);
    doc.text(`Phone: ${order.shippingAddress.phone} | Email: ${order.customerInfo.email}`);
    doc.moveDown(1.2);

    doc.fontSize(12).text("Handcrafted Items:", { underline: true });
    doc.moveDown(0.5);

    for (const item of items) {
      doc.fontSize(10).text(
        `${item.quantity}x ${item.title} — Artisan: ${item.artisanName} | Base: ${item.originalAmount} ${item.originalCurrency} | USD: $${item.lineTotalUSD.toFixed(2)}`
      );
    }

    doc.moveDown(1.2);
    doc.fontSize(11).text(`Subtotal (USD): $${order.subtotalUSD.toFixed(2)}`);
    doc.text(`Discount (USD): -$${order.discountUSD.toFixed(2)}`);
    doc.text(`Shipping (${order.deliveryMethod.carrierName}): $${order.shippingUSD.toFixed(2)}`);
    doc.text(`Tax / VAT (USD): $${order.taxUSD.toFixed(2)}`);
    doc.text(`Estimated Customs Duty (USD): $${order.dutiesEstimateUSD.toFixed(2)}`);
    doc.moveDown(0.4);
    doc.fontSize(13).text(`Total (USD): $${order.totalUSD.toFixed(2)}`);
    doc.fontSize(11).text(`Display Total (${order.displayCurrency}): ${order.displayTotal} ${order.displayCurrency}`);
    doc.text(`Payment Currency: ${order.paymentCurrency}`);
    doc.moveDown(1.5);
    doc.fillColor("#7A5230").fontSize(9).text(
      "Thank you for supporting independent artisans worldwide on ARTISORA."
    );

    doc.end();
  });
}
