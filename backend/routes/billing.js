const express = require("express");
const router = express.Router();
const PDFDocument = require("pdfkit");
const path = require("path");
const jwt = require("jsonwebtoken");

const Bill = require("../models/Bill");
const Order = require("../models/Order");
const auth = require("../middleware/auth");


/* ===============================
   CREATE MANUAL BILL
================================== */

router.post("/manual", auth, async (req, res) => {
  try {
    const year = new Date().getFullYear();
    const count = (await Bill.countDocuments()) + 1;

    const billNumber = `INV/${year}/${count.toString().padStart(3, "0")}`;

    const products = req.body.products.map(p => ({
      name: p.name,
      quantity: p.quantity,
      price: p.price,
      total: (p.quantity || 0) * (p.price || 0)
    }));

    const bill = new Bill({
      billNumber,
      customerDetails: {
        name: req.body.customerName,
        phone: req.body.phone,
        address: req.body.address,
        state: "Tamil Nadu",
        stateCode: "33"
      },
      products,
      subtotal: req.body.subtotal,
      gst: req.body.gst,
      gstAmount: req.body.gstAmount,
      discount: req.body.discount,
      grandTotal: req.body.grandTotal
    });

    await bill.save();
    res.json(bill);

  } catch (err) {
    console.error("Manual bill creation error:", err);
    res.status(500).json({ message: err.message });
  }
});


/* ===============================
   GENERATE BILL FROM ORDER
================================== */

router.post("/generate/:orderId", auth, async (req, res) => {
  try {
    console.log("Generating bill for order:", req.params.orderId);
    
    // Find the order
    const order = await Order.findById(req.params.orderId);
    
    if (!order) {
      console.log("Order not found");
      return res.status(404).json({ message: "Order not found" });
    }

    console.log("Order found:", order.orderNumber);

    // Generate unique bill number using timestamp + random
    const year = new Date().getFullYear();
    const timestamp = Date.now().toString().slice(-6);
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    const billNumber = `INV/${year}/${timestamp}${random}`;
    
    console.log("Generated bill number:", billNumber);

    // Format address
    const addressParts = [
      order.billingAddress?.address || '',
      order.billingAddress?.city || '',
      order.billingAddress?.state || '',
      order.billingAddress?.pincode ? `- ${order.billingAddress.pincode}` : ''
    ].filter(part => part.trim() !== '');
    
    const fullAddress = addressParts.join(', ');

    // Process products
    const products = order.products.map(p => ({
      name: p.name || 'Product',
      quantity: p.quantity || 1,
      price: p.price || 0,
      total: (p.price || 0) * (p.quantity || 1)
    }));

    // Calculate totals
    const subtotal = order.subtotal || products.reduce((sum, p) => sum + p.total, 0);
    const gstAmount = order.gst || subtotal * 0.12;
    const grandTotal = order.grandTotal || subtotal + gstAmount - (order.discount || 0);

    // Create bill data
    const billData = {
      billNumber,
      orderId: order._id,
      customerDetails: {
        name: order.billingAddress?.name || 'Customer',
        phone: order.billingAddress?.phone || '',
        address: fullAddress || 'No address provided',
        state: order.billingAddress?.state || 'Tamil Nadu',
        stateCode: "33"
      },
      products: products,
      subtotal: subtotal,
      gst: 12,
      gstAmount: gstAmount,
      discount: order.discount || 0,
      grandTotal: grandTotal
    };

    console.log("Creating bill with data:", billData);

    // Create and save bill
    const bill = new Bill(billData);
    await bill.save();
    
    console.log("Bill saved successfully with ID:", bill._id);
    res.json(bill);

  } catch (error) {
    console.error("Generate bill error:", error);
    
    // Handle duplicate key error specifically
    if (error.code === 11000) {
      // Retry with a new bill number
      try {
        console.log("Duplicate key error, retrying with new number...");
        
        const year = new Date().getFullYear();
        const timestamp = Date.now().toString().slice(-6);
        const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
        const newBillNumber = `INV/${year}/${timestamp}${random}`;
        
        // Instead of complex retry, return error with suggestion
        return res.status(409).json({ 
          message: "Duplicate bill number. Please try again.",
          retry: true 
        });
      } catch (retryError) {
        console.error("Retry also failed:", retryError);
      }
    }
    
    res.status(500).json({ 
      message: "Failed to generate bill",
      error: error.message
    });
  }
});

