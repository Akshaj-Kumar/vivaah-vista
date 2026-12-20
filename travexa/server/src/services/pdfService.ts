import PDFDocument from 'pdfkit';
import { IBooking, IBookingItem } from '../models';

export const generateBookingPdfBuffer = async (
  booking: IBooking,
  items: IBookingItem[],
  docType: 'ticket' | 'invoice' = 'ticket'
): Promise<Buffer> => {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 45, size: 'A4' });
    const chunks: Buffer[] = [];

    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    // Header Banner - TRAVEXA Navy & Royal Blue
    doc.rect(0, 0, doc.page.width, 95).fill('#0A192F');
    doc.fillColor('#FFFFFF').fontSize(24).font('Helvetica-Bold').text('TRAVEXA', 45, 28);
    doc
      .fillColor('#FB923C')
      .fontSize(10)
      .font('Helvetica')
      .text('Your World. Your Journey. One Platform.', 45, 58);

    doc
      .fillColor('#FFFFFF')
      .fontSize(12)
      .font('Helvetica-Bold')
      .text(docType === 'invoice' ? 'GST TAX INVOICE' : 'TRAVEL E-TICKET & VOUCHER', 330, 32, { align: 'right' });
    doc
      .fillColor('#CBD5E1')
      .fontSize(9)
      .font('Helvetica')
      .text(`Ref: ${booking.bookingReference}`, 330, 50, { align: 'right' })
      .text(`Invoice: ${booking.invoiceNumber}`, 330, 64, { align: 'right' });

    doc.moveDown(3);
    doc.y = 115;

    if (booking.isDemoBooking) {
      doc
        .rect(45, doc.y, 505, 26)
        .fill('#FFF7ED')
        .stroke('#FB923C');
      doc
        .fillColor('#9A3412')
        .fontSize(9)
        .font('Helvetica-Bold')
        .text(
          'DEMO / SAMPLE MODE DOCUMENT — Generated in sandbox mode. Not a live airline/IRCTC/hotel supplier ticket.',
          55,
          doc.y - 18
        );
      doc.moveDown(1.8);
    }

    // Booking Summary
    doc.fillColor('#0F172A').fontSize(13).font('Helvetica-Bold').text('Booking Overview');
    doc.moveTo(45, doc.y + 4).lineTo(550, doc.y + 4).stroke('#E2E8F0');
    doc.moveDown(0.7);

    doc.fontSize(10).font('Helvetica').fillColor('#334155');
    doc.text(`Booking Reference: ${booking.bookingReference}`);
    doc.text(`Status: ${booking.status}   |   Payment Status: ${booking.paymentStatus.toUpperCase()}`);
    doc.text(`Contact Email: ${booking.contactEmail}   |   Phone: ${booking.contactPhone}`);
    doc.text(`Booked On: ${new Date((booking as unknown as { createdAt: string }).createdAt || Date.now()).toUTCString()}`);
    doc.moveDown(1);

    // Travel Components
    doc.fillColor('#0F172A').fontSize(13).font('Helvetica-Bold').text('Itinerary & Supplier Confirmations');
    doc.moveTo(45, doc.y + 4).lineTo(550, doc.y + 4).stroke('#E2E8F0');
    doc.moveDown(0.7);

    items.forEach((item, idx) => {
      doc.fillColor('#1D4ED8').fontSize(11).font('Helvetica-Bold').text(`${idx + 1}. [${item.serviceType.toUpperCase()}] ${item.title}`);
      doc.fillColor('#475569').fontSize(9.5).font('Helvetica');
      if (item.subtitle) doc.text(`   Details: ${item.subtitle}`);
      doc.text(`   Supplier: ${item.supplierName} | Supplier Ref: ${item.supplierConfirmationRef}${item.pnr ? ` | PNR: ${item.pnr}` : ''}`);
      doc.text(`   Travel Date: ${item.travelDate} | Qty: ${item.quantity} | Total: ${booking.currency} ${item.totalPrice.toLocaleString('en-IN')}`);
      doc.moveDown(0.6);
    });

    // Travellers
    if (booking.travellers?.length) {
      doc.fillColor('#0F172A').fontSize(13).font('Helvetica-Bold').text('Traveller Manifest');
      doc.moveTo(45, doc.y + 4).lineTo(550, doc.y + 4).stroke('#E2E8F0');
      doc.moveDown(0.6);
      booking.travellers.forEach((t, i) => {
        doc
          .fillColor('#334155')
          .fontSize(9.5)
          .font('Helvetica')
          .text(
            `${i + 1}. ${t.firstName} ${t.lastName}${t.gender ? ` (${t.gender})` : ''}${t.seatAssigned ? ` | Seat: ${t.seatAssigned}` : ''}${t.mealSelected ? ` | Meal: ${t.mealSelected}` : ''}`
          );
      });
      doc.moveDown(1);
    }

    // Fare & GST Breakdown
    doc.fillColor('#0F172A').fontSize(13).font('Helvetica-Bold').text('Fare & GST Summary');
    doc.moveTo(45, doc.y + 4).lineTo(550, doc.y + 4).stroke('#E2E8F0');
    doc.moveDown(0.6);
    doc.fontSize(10).font('Helvetica').fillColor('#334155');
    doc.text(`Base Subtotal: ${booking.currency} ${booking.subtotal.toLocaleString('en-IN')}`);
    doc.text(`Taxes & GST: ${booking.currency} ${booking.taxes.toLocaleString('en-IN')}`);
    if (booking.gstDetails) {
      doc.text(
        `GST Split (CGST: ${booking.currency} ${booking.gstDetails.cgst} | SGST: ${booking.currency} ${booking.gstDetails.sgst})`
      );
    }
    if (booking.discountAmount > 0) {
      doc.fillColor('#15803D').text(`Coupon Discount (${booking.couponCode || 'PROMO'}): - ${booking.currency} ${booking.discountAmount.toLocaleString('en-IN')}`);
    }
    doc.moveDown(0.4);
    doc.fillColor('#0A192F').fontSize(13).font('Helvetica-Bold').text(`Grand Total Paid: ${booking.currency} ${booking.totalAmount.toLocaleString('en-IN')}`);

    // Footer
    doc.moveDown(2);
    doc
      .fillColor('#64748B')
      .fontSize(8.5)
      .font('Helvetica')
      .text(
        'TRAVEXA Technologies Pvt. Ltd. | Support: concierge@travexa.travel | TRAVEXA acts as a travel booking & trip management intermediary; supplier terms apply.',
        { align: 'center' }
      );

    doc.end();
  });
};
