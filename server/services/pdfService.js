const PDFDocument = require('pdfkit');

const formatINR = (amount) =>
  `INR ${Number(amount || 0).toLocaleString('en-IN')}`;

function generateQuotationPDF(res, booking, quotation, items = []) {
  const doc = new PDFDocument({ margin: 45, size: 'A4' });

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader(
    'Content-Disposition',
    `attachment; filename=VIVAAH-VISTA-Quotation-${booking.bookingCode}.pdf`
  );

  doc.pipe(res);

  // Header Banner
  doc.rect(0, 0, doc.page.width, 95).fill('#4A0E1C'); // Royal Burgundy
  doc.fillColor('#D4AF37').fontSize(24).font('Helvetica-Bold').text('VIVAAH VISTA', 45, 25);
  doc
    .fillColor('#FAF6EE')
    .fontSize(10)
    .font('Helvetica')
    .text('Every City. Every Dream. Every Celebration.', 45, 55);
  doc
    .fontSize(10)
    .text(`QUOTATION NO: ${quotation ? quotation.quotationNumber : booking.bookingCode}`, 350, 30, { align: 'right', width: 200 })
    .text(`BOOKING ID: ${booking.bookingCode}`, 350, 46, { align: 'right', width: 200 })
    .text(`STATUS: ${booking.status.toUpperCase()}`, 350, 62, { align: 'right', width: 200 });

  doc.moveDown(3);
  doc.fillColor('#1C1917');

  // Client & Wedding Summary
  const topY = 115;
  doc.fontSize(12).font('Helvetica-Bold').fillColor('#4A0E1C').text('CELEBRATION OVERVIEW', 45, topY);
  doc.moveTo(45, topY + 16).lineTo(550, topY + 16).strokeColor('#D4AF37').stroke();

  doc.fontSize(10).font('Helvetica').fillColor('#292524');
  doc.text(`Couple / Client: ${booking.customerInfo?.fullName || 'N/A'}`, 45, topY + 25);
  doc.text(`Email / Phone: ${booking.customerInfo?.email || ''} | ${booking.customerInfo?.phone || ''}`, 45, topY + 40);
  doc.text(
    `Destination: ${booking.locationSnapshot?.cityName || ''}, ${booking.locationSnapshot?.stateName || ''}`,
    45,
    topY + 55
  );
  doc.text(
    `Venue: ${booking.locationSnapshot?.venueName || 'Custom / To Be Finalized'}`,
    45,
    topY + 70
  );

  doc.text(`Wedding Dates: ${booking.weddingStartDate} to ${booking.weddingEndDate}`, 320, topY + 25);
  doc.text(`Duration: ${booking.numberOfDays} Day(s) | Events: ${booking.numberOfEvents}`, 320, topY + 40);
  doc.text(`Guest Count: ${booking.guestCount} Guests`, 320, topY + 55);
  doc.text(`Package Tier: ${booking.packageTier}`, 320, topY + 70);

  // Selected Events Section
  let curY = topY + 100;
  doc.fontSize(12).font('Helvetica-Bold').fillColor('#4A0E1C').text('SELECTED EVENTS & CUSTOMIZATIONS', 45, curY);
  doc.moveTo(45, curY + 16).lineTo(550, curY + 16).strokeColor('#D4AF37').stroke();
  curY += 24;

  const events = booking.events || [];
  if (events.length === 0) {
    doc.fontSize(9.5).font('Helvetica').fillColor('#57534E').text('No individual events specified yet.', 45, curY);
    curY += 18;
  } else {
    events.forEach((evt, idx) => {
      if (curY > 730) {
        doc.addPage();
        curY = 50;
      }
      doc.fontSize(9.5).font('Helvetica-Bold').fillColor('#1C1917').text(
        `${idx + 1}. ${evt.eventName} (${evt.date || booking.weddingStartDate} • ${evt.time || 'Evening'})`,
        45,
        curY
      );
      curY += 13;
      doc.fontSize(8.5).font('Helvetica').fillColor('#57534E').text(
        `Theme: ${evt.theme || 'Royal Traditional'} | Decor: ${evt.decorationTier || 'Premium'} | Cuisine: ${evt.cateringCuisine || 'Curated'} (${evt.dietaryType || 'Veg'})`,
        55,
        curY
      );
      curY += 16;
    });
  }

  // Itemized Quotation Table
  curY += 8;
  if (curY > 680) {
    doc.addPage();
    curY = 50;
  }
  doc.fontSize(12).font('Helvetica-Bold').fillColor('#4A0E1C').text('ITEMIZED QUOTATION BREAKDOWN', 45, curY);
  doc.moveTo(45, curY + 16).lineTo(550, curY + 16).strokeColor('#D4AF37').stroke();
  curY += 24;

  items.forEach((item) => {
    if (curY > 740) {
      doc.addPage();
      curY = 50;
    }
    doc.fontSize(9).font('Helvetica-Bold').fillColor('#1C1917').text(`${item.category}: ${item.title}`, 45, curY, { width: 370 });
    const priceLabel = item.isRequestQuote ? 'REQUEST QUOTE' : formatINR(item.lineTotal);
    doc.font('Helvetica-Bold').fillColor(item.isRequestQuote ? '#9A3412' : '#065F46').text(priceLabel, 420, curY, { align: 'right', width: 130 });
    curY += 12;
    if (item.description) {
      doc.fontSize(8).font('Helvetica').fillColor('#57534E').text(item.description, 45, curY, { width: 370 });
      curY += 12;
    }
    curY += 4;
  });

  // Financial Summary Box
  curY += 10;
  if (curY > 640) {
    doc.addPage();
    curY = 50;
  }

  const p = booking.pricingSummary || {};
  doc.rect(45, curY, 505, 138).fillAndStroke('#FAF6EE', '#D4AF37');
  const boxY = curY + 12;
  doc.fillColor('#1C1917').fontSize(9.5).font('Helvetica');
  doc.text(`Base Services Cost:`, 60, boxY);
  doc.text(formatINR(p.baseCost), 390, boxY, { align: 'right', width: 145 });

  doc.text(`Management, Logistics, Seasonal & Weekend Adjustments:`, 60, boxY + 16);
  doc.text(
    formatINR((p.managementFee || 0) + (p.logisticsAndTravel || 0) + (p.seasonalAdjustment || 0) + (p.weekendAdjustment || 0)),
    390,
    boxY + 16,
    { align: 'right', width: 145 }
  );

  doc.text(`Service Charges, Contingency & Platform Fee:`, 60, boxY + 32);
  doc.text(
    formatINR((p.serviceCharges || 0) + (p.contingency || 0) + (p.platformCommission || 0)),
    390,
    boxY + 32,
    { align: 'right', width: 145 }
  );

  doc.text(`Discounts Applied:`, 60, boxY + 48);
  doc.text(`- ${formatINR(p.discounts || 0)}`, 390, boxY + 48, { align: 'right', width: 145 });

  doc.text(`GST & Applicable Taxes:`, 60, boxY + 64);
  doc.text(formatINR(p.taxes || 0), 390, boxY + 64, { align: 'right', width: 145 });

  doc.font('Helvetica-Bold').fontSize(11).fillColor('#4A0E1C');
  doc.text(`TOTAL ESTIMATED QUOTATION:`, 60, boxY + 84);
  doc.text(formatINR(p.totalEstimatedCost || 0), 390, boxY + 84, { align: 'right', width: 145 });

  doc.font('Helvetica').fontSize(9).fillColor('#292524');
  doc.text(
    `Per-Guest Avg: ${formatINR(p.perPersonCost || 0)}  |  Advance Required: ${formatINR(p.advancePayment || 0)}  |  Balance: ${formatINR(p.remainingPayment || 0)}`,
    60,
    boxY + 106
  );

  // Disclaimer & Safety Footer
  doc.moveDown(3);
  doc.fontSize(8).fillColor('#57534E').text(
    'IMPORTANT: Indicative quotation generated by VIVAAH VISTA. Confirmed venue & vendor bookings require availability check, admin quotation approval, and server-verified payment. Fireworks/aerial effects require PESO/DGCA licenses and local authority NOCs.',
    45,
    doc.y + 16,
    { width: 505 }
  );

  doc.end();
}

module.exports = { generateQuotationPDF };