/* ===============================
   GENERATE BILL FROM EDITED DATA
================================== */

router.post("/generate-from-edit", auth, async (req, res) => {
  try {
    console.log("📄 Generating bill from edited data:", req.body);

    const {
      orderId,
      customerName,
      customerPhone,
      customerAddress,
      products,
      subtotal,
      gst,
      discount,
      grandTotal
    } = req.body;

    // Validate required fields
    if (!orderId) {
      return res.status(400).json({ message: "Order ID is required" });
    }

    if (!products || products.length === 0) {
      return res.status(400).json({ message: "At least one product is required" });
    }

    // Check if order exists
    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    // Generate unique bill number
    const year = new Date().getFullYear();
    const timestamp = Date.now().toString().slice(-6);
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    const billNumber = `INV/${year}/${timestamp}${random}`;

    // Calculate GST correctly - 12% of subtotal
    const gstRate = 12; // Fixed at 12%
    const calculatedGstAmount = subtotal * (gstRate / 100);

    console.log("💰 Calculations:", {
      subtotal,
      gstRate,
      calculatedGstAmount,
      discount,
      grandTotal: subtotal + calculatedGstAmount - discount
    });

    // Process products with proper total calculation
    const processedProducts = products.map(p => ({
      name: p.name,
      quantity: p.quantity,
      price: p.price,
      total: (p.quantity || 0) * (p.price || 0)
    }));

    // Verify that grandTotal matches subtotal + gst - discount
    const expectedGrandTotal = subtotal + calculatedGstAmount - (discount || 0);
    
    // Create bill data
    const billData = {
      billNumber,
      orderId,
      customerDetails: {
        name: customerName,
        phone: customerPhone,
        address: customerAddress,
        state: "Tamil Nadu",
        stateCode: "33"
      },
      products: processedProducts,
      subtotal: subtotal,
      gst: gstRate,
      gstAmount: calculatedGstAmount,
      discount: discount || 0,
      grandTotal: expectedGrandTotal // Use calculated value to ensure consistency
    };

    console.log("📊 Final bill data:", billData);

    // Create and save bill
    const bill = new Bill(billData);
    await bill.save();

    console.log("✅ Bill saved successfully with ID:", bill._id);
    res.status(201).json(bill);

  } catch (error) {
    console.error("❌ Generate from edit error:", error);
    
    // Handle duplicate key error
    if (error.code === 11000) {
      return res.status(409).json({ 
        message: "Duplicate bill number. Please try again.",
        retry: true 
      });
    }

    // Handle validation errors
    if (error.name === 'ValidationError') {
      const errors = Object.keys(error.errors).reduce((acc, key) => {
        acc[key] = error.errors[key].message;
        return acc;
      }, {});
      return res.status(400).json({ 
        message: "Validation failed", 
        errors 
      });
    }

    res.status(500).json({ 
      message: "Failed to generate bill",
      error: error.message 
    });
  }
});

/* ===============================
   GET ALL BILLS
================================== */

router.get("/", auth, async (req, res) => {
  try {
    const bills = await Bill.find().sort({ createdAt: -1 });
    res.json(bills);
  } catch (err) {
    console.error("Get bills error:", err);
    res.status(500).json({ message: err.message });
  }
});


/* ===============================
   GET SINGLE BILL
================================== */

router.get("/:id", auth, async (req, res) => {
  try {
    const bill = await Bill.findById(req.params.id);

    if (!bill) {
      return res.status(404).json({ message: "Bill not found" });
    }

    res.json(bill);
  } catch (err) {
    console.error("Get bill error:", err);
    res.status(500).json({ message: err.message });
  }
});


/* ===============================
   UPDATE BILL
================================== */

router.put("/:billId", auth, async (req, res) => {
  try {
    const bill = await Bill.findById(req.params.billId);

    if (!bill) {
      return res.status(404).json({ message: "Bill not found" });
    }

    bill.customerDetails = {
      name: req.body.customerName || bill.customerDetails.name,
      phone: req.body.phone || bill.customerDetails.phone,
      address: req.body.address || bill.customerDetails.address
    };

    if (req.body.products) {
      bill.products = req.body.products.map(p => ({
        name: p.name,
        quantity: p.quantity,
        price: p.price,
        total: (p.quantity || 0) * (p.price || 0)
      }));
    }
    bill.gst = req.body.gst || bill.gst;
    bill.discount = req.body.discount || bill.discount;

    bill.subtotal = req.body.subtotal || bill.subtotal;
    bill.gstAmount = req.body.gstAmount || bill.gstAmount;
    bill.grandTotal = req.body.grandTotal || bill.grandTotal;

    await bill.save();
    res.json(bill);

  } catch (err) {
    console.error("Update bill error:", err);
    res.status(500).send("Server Error");
  }
});


/* ===============================
   DELETE BILL
================================== */

router.delete("/:billId", auth, async (req, res) => {
  try {
    const bill = await Bill.findById(req.params.billId);

    if (!bill) {
      return res.status(404).json({ message: "Bill not found" });
    }

    await bill.deleteOne();
    res.json({ message: "Bill deleted successfully" });

  } catch (err) {
    console.error("Delete bill error:", err);
    res.status(500).send("Server Error");
  }
});


/* ===============================
   GENERATE PDF INVOICE
================================== */

