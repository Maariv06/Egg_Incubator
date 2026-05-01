const PDFDocument = require('pdfkit');
const Billing = require('../models/Billing');

exports.downloadBillPDF = async (req, res) => {
  try {
    const billing = await Billing.findById(req.params.id).populate('orderId');

    if (!billing) {
      return res.status(404).json({ message: 'Bill not found' });
    }

    const order = billing.orderId;

    const doc = new PDFDocument({ size: 'A4', margin: 0 });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=${billing.billNumber}.pdf`
    );

    doc.pipe(res);

    /* ===== BACKGROUND ===== */
    doc.rect(0, 0, 595, 842).fill('#f2f2f2');

    /* ===== TOP RIGHT GREEN CURVE ===== */
    doc.fillColor('#63c04d')
       .circle(520, -50, 200)
       .fill();

    /* ===== BOTTOM LEFT GREEN CURVE ===== */
    doc.circle(-100, 820, 200).fill('#63c04d');

    /* ===== LOGO TEXT ===== */
    doc.fillColor('#2e7d32')
       .fontSize(22)
       .text('PICS', 60, 60);

    doc.fillColor('#1976d2')
       .fontSize(16)
       .text('Technology Solutions', 60, 85);

    doc.fillColor('#4caf50')
       .fontSize(10)
       .text('Egg Incubator Manufacturing & Services', 60, 105);

    /* ===== INVOICE TITLE ===== */
    doc.fillColor('#ffffff')
       .fontSize(28)
       .text('Invoice', 380, 80);

    /* ===== INVOICE TO ===== */
    doc.fillColor('#000')
       .fontSize(12)
       .text('Invoice to :', 60, 160);

    doc.fillColor('#3f51b5')
       .fontSize(14)
       .text(billing.customerDetails.name, 60, 180);

    doc.fillColor('#000')
       .fontSize(10)
       .text(billing.customerDetails.address, 60, 200)
       .text(
         `${billing.customerDetails.city}, ${billing.customerDetails.state} - ${billing.customerDetails.pincode}`,
         60,
         215
       )
       .text(`Ph: ${billing.customerDetails.phone}`, 60, 230);

    /* ===== INVOICE DETAILS RIGHT ===== */
    doc.fontSize(12)
       .text('Invoice detail :', 350, 160);

    doc.fontSize(10)
       .text(`Number : ${billing.billNumber}`, 350, 180)
       .text(`Due date : ${new Date(billing.createdAt).toLocaleDateString()}`, 350, 195)
       .text(`State code : 33`, 350, 210);

    /* ===== TABLE HEADER ===== */
    let tableY = 260;

    doc.rect(60, tableY, 480, 30).fill('#63c04d');

    doc.fillColor('#fff')
       .fontSize(11)
       .text('NO', 75, tableY + 10)
       .text('PRODUCT', 120, tableY + 10)
       .text('QTY', 330, tableY + 10)
       .text('PRICE', 380, tableY + 10)
       .text('TOTAL', 450, tableY + 10);

    /* ===== PRODUCTS ===== */
    doc.fillColor('#000');
    let y = tableY + 40;

    order.products.forEach((item, index) => {
      doc.fontSize(10)
         .text(index + 1, 75, y)
         .text(item.name, 120, y)
         .text(item.quantity, 330, y)
         .text(item.price.toFixed(2), 380, y)
         .text((item.quantity * item.price).toFixed(2), 450, y);

      y += 25;
    });

    /* ===== TOTAL SECTION ===== */
    y += 20;

    doc.text('Total', 380, y);
    doc.text(billing.subtotal.toFixed(2), 450, y);

    y += 20;

    doc.text('GST 12%', 380, y);
    doc.text(billing.gst.toFixed(2), 450, y);

    y += 20;

    doc.fillColor('red')
       .text('Discount', 380, y);
    doc.text(billing.discount || 0, 450, y);

    y += 30;

    /* ===== GRAND TOTAL BAR ===== */
    doc.rect(60, y, 480, 35).fill('#63c04d');

    doc.fillColor('#fff')
       .fontSize(14)
       .text('GRAND TOTAL', 200, y + 10)
       .text(billing.grandTotal.toFixed(2), 420, y + 10);

    /* ===== PAYMENT INFO ===== */
    y += 70;

    doc.fillColor('#000')
       .fontSize(12)
       .text('Payment Info :', 60, y);

    doc.fontSize(10)
       .text('+91 8148790953', 60, y + 20)
       .text('picstechs@gmail.com', 60, y + 35)
       .text(
         'GST NO : 33GPGPP3575E1ZQ\n4/579, KAMARAJ NAGAR,\nTENKASI (Dist) 627857',
         60,
         y + 50
       );

    /* ===== SIGNATURE ===== */
    doc.text('Authorised Sign', 420, y + 60);

    doc.end();

  } catch (err) {
    res.status(500).json({ message: 'Failed to generate PDF' });
  }
};