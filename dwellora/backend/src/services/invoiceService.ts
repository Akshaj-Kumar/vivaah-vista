import PDFDocument from 'pdfkit';
import { IInvoice } from '../models';

export function buildInvoicePdfBuffer(invoice: IInvoice): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 48, size: 'A4' });
    const chunks: Buffer[] = [];
    doc.on('data', (c: Buffer) => chunks.push(c));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    // Header
    doc.rect(0, 0, doc.page.width, 90).fill('#101B2B');
    doc.fillColor('#C8A56A').fontSize(22).font('Helvetica-Bold').text('DWELLORA', 48, 28);
    doc.fillColor('#FFFFFF').fontSize(10).font('Helvetica').text('Your Space. Our Responsibility.', 48, 56);
    doc.fillColor('#FFFFFF').fontSize(14).font('Helvetica-Bold').text('TAX / GST INVOICE', 400, 34, { align: 'right' });

    doc.moveDown(3);
    doc.fillColor('#202938').fontSize(10).font('Helvetica-Bold').text(`Invoice No: ${invoice.invoiceNumber}`, 48, 115);
    doc.font('Helvetica').text(`Issued At: ${new Date(invoice.issuedAt).toLocaleDateString('en-IN')}`);
    doc.text(`Status: ${invoice.status.toUpperCase()}`);

    doc.moveDown(1);
    doc.font('Helvetica-Bold').text('Billed To:');
    doc.font('Helvetica').text(invoice.customerName);
    doc.text(invoice.billingAddress);
    if (invoice.customerGstNumber) {
      doc.text(`Customer GSTIN: ${invoice.customerGstNumber}`);
    }

    doc.moveDown(1.5);
    const tableTop = doc.y;
    doc.rect(48, tableTop, 500, 24).fill('#F5F6F8');
    doc.fillColor('#101B2B').font('Helvetica-Bold').fontSize(10);
    doc.text('Description', 56, tableTop + 7);
    doc.text('Qty', 340, tableTop + 7);
    doc.text('Rate (INR)', 395, tableTop + 7);
    doc.text('Total (INR)', 475, tableTop + 7);

    let y = tableTop + 32;
    doc.font('Helvetica').fillColor('#202938');
    for (const item of invoice.lineItems) {
      doc.text(item.description, 56, y, { width: 270 });
      doc.text(String(item.quantity), 340, y);
      doc.text(`Rs. ${item.unitPriceINR.toFixed(2)}`, 395, y);
      doc.text(`Rs. ${item.totalINR.toFixed(2)}`, 475, y);
      y += 24;
    }

    y += 12;
    doc.moveTo(48, y).lineTo(548, y).stroke('#E2E8F0');
    y += 14;

    const addSummaryRow = (label: string, value: number, bold = false) => {
      doc.font(bold ? 'Helvetica-Bold' : 'Helvetica').fontSize(bold ? 12 : 10);
      doc.text(label, 330, y);
      doc.text(`Rs. ${value.toFixed(2)}`, 475, y);
      y += 18;
    };

    addSummaryRow('Subtotal', invoice.subtotalINR);
    addSummaryRow('CGST (9%)', invoice.cgstINR);
    addSummaryRow('SGST (9%)', invoice.sgstINR);
    addSummaryRow('Platform Charges', invoice.platformChargeINR);
    if (invoice.discountINR > 0) {
      addSummaryRow('Discount', -invoice.discountINR);
    }
    addSummaryRow('Grand Total (INR)', invoice.totalAmountINR, true);

    doc.moveDown(2);
    doc.fontSize(8).fillColor('#64748B').text('Generated digitally by DWELLORA Marketplace Platform. All service charges include transparent itemized breakdown.', 48, 740, {
      align: 'center',
      width: 500,
    });

    doc.end();
  });
}