router.get("/pdf/:billId", async (req, res) => {
  try {
    let token = req.headers["x-auth-token"] || req.query.token;

    if (!token) {
      return res.status(401).json({ message: "No token, authorization denied" });
    }

    try {
      jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      return res.status(401).json({ message: "Invalid token" });
    }

    const bill = await Bill.findById(req.params.billId);

    if (!bill) {
      return res.status(404).json({ message: "Bill not found" });
    }

    const doc = new PDFDocument({ size: "A4", margin: 0 });

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `inline; filename=invoice-${bill.billNumber}.pdf`
    );

    doc.pipe(res);

    const logoPath = path.join(__dirname, "../assets/logo.png");
    
    // Check if logo exists, if not use a fallback
    const fs = require('fs');
    let logoExists = false;
    try {
      logoExists = fs.existsSync(logoPath);
    } catch (e) {
      console.log("Logo check error:", e);
    }

    const drawInvoice = (title) => {
      /* ===============================
         HEADER GREEN SHAPE
      ================================== */

      doc
        .save()
        .fillColor("#5BC14F")
        .moveTo(320, 0)
        .lineTo(595, 0)
        .lineTo(595, 140)
        .quadraticCurveTo(470, 130, 200, 0)
        .fill();

      doc.restore();

      /* ===============================
         COPY TITLE (INSIDE GREEN AREA)
      ================================== */

      doc
        .fillColor("white")
        .fontSize(18)
        .font("Helvetica-Bold")
        .text(title, 350, 55, {
          width: 200,
          align: "center"
        });

      /* ===============================
         LOGO
      ================================== */

      if (logoExists) {
        try {
          doc.image(logoPath, 5, 5, { width: 205 });
        } catch (err) {
          console.log("Logo insertion error:", err);
          // Add text fallback
          doc
            .fillColor("black")
            .fontSize(20)
            .font("Helvetica-Bold")
            .text("ADD-KILT", 40, 40);
        }
      } else {
        // Text fallback if logo doesn't exist
        doc
          .fillColor("black")
          .fontSize(20)
          .font("Helvetica-Bold")
          .text("ADD-KILT", 40, 40);
      }

      /* ===============================
         CUSTOMER DETAILS
      ================================== */

      doc
        .fillColor("black")
        .fontSize(12)
        .text("Invoice to :", 40, 150);

      doc
        .fillColor("#3d6df2")
        .fontSize(14)
        .text(bill.customerDetails?.name || 'N/A', 40, 170);

      doc
        .fillColor("black")
        .fontSize(10)
        .text(bill.customerDetails?.address || 'N/A', 40, 190, { width: 250 });

      doc.text(`Ph: ${bill.customerDetails?.phone || 'N/A'}`, 40, 210);

      /* ===============================
         INVOICE DETAILS RIGHT
      ================================== */

      doc
        .fontSize(11)
        .text("Invoice detail :", 350, 150);

      doc
        .fontSize(10)
        .text(`Number : ${bill.billNumber || 'N/A'}`, 350, 170)
        .text(`Due date : ${bill.createdAt ? new Date(bill.createdAt).toLocaleDateString() : 'N/A'}`, 350, 185)
        .text(`State code : ${bill.customerDetails?.stateCode || '33'}`, 350, 200);

      /* ===============================
         TABLE HEADER
      ================================== */

      const tableTop = 250;

      doc
        .rect(40, tableTop, 515, 25)
        .fill("#5BC14F");

      doc
        .fillColor("white")
        .fontSize(10)
        .text("NO", 50, tableTop + 8)
        .text("PRODUCT", 120, tableTop + 8)
        .text("QTY", 330, tableTop + 8)
        .text("PRICE", 390, tableTop + 8)
        .text("TOTAL", 470, tableTop + 8);

      doc.fillColor("black");

      /* ===============================
         PRODUCTS
      ================================== */

      let y = tableTop + 40;

      if (bill.products && bill.products.length > 0) {
        bill.products.forEach((p, i) => {
          const total = (p.quantity || 0) * (p.price || 0);

          doc
            .fontSize(10)
            .text(i + 1, 50, y)
            .text(p.name || 'Product', 120, y, { width: 200 })
            .text(p.quantity || 0, 330, y)
            .text((p.price || 0).toFixed(2), 390, y)
            .text(total.toFixed(2), 470, y);

          y += 25;

          doc
            .strokeColor("#dddddd")
            .moveTo(40, y - 5)
            .lineTo(555, y - 5)
            .stroke();
        });
      } else {
        doc.text("No products", 120, y);
        y += 25;
      }

      /* ===============================
         TOTALS BOX
      ================================== */

      y += 30;

      doc
        .fontSize(11)
        .text("Total", 360, y)
        .text((bill.subtotal || 0).toFixed(2), 470, y);

      y += 20;

      doc
        .fontSize(11)
        .text(`GST ${bill.gst || 12}%`, 360, y)
        .text((bill.gstAmount || 0).toFixed(2), 470, y);

      y += 20;

      doc
        .fontSize(11)
        .text("Discount", 360, y)
        .fillColor("red")
        .text((bill.discount || 0).toFixed(2), 470, y);

      doc.fillColor("black");

      /* ===============================
         GRAND TOTAL BAR
      ================================== */

      y += 40;

      doc
        .rect(40, y, 300, 30)
        .fill("#cfe8d3");

      doc
        .rect(340, y, 215, 30)
        .fill("#5BC14F");

      doc
        .fillColor("white")
        .fontSize(12)
        .text("GRAND TOTAL", 360, y + 8)
        .text((bill.grandTotal || 0).toFixed(2), 480, y + 8);

      /* ===============================
         PAYMENT INFO
      ================================== */

      doc
        .fillColor("black")
        .fontSize(12)
        .text("Payment Info :", 40, 550);

      doc
        .fontSize(10)
        .text("+91 8148790953", 40, 570)
        .text("picstechs@gmail.com", 40, 585)
        .text(
          "ADDRESS : GST NO : 33GPGPP3575E1ZQ",
          40,
          600
        )
        .text(
          "4/579, Kamaraj Nagar, Kadayanallur, Tenkasi",
          40,
          615
        );

      /* ===============================
         SIGNATURE
      ================================== */

      doc
        .text("Authorised Sign", 420, 600);
    };

    /* PAGE 1 */
    drawInvoice("Original for Customer");

    /* PAGE 2 */
    doc.addPage();
    drawInvoice("Duplicate for Transport");

    doc.end();

  } catch (err) {
    console.error("PDF generation error:", err);
    res.status(500).json({ message: "PDF generation failed: " + err.message });
  }
});

module.exports = router;