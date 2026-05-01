const mongoose = require('mongoose');

const EstimationItemSchema = new mongoose.Schema({
  description: { type: String, required: true },
  amount: { type: Number, required: true }
});

const ProjectOverviewSchema = new mongoose.Schema({
  setterCapacity: { type: String, required: true },
  hatcheryCapacity: { type: String, required: true },
  systemType: { type: String, required: true },
  application: { type: String, required: true }
});

const BankDetailsSchema = new mongoose.Schema({
  accountName: { type: String, default: '' },
  accountNumber: { type: String, default: '' },
  ifscCode: { type: String, default: '' },
  bankName: { type: String, default: '' },
  branch: { type: String, default: '' }
});

const QuotationSchema = new mongoose.Schema({
  quotationNumber: { type: String, unique: true },
  toName: { type: String, required: true },
  subject: { type: String, required: true },
  date: { type: String, required: true },
  projectOverview: { type: ProjectOverviewSchema, required: true },
  technicalFeatures: [String],
  controlSystem: [String],
  reliabilityChecks: [String],
  estimationItems: [EstimationItemSchema],
  totalAmount: { type: Number, default: 0 },
  scopeOfWork: [String],
  minSpaceRequired: { type: String, default: '' },
  recommendedSpace: { type: String, default: '' },
  ventilationPower: { type: String, default: '' },
  layoutDescription: { type: String, default: '' },
  layoutImage: { type: String, default: '' },
  termsAndConditions: [String],
  deliveryTime: { type: String, default: '60-90 Days' },
  warranty: { type: String, default: '1 Year' },
  paymentTerms: { type: [String], default: ['50% Advance (Order Confirmation)', '40% Before Dispatch', '10% After Installation'] },
  validityNote: { type: String, default: 'This quotation is valid for 20 days only. Prices may vary after the validity period based on raw material cost changes.' },
  bankDetails: { type: BankDetailsSchema, default: null },
  showStampAndSeal: { type: Boolean, default: false },
  address: { type: String, default: '4/579, Kamaraj Nagar, Kadayalur, Kadayanallur (Taluk), Tenkasi (Dist) - 627857' },
  phone: { type: String, default: '63799 54120 | 81487 90953' },
  email: { type: String, default: 'picstechs@gmail.com' },
  gstNo: { type: String, default: '33CGPPP3557E12Q' },
  status: { type: String, enum: ['Draft', 'Sent', 'Accepted', 'Expired', 'Converted to Order'], default: 'Draft' },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

QuotationSchema.pre('save', async function() {
  if (this.isNew) {
    const year = new Date().getFullYear();
    let isUnique = false;
    let attempt = 0;
    let quotationNumber = '';
    
    while (!isUnique && attempt < 10) {
      const count = await mongoose.model('Quotation').countDocuments();
      const sequence = String(count + attempt + 1).padStart(4, '0');
      quotationNumber = `QTN-${year}-${sequence}`;
      const existing = await mongoose.model('Quotation').findOne({ quotationNumber });
      if (!existing) isUnique = true;
      attempt++;
    }
    this.quotationNumber = quotationNumber;
  }
  this.updatedAt = Date.now();
});

module.exports = mongoose.model('Quotation', QuotationSchema);