import React, { useState, useEffect, useRef } from 'react';
import { toast } from 'react-toastify';
import { FiPlus, FiEdit2, FiTrash2, FiDownload, FiPrinter, FiEye, FiX, FiCheck, FiUpload } from 'react-icons/fi';
import { quotationService } from '../services/quotationService';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import './QuotationManager.css';
import logo from "../assets/logo2.png";
import picStamp from "../assets/pic_stamp.png";
import sealImg from "../assets/seel.jpeg";

const QuotationManager = () => {
  const [quotations, setQuotations] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingQuotation, setEditingQuotation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [previewQuotation, setPreviewQuotation] = useState(null);
  const pdfContentRef = useRef(null);

  // Predefined options
  const technicalFeaturesOptions = [
    'Fully Automatic Temperature Control',
    'Automatic Egg Turning System',
    'Separate Hatcher Unit',
    'Uniform Heating System',
    'Advanced Air Circulation System',
    'PUF Insulated Body',
    'Heavy Duty Aluminium Structure'
  ];

  const controlSystemOptions = [
    'Industrial-grade PID Temperature Controller (Indian Make)',
    'High-precision PT100 (3-Wire) Temperature Sensor',
    'Digital Humidity Control System (Industrial Grade)',
    'Automatic Egg Turning System using Digital Cyclic Timer with Display',
    'SSR-based Heater Control for precise and stable temperature regulation'
  ];

  const reliabilityOptions = [
    'Ensures accurate temperature and humidity control',
    'Provides stable incubation environment',
    'Enhances hatchability and system reliability'
  ];

  const scopeOfWorkOptions = [
    'Design & Engineering',
    'Manufacturing & Assembly',
    'Supply & Delivery',
    'Installation & Commissioning',
    'Basic Operation Training'
  ];

  const paymentTermsOptions = [
    '50% Advance (Order Confirmation)',
    '40% Before Dispatch',
    '10% After Installation'
  ];

  // State for checkboxes
  const [selectedTechnicalFeatures, setSelectedTechnicalFeatures] = useState([...technicalFeaturesOptions]);
  const [customTechnicalFeatures, setCustomTechnicalFeatures] = useState([]);
  const techInputRef = useRef(null);

  const [selectedControlSystem, setSelectedControlSystem] = useState([...controlSystemOptions]);
  const [customControlSystem, setCustomControlSystem] = useState([]);
  const controlInputRef = useRef(null);

  const [selectedReliability, setSelectedReliability] = useState([...reliabilityOptions]);
  const [customReliability, setCustomReliability] = useState([]);
  const reliabilityInputRef = useRef(null);

  const [selectedScopeOfWork, setSelectedScopeOfWork] = useState([...scopeOfWorkOptions]);
  const [customScopeOfWork, setCustomScopeOfWork] = useState([]);
  const scopeInputRef = useRef(null);

  const [selectedPaymentTerms, setSelectedPaymentTerms] = useState([...paymentTermsOptions]);
  const [customPaymentTerms, setCustomPaymentTerms] = useState([]);
  const paymentInputRef = useRef(null);

  const [selectedTermsConditions, setSelectedTermsConditions] = useState([]);
  const [customTermsConditions, setCustomTermsConditions] = useState([]);
  const termsInputRef = useRef(null);

  const [deliveryTime, setDeliveryTime] = useState('60-90 Days');
  const [warranty, setWarranty] = useState('1 Year');
  const [validityNote, setValidityNote] = useState('This quotation is valid for 20 days only. Prices may vary after the validity period based on raw material cost changes.');

  // Bank Details State
  const [bankDetails, setBankDetails] = useState({
    accountName: 'PITCHAIMANI',
    accountNumber: '6486741612',
    ifscCode: 'IDIB000K275',
    bankName: 'Indian Bank',
    branch: 'KADAYALURTI'
  });

  // Stamp & Seal Images State
  const [showStampAndSeal, setShowStampAndSeal] = useState(false);

  const [ventilationOptions] = useState(['Proper ventilation and power supply required.']);
  const [selectedVentilation, setSelectedVentilation] = useState(['Proper ventilation and power supply required.']);
  const [customVentilation, setCustomVentilation] = useState([]);
  const ventilationInputRef = useRef(null);

  const [systemTypeOptions, setSystemTypeOptions] = useState([
    'Fully Automatic Operation',
    'Semi-Automatic Operation',
    'Manual Operation'
  ]);
  const [customSystemTypes, setCustomSystemTypes] = useState([]);
  const [newSystemType, setNewSystemType] = useState('');
  const [selectedSystemType, setSelectedSystemType] = useState('Fully Automatic Operation');

  const [applicationOptions, setApplicationOptions] = useState([
    'Commercial Poultry / Quail Farming',
    'Commercial Poultry / Chicken Farming',
    'Hatchery Business',
    'Research & Development'
  ]);
  const [customApplications, setCustomApplications] = useState([]);
  const [newApplication, setNewApplication] = useState('');
  const [selectedApplication, setSelectedApplication] = useState('Commercial Poultry / Quail Farming');

  const [layoutDescription, setLayoutDescription] = useState('');
  const [layoutImage, setLayoutImage] = useState(null);
  const [layoutImagePreview, setLayoutImagePreview] = useState(null);

  const [formData, setFormData] = useState({
    toName: '',
    toAddress: '',
    toMobile: '',
    date: new Date().toISOString().split('T')[0],
    setterCapacity: '',
    hatcheryCapacity: '',
    totalProjectCost: '',
    minSpaceWidth: '',
    minSpaceHeight: '',
    recommendedSpaceWidth: '',
    recommendedSpaceHeight: '',
    status: 'Draft'
  });

    // Function to generate quotation number (Year + Serial) - EXACT format like 20260001
  // Function to generate quotation number (Year + Serial) - Format: 20260001
const generateQuotationNumber = () => {
  const currentYear = new Date().getFullYear();
  const yearPrefix = currentYear.toString();
  
  // Get the highest quotation number from existing quotations
  let maxSerial = 0;
  
  if (quotations && quotations.length > 0) {
    quotations.forEach(qtn => {
      if (qtn.quotationNumber && qtn.quotationNumber.startsWith(yearPrefix)) {
        const serial = parseInt(qtn.quotationNumber.substring(4));
        if (!isNaN(serial) && serial > maxSerial) {
          maxSerial = serial;
        }
      }
    });
  }
  
  const newSerial = (maxSerial + 1).toString().padStart(4, '0');
  return `${yearPrefix}${newSerial}`;
};

  const generateSubject = () => {
    const setter = formData.setterCapacity;
    const hatchery = formData.hatcheryCapacity;
    if (setter && hatchery) {
      return `Proposal for Supply of ${parseInt(setter).toLocaleString()} Egg Incubator & ${parseInt(hatchery).toLocaleString()} Egg Hatchery System`;
    }
    return 'Proposal for Egg Incubator & Hatchery System';
  };

  const getAllTechnicalFeatures = () => {
    const all = [...selectedTechnicalFeatures];
    customTechnicalFeatures.forEach(item => {
      if (!all.includes(item)) all.push(item);
    });
    return all;
  };
  
  const getAllControlSystem = () => {
    const all = [...selectedControlSystem];
    customControlSystem.forEach(item => {
      if (!all.includes(item)) all.push(item);
    });
    return all;
  };
  
  const getAllReliability = () => {
    const all = [...selectedReliability];
    customReliability.forEach(item => {
      if (!all.includes(item)) all.push(item);
    });
    return all;
  };
  
  const getAllScopeOfWork = () => {
    const all = [...selectedScopeOfWork];
    customScopeOfWork.forEach(item => {
      if (!all.includes(item)) all.push(item);
    });
    return all;
  };
  
  const getAllPaymentTerms = () => {
    const all = [...selectedPaymentTerms];
    customPaymentTerms.forEach(item => {
      if (!all.includes(item)) all.push(item);
    });
    return all;
  };
  
  const getAllTermsConditions = () => {
    const all = [...selectedTermsConditions];
    customTermsConditions.forEach(item => {
      if (!all.includes(item)) all.push(item);
    });
    return all;
  };
  
  const getAllVentilation = () => {
    const all = [...selectedVentilation];
    customVentilation.forEach(item => {
      if (!all.includes(item)) all.push(item);
    });
    return all;
  };

  const safeGetArray = (data) => {
    if (Array.isArray(data)) return data;
    if (typeof data === 'string' && data) return [data];
    return [];
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setLayoutImagePreview(reader.result);
        setLayoutImage(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const addCustomTechnicalFeature = () => {
    const inputValue = techInputRef.current?.value || '';
    if (inputValue.trim()) {
      const newItem = inputValue.trim();
      if (!customTechnicalFeatures.includes(newItem) && !technicalFeaturesOptions.includes(newItem)) {
        setCustomTechnicalFeatures([...customTechnicalFeatures, newItem]);
        setSelectedTechnicalFeatures([...selectedTechnicalFeatures, newItem]);
      } else {
        toast.warning('Item already exists');
      }
      if (techInputRef.current) techInputRef.current.value = '';
    }
  };

  const addCustomControlSystem = () => {
    const inputValue = controlInputRef.current?.value || '';
    if (inputValue.trim()) {
      const newItem = inputValue.trim();
      if (!customControlSystem.includes(newItem) && !controlSystemOptions.includes(newItem)) {
        setCustomControlSystem([...customControlSystem, newItem]);
        setSelectedControlSystem([...selectedControlSystem, newItem]);
      } else {
        toast.warning('Item already exists');
      }
      if (controlInputRef.current) controlInputRef.current.value = '';
    }
  };

  const addCustomReliability = () => {
    const inputValue = reliabilityInputRef.current?.value || '';
    if (inputValue.trim()) {
      const newItem = inputValue.trim();
      if (!customReliability.includes(newItem) && !reliabilityOptions.includes(newItem)) {
        setCustomReliability([...customReliability, newItem]);
        setSelectedReliability([...selectedReliability, newItem]);
      } else {
        toast.warning('Item already exists');
      }
      if (reliabilityInputRef.current) reliabilityInputRef.current.value = '';
    }
  };

  const addCustomScopeOfWork = () => {
    const inputValue = scopeInputRef.current?.value || '';
    if (inputValue.trim()) {
      const newItem = inputValue.trim();
      if (!customScopeOfWork.includes(newItem) && !scopeOfWorkOptions.includes(newItem)) {
        setCustomScopeOfWork([...customScopeOfWork, newItem]);
        setSelectedScopeOfWork([...selectedScopeOfWork, newItem]);
      } else {
        toast.warning('Item already exists');
      }
      if (scopeInputRef.current) scopeInputRef.current.value = '';
    }
  };

  const addCustomPaymentTerm = () => {
    const inputValue = paymentInputRef.current?.value || '';
    if (inputValue.trim()) {
      const newItem = inputValue.trim();
      if (!customPaymentTerms.includes(newItem) && !paymentTermsOptions.includes(newItem)) {
        setCustomPaymentTerms([...customPaymentTerms, newItem]);
        setSelectedPaymentTerms([...selectedPaymentTerms, newItem]);
      } else {
        toast.warning('Item already exists');
      }
      if (paymentInputRef.current) paymentInputRef.current.value = '';
    }
  };

  const addCustomTermCondition = () => {
    const inputValue = termsInputRef.current?.value || '';
    if (inputValue.trim()) {
      const newItem = inputValue.trim();
      if (!customTermsConditions.includes(newItem)) {
        setCustomTermsConditions([...customTermsConditions, newItem]);
        setSelectedTermsConditions([...selectedTermsConditions, newItem]);
      } else {
        toast.warning('Item already exists');
      }
      if (termsInputRef.current) termsInputRef.current.value = '';
    }
  };

  const addCustomVentilation = () => {
    const inputValue = ventilationInputRef.current?.value || '';
    if (inputValue.trim()) {
      const newItem = inputValue.trim();
      if (!customVentilation.includes(newItem) && !ventilationOptions.includes(newItem)) {
        setCustomVentilation([...customVentilation, newItem]);
        setSelectedVentilation([...selectedVentilation, newItem]);
      } else {
        toast.warning('Item already exists');
      }
      if (ventilationInputRef.current) ventilationInputRef.current.value = '';
    }
  };

  const addCustomSystemType = () => {
    if (newSystemType.trim()) {
      const newItem = newSystemType.trim();
      if (!customSystemTypes.includes(newItem) && !systemTypeOptions.includes(newItem)) {
        setCustomSystemTypes([...customSystemTypes, newItem]);
        setSelectedSystemType(newItem);
      } else {
        toast.warning('System type already exists');
      }
      setNewSystemType('');
    }
  };

  const addCustomApplication = () => {
    if (newApplication.trim()) {
      const newItem = newApplication.trim();
      if (!customApplications.includes(newItem) && !applicationOptions.includes(newItem)) {
        setCustomApplications([...customApplications, newItem]);
        setSelectedApplication(newItem);
      } else {
        toast.warning('Application already exists');
      }
      setNewApplication('');
    }
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const calculateEstimations = () => {
    const total = parseFloat(formData.totalProjectCost) || 0;
    const incubatorAmount = (total * 0.6).toFixed(2);
    const hatcherAmount = (total * 0.4).toFixed(2);
    const gstAmount = (total * 0.12).toFixed(2);
    const totalWithGST = (total + parseFloat(gstAmount)).toFixed(2);

    return [
      { description: 'Total Project Cost', amount: total.toString() },
      { description: `GST 12%`, amount: gstAmount },
      { description: `${parseInt(formData.setterCapacity) || 0} Egg Incubator 60%`, amount: incubatorAmount },
      { description: `${parseInt(formData.hatcheryCapacity) || 0} Egg Hatcher 40%`, amount: hatcherAmount },
      { description: 'Total Amount with GST', amount: totalWithGST }
    ];
  };

  const fetchQuotations = async () => {
    try {
      const data = await quotationService.getAllQuotations();
      setQuotations(data);
    } catch (error) {
      console.error('Fetch error:', error);
      toast.error('Failed to fetch quotations');
      setQuotations([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuotations();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const fullToName = `${formData.toName}\n${formData.toAddress}\n${formData.toMobile}`;
      
      const submitData = {
        toName: fullToName,
        subject: generateSubject(),
        date: formData.date,
        projectOverview: {
          setterCapacity: formData.setterCapacity,
          hatcheryCapacity: formData.hatcheryCapacity,
          systemType: selectedSystemType,
          application: selectedApplication
        },
        technicalFeatures: getAllTechnicalFeatures(),
        controlSystem: getAllControlSystem(),
        reliabilityChecks: getAllReliability(),
        estimationItems: calculateEstimations(),
        totalAmount: parseFloat(formData.totalProjectCost) || 0,
        minSpaceRequired: formData.minSpaceWidth && formData.minSpaceHeight ? `${formData.minSpaceWidth} ft × ${formData.minSpaceHeight} ft` : '',
        recommendedSpace: formData.recommendedSpaceWidth && formData.recommendedSpaceHeight ? `${formData.recommendedSpaceWidth} ft × ${formData.recommendedSpaceHeight} ft` : '',
        ventilationPower: getAllVentilation().join(', '),
        scopeOfWork: getAllScopeOfWork(),
        paymentTerms: getAllPaymentTerms(),
        termsAndConditions: getAllTermsConditions(),
        deliveryTime: deliveryTime,
        warranty: warranty,
        validityNote: validityNote,
        layoutDescription: layoutDescription,
        layoutImage: layoutImage,
        status: formData.status,
        bankDetails: bankDetails,
        showStampAndSeal: showStampAndSeal
      };
      
      if (editingQuotation) {
        await quotationService.updateQuotation(editingQuotation._id, submitData);
        toast.success('Quotation updated successfully');
      } else {
        await quotationService.createQuotation(submitData);
        toast.success('Quotation created successfully');
      }
      setShowModal(false);
      setEditingQuotation(null);
      resetForm();
      fetchQuotations();
    } catch (error) {
      console.error('Submit error:', error);
      toast.error(error.error || 'Failed to save quotation');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this quotation?')) {
      try {
        await quotationService.deleteQuotation(id);
        toast.success('Quotation deleted successfully');
        fetchQuotations();
      } catch (error) {
        console.error('Delete error:', error);
        toast.error('Failed to delete quotation');
      }
    }
  };

  const handleEdit = (quotation) => {
    setEditingQuotation(quotation);
    const toParts = quotation.toName?.split('\n') || [];
    setFormData({
      toName: toParts[0] || '',
      toAddress: toParts[1] || '',
      toMobile: toParts[2] || '',
      date: quotation.date || new Date().toISOString().split('T')[0],
      setterCapacity: quotation.projectOverview?.setterCapacity || '',
      hatcheryCapacity: quotation.projectOverview?.hatcheryCapacity || '',
      totalProjectCost: quotation.totalAmount?.toString() || '',
      minSpaceWidth: quotation.minSpaceRequired?.split('×')[0]?.replace('ft', '').trim() || '',
      minSpaceHeight: quotation.minSpaceRequired?.split('×')[1]?.replace('ft', '').trim() || '',
      recommendedSpaceWidth: quotation.recommendedSpace?.split('×')[0]?.replace('ft', '').trim() || '',
      recommendedSpaceHeight: quotation.recommendedSpace?.split('×')[1]?.replace('ft', '').trim() || '',
      status: quotation.status || 'Draft'
    });
    
    if (quotation.projectOverview) {
      setSelectedSystemType(quotation.projectOverview.systemType || 'Fully Automatic Operation');
      setSelectedApplication(quotation.projectOverview.application || 'Commercial Poultry / Quail Farming');
    }
    
    if (quotation.technicalFeatures) {
      const features = safeGetArray(quotation.technicalFeatures);
      const predefined = technicalFeaturesOptions.filter(opt => features.includes(opt));
      const custom = features.filter(opt => !technicalFeaturesOptions.includes(opt));
      setSelectedTechnicalFeatures(predefined);
      setCustomTechnicalFeatures(custom);
    }
    
    if (quotation.controlSystem) {
      const controls = safeGetArray(quotation.controlSystem);
      const predefined = controlSystemOptions.filter(opt => controls.includes(opt));
      const custom = controls.filter(opt => !controlSystemOptions.includes(opt));
      setSelectedControlSystem(predefined);
      setCustomControlSystem(custom);
    }
    
    if (quotation.reliabilityChecks) {
      const reliabilities = safeGetArray(quotation.reliabilityChecks);
      const predefined = reliabilityOptions.filter(opt => reliabilities.includes(opt));
      const custom = reliabilities.filter(opt => !reliabilityOptions.includes(opt));
      setSelectedReliability(predefined);
      setCustomReliability(custom);
    }
    
    if (quotation.scopeOfWork) {
      const scopes = safeGetArray(quotation.scopeOfWork);
      const predefined = scopeOfWorkOptions.filter(opt => scopes.includes(opt));
      const custom = scopes.filter(opt => !scopeOfWorkOptions.includes(opt));
      setSelectedScopeOfWork(predefined);
      setCustomScopeOfWork(custom);
    }
    
    if (quotation.paymentTerms) {
      const payments = safeGetArray(quotation.paymentTerms);
      const predefined = paymentTermsOptions.filter(opt => payments.includes(opt));
      const custom = payments.filter(opt => !paymentTermsOptions.includes(opt));
      setSelectedPaymentTerms(predefined);
      setCustomPaymentTerms(custom);
    }
    
    if (quotation.bankDetails) {
      setBankDetails({
        accountName: quotation.bankDetails.accountName || '',
        accountNumber: quotation.bankDetails.accountNumber || '',
        ifscCode: quotation.bankDetails.ifscCode || '',
        bankName: quotation.bankDetails.bankName || '',
        branch: quotation.bankDetails.branch || ''
      });
    } else {
      setBankDetails({
        accountName: 'PITCHAIMANI',
        accountNumber: '6486741612',
        ifscCode: 'IDIB000K275',
        bankName: 'Indian Bank',
        branch: 'KADAYALURTI'
      });
    }
    
    if (quotation.showStampAndSeal !== undefined) {
      setShowStampAndSeal(quotation.showStampAndSeal === true);
    } else {
      setShowStampAndSeal(false);
    }
    
    if (quotation.layoutImage) {
      setLayoutImagePreview(quotation.layoutImage);
      setLayoutImage(quotation.layoutImage);
    }
    
    if (quotation.layoutDescription) {
      setLayoutDescription(quotation.layoutDescription);
    }
    
    if (quotation.deliveryTime) setDeliveryTime(quotation.deliveryTime);
    if (quotation.warranty) setWarranty(quotation.warranty);
    if (quotation.validityNote) setValidityNote(quotation.validityNote);
    
    setShowModal(true);
  };

  const resetForm = () => {
    setFormData({
      toName: '',
      toAddress: '',
      toMobile: '',
      date: new Date().toISOString().split('T')[0],
      setterCapacity: '',
      hatcheryCapacity: '',
      totalProjectCost: '',
      minSpaceWidth: '',
      minSpaceHeight: '',
      recommendedSpaceWidth: '',
      recommendedSpaceHeight: '',
      status: 'Draft'
    });
    setSelectedTechnicalFeatures([...technicalFeaturesOptions]);
    setSelectedControlSystem([...controlSystemOptions]);
    setSelectedReliability([...reliabilityOptions]);
    setSelectedScopeOfWork([...scopeOfWorkOptions]);
    setSelectedPaymentTerms([...paymentTermsOptions]);
    setSelectedTermsConditions([]);
    setSelectedVentilation(['Proper ventilation and power supply required.']);
    setSelectedSystemType('Fully Automatic Operation');
    setSelectedApplication('Commercial Poultry / Quail Farming');
    setCustomTechnicalFeatures([]);
    setCustomControlSystem([]);
    setCustomReliability([]);
    setCustomScopeOfWork([]);
    setCustomPaymentTerms([]);
    setCustomTermsConditions([]);
    setCustomVentilation([]);
    setCustomSystemTypes([]);
    setCustomApplications([]);
    setLayoutImage(null);
    setLayoutImagePreview(null);
    setLayoutDescription('');
    setDeliveryTime('60-90 Days');
    setWarranty('1 Year');
    setValidityNote('This quotation is valid for 20 days only. Prices may vary after the validity period based on raw material cost changes.');
    setBankDetails({
      accountName: 'PITCHAIMANI',
      accountNumber: '6486741612',
      ifscCode: 'IDIB000K275',
      bankName: 'Indian Bank',
      branch: 'KADAYALURTI'
    });
    setShowStampAndSeal(false);
    
    if (techInputRef.current) techInputRef.current.value = '';
    if (controlInputRef.current) controlInputRef.current.value = '';
    if (reliabilityInputRef.current) reliabilityInputRef.current.value = '';
    if (scopeInputRef.current) scopeInputRef.current.value = '';
    if (paymentInputRef.current) paymentInputRef.current.value = '';
    if (termsInputRef.current) termsInputRef.current.value = '';
    if (ventilationInputRef.current) ventilationInputRef.current.value = '';
  };

  const handlePreview = (quotation) => {
    setPreviewQuotation(quotation);
  };

  const generatePrintHTML = (quotation) => {
  const showStampSeal = quotation?.showStampAndSeal === true;
  const bank = quotation?.bankDetails;
  const hasBankDetails = bank && bank.accountNumber && bank.ifscCode;
  
  const getUniqueArray = (arr) => {
    if (!Array.isArray(arr)) return [];
    return [...new Set(arr)];
  };
  
  const uniqueTechFeatures = getUniqueArray(quotation?.technicalFeatures);
  const uniqueControlSystem = getUniqueArray(quotation?.controlSystem);
  const uniqueReliability = getUniqueArray(quotation?.reliabilityChecks);
  const uniqueScopeOfWork = getUniqueArray(quotation?.scopeOfWork);
  const uniquePaymentTerms = getUniqueArray(quotation?.paymentTerms);
  const uniqueTermsConditions = getUniqueArray(quotation?.termsAndConditions);
  const uniqueEstimationItems = getUniqueArray(quotation?.estimationItems);
  
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <title>Quotation - ${quotation?.quotationNumber || 'Preview'}</title>
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { font-family: 'Inter', sans-serif; padding: 40px; background: #f5f5f5; }
          .quotation-pdf { max-width: 900px; margin: 0 auto; background: white; padding: 50px; line-height: 1.6; color: #1e293b; box-shadow: 0 10px 40px rgba(0,0,0,0.1); position: relative; }
          
          .pdf-header { text-align: center; margin-bottom: 40px; padding-bottom: 25px; border-bottom: 3px solid #2c3e66; }
          .logo-container { display: flex; flex-direction: column; align-items: center; justify-content: center; margin-bottom: 20px; }
          .logo-image { width: 280px; height: auto; object-fit: contain; margin-bottom: 15px; }
          .estimation-title { font-size: 22px; font-weight: 800; color: #2c3e66; letter-spacing: 2px; }
          
          /* Quotation Number - Right Side with Black Color */
          .from-section { 
            margin-bottom: 25px; 
            line-height: 1.6; 
            font-size: 14px; 
            border-bottom: 1px solid #cbd5e1; 
            padding-bottom: 15px;
            position: relative;
          }
          .quotation-number {
            position: absolute;
            top: 0;
            right: 0;
            font-size: 14px;
            font-weight: 500;
            color: #000000;
          }
          .quotation-number strong {
            color: #000000;
            font-weight: 600;
          }
          
          .to-section { background: #f8fafc; padding: 15px; border-radius: 8px; border-left: 4px solid #2c3e66; margin-bottom: 25px; line-height: 1.6; font-size: 14px; }
          .details-section { margin-bottom: 25px; line-height: 1.6; font-size: 14px; }
          .greeting, .message { margin: 20px 0; font-size: 14px; }
          .section-heading { font-size: 18px; font-weight: 700; color: #2c3e66; margin: 35px 0 15px 0; border-left: 4px solid #2c3e66; padding-left: 15px; }
          .section-heading:first-of-type { margin-top: 0; }
          .section-divider { height: 3px; background: linear-gradient(90deg, #2c3e66 0%, #3b5a8c 30%, #cbd5e1 70%, transparent 100%); margin: 25px 0 20px 0; border-radius: 2px; }
          .overview-item, .feature-item, .control-item { margin: 8px 0; font-size: 14px; padding-left: 20px; }
          .check-items { background: #f0f9ff; padding: 20px; border-radius: 10px; margin: 20px 0; border: 1px solid #bae6fd; }
          .check-items div { margin: 6px 0; font-size: 14px; }
          .estimation-table { width: 100%; border-collapse: collapse; margin: 25px 0; }
          .estimation-table th, .estimation-table td { border: 1px solid #cbd5e1; padding: 12px 15px; text-align: left; font-size: 14px; }
          .estimation-table th { background: #f1f5f9; font-weight: 700; color: #2c3e66; }
          .estimation-table td:last-child { text-align: right; }
          .installation-req, .terms-conditions { margin: 15px 0; font-size: 14px; line-height: 1.8; }
          .installation-req div, .terms-conditions div { margin: 8px 0; }
          .bank-details { background: #f1f5f9; padding: 15px; border-radius: 8px; margin: 15px 0; font-size: 13px; border-left: 3px solid #2c3e66; }
          .bank-details strong { color: #2c3e66; }
          .footer-info { margin-top: 50px; padding-top: 25px; border-top: 2px solid #cbd5e1; text-align: center; font-size: 12px; color: #64748b; }
          .footer-info div { margin: 5px 0; }
          .closing { margin: 30px 0 20px 0; font-size: 14px; font-style: italic; color: #2c3e66; }
          .validity-note { margin-top: 25px; padding-top: 20px; border-top: 1px solid #cbd5e1; font-size: 12px; color: #b91c1c; }
          .signature-section { margin-top: 40px; }
          .signature-header { font-weight: bold; margin-bottom: 20px; }
          .signature-images { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
          .signature-image-left img, .signature-image-right img { max-height: 200px; width: auto; }
          .payment-terms-list { margin: 10px 0; padding-left: 30px; }
          .payment-terms-list div { margin: 5px 0; }
          .horizontal-line { border-top: 2px solid #2c3e66; margin: 20px 0; width: 100%; }

          /* FIX: Force layout image to stay on a single page */
          .layout-section {
            page-break-inside: avoid !important;
            break-inside: avoid !important;
            break-after: avoid !important;
            page-break-after: avoid !important;
            margin: 25px 0;
          }

          .layout-image {
            text-align: center;
            margin: 20px 0;
            border: 1px solid #e2e8f0;
            border-radius: 10px;
            padding: 15px;
            background: #f8fafc;
            page-break-inside: avoid !important;
            break-inside: avoid !important;
            break-before: avoid !important;
            break-after: avoid !important;
            page-break-before: avoid !important;
            page-break-after: avoid !important;
          }

          .layout-image img {
            max-width: 100%;
            height: auto;
            max-height: 250px;
            object-fit: contain;
            page-break-inside: avoid !important;
            break-inside: avoid !important;
          }

          .layout-description {
            background: #f8fafc;
            padding: 20px;
            border-radius: 10px;
            font-size: 14px;
            margin-top: 20px;
            white-space: pre-wrap;
            border: 1px solid #e2e8f0;
            page-break-inside: avoid !important;
            break-inside: avoid !important;
          }

          .no-break {
            page-break-inside: avoid !important;
            break-inside: avoid !important;
          }

          .section-heading {
            page-break-after: avoid !important;
            break-after: avoid !important;
          }

          .section-divider {
            page-break-after: avoid !important;
            break-after: avoid !important;
          }

          @media print {
            body { padding: 0; margin: 0; background: white; }
            .quotation-pdf { padding: 20px; box-shadow: none; max-width: 100%; }
            .layout-image { page-break-inside: avoid !important; break-inside: avoid !important; }
          }
        </style>
      </head>
      <body>
        <div class="quotation-pdf">
          <div class="pdf-header">
            <div class="logo-container">
              <img src="${logo}" alt="Company Logo" class="logo-image" style="width: 280px;" />
              <div class="estimation-title">ESTIMATION & PROPOSAL</div>
            </div>
          </div>

          <div class="from-section">
            <div class="quotation-number">
              <strong>Quotation No:</strong> ${quotation?.quotationNumber || 'DRAFT'}
            </div>
            <strong>From:</strong><br />
            PICS Technology Solutions<br />
            Egg Incubator Manufacturing & Services
          </div>

          <div class="to-section">
            <strong>To:</strong><br />
            ${quotation?.toName?.split('\n').map(line => `${line}<br>`).join('') || ''}
          </div>

          <div class="details-section">
            <p><strong>Date:</strong> ${quotation?.date || ''}</p>
            <p><strong>Subject:</strong> ${quotation?.subject || ''}</p>
          </div>

          <p class="greeting">Dear Sir/Madam,</p>
          <p class="message">We thank you for your enquiry and are pleased to submit our proposal for the design, manufacturing, supply, and installation of a fully automatic egg incubator and hatchery system.</p>
          
          <h3 class="section-heading">Project Overview</h3>
          <div class="project-overview">
            <div class="overview-item">• Setter Capacity: ${parseInt(quotation?.projectOverview?.setterCapacity || 0).toLocaleString()} Eggs</div>
            <div class="overview-item">• Hatchery Capacity: ${parseInt(quotation?.projectOverview?.hatcheryCapacity || 0).toLocaleString()} Eggs</div>
            <div class="overview-item">• System Type: ${quotation?.projectOverview?.systemType || ''}</div>
            <div class="overview-item">• Application: ${quotation?.projectOverview?.application || ''}</div>
          </div>
          
          <div class="section-divider"></div>
          
          <h3 class="section-heading">Technical Features</h3>
          <div class="technical-features">
            ${uniqueTechFeatures.map(feature => `<div class="feature-item">• ${feature}</div>`).join('')}
          </div>
          
          <div class="section-divider"></div>
          
          <h3 class="section-heading">Control System & Automation</h3>
          <div class="control-system">
            ${uniqueControlSystem.map(line => `<div class="control-item">• ${line}</div>`).join('')}
          </div>
          <div class="check-items">
            ${uniqueReliability.map(item => `<div>✓ ${item}</div>`).join('')}
          </div>
          
          <div class="section-divider"></div>
          
          <h3 class="section-heading">Project Estimation</h3>
          <table class="estimation-table">
            <thead>
              <tr><th>Description</th><th>Amount (₹)</th></tr>
            </thead>
            <tbody>
              ${uniqueEstimationItems.map(item => `
                <tr>
                  <td>${item.description}</td>
                  <td>₹ ${parseFloat(item.amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                </tr>
              `).join('')}
            </tbody>
           </table>
          
          <div class="section-divider"></div>
          
          <h3 class="section-heading">Scope of Work</h3>
          <div class="scope-work">
            ${uniqueScopeOfWork.map(item => `<div>• ${item}</div>`).join('')}
          </div>
          
          <div class="section-divider"></div>
          
          <h3 class="section-heading">Installation Requirement</h3>
          <div class="installation-req">
            ${quotation?.minSpaceRequired ? `<div><strong>Minimum space required:</strong> ${quotation.minSpaceRequired}</div>` : ''}
            ${quotation?.recommendedSpace ? `<div><strong>Recommended space:</strong> ${quotation.recommendedSpace}</div>` : ''}
            ${quotation?.ventilationPower ? `<div><strong>Ventilation & Power:</strong> ${quotation.ventilationPower}</div>` : ''}
          </div>
          
          <div class="section-divider"></div>
          
          <h3 class="section-heading">Layout & Dimensions</h3>
          <div class="layout-section no-break">
            ${quotation?.layoutImage ? `
              <div class="layout-image">
                <img src="${quotation.layoutImage}" alt="System Layout" style="max-width: 100%; max-height: 250px;" />
              </div>
            ` : ''}
            ${quotation?.layoutDescription ? `
              <div class="layout-description">
                ${quotation.layoutDescription.replace(/\n/g, '<br>')}
              </div>
            ` : ''}
          </div>
          
          <div class="section-divider"></div>
          
          <h3 class="section-heading">Terms & Conditions</h3>
          <div class="terms-conditions">
            <div><strong>Delivery Time:</strong> ${quotation?.deliveryTime || '60-90 Days from order confirmation'}</div>
            <div><strong>Warranty:</strong> ${quotation?.warranty || '1 Year'}</div>
            <div><strong>Payment Terms:</strong></div>
            <div class="payment-terms-list">
              ${uniquePaymentTerms.map(term => `<div>• ${term}</div>`).join('')}
            </div>
            ${uniqueTermsConditions.length > 0 ? `
              <div><strong>Additional Terms:</strong></div>
              <div class="payment-terms-list">
                ${uniqueTermsConditions.map(term => `<div>• ${term}</div>`).join('')}
              </div>
            ` : ''}
            <div class="horizontal-line"></div>
            ${hasBankDetails ? `
              <div class="bank-details">
                <strong>Bank Details for Payment:</strong><br />
                Account Name: ${bank.accountName || ''}<br />
                Account Number: ${bank.accountNumber || ''}<br />
                IFSC Code: ${bank.ifscCode || ''}<br />
                Bank Name: ${bank.bankName || ''}<br />
                Branch: ${bank.branch || ''}
              </div>
            ` : ''}
          </div>
          
          <div class="section-divider"></div>
          
          <div class="closing">We assure you of high performance, reliability, and long-term service support.</div>
          <div class="closing">We look forward to your valuable order and a successful business relationship.</div>
          
          <div class="validity-note">
            <strong>Note:</strong> ${quotation?.validityNote || 'This quotation is valid for 20 days only. Prices may vary after the validity period based on raw material cost changes.'}
          </div>
          
          <div class="signature-section no-break">
            <div class="signature-header">For PICS Technology Solutions</div>
            ${showStampSeal ? `
              <div class="signature-images" style="display: flex; justify-content: space-between; align-items: center; margin-top: 20px;">
                <div class="signature-image-left">
                  <img src="${picStamp}" alt="Company Stamp" style="width: 250px; max-height: 250px;" />
                </div>
                <div class="signature-image-right">
                  <img src="${sealImg}" alt="Company Seal" style="width: 250px; max-height: 250px;" />
                </div>
              </div>
            ` : ''}
          </div>
          
          <div class="footer-info">
            <div><strong>Address:</strong> 4/579, Kamaraj Nagar, KADAYALURUTTI, Kadayanallur (Taluk), Tenkasi (Dist) - 627857</div>
            <div><strong>Phone:</strong> 63799 54120 | 81487 90953</div>
            <div><strong>Email:</strong> picstechs@gmail.com</div>
            <div><strong>GST No:</strong> 33CGPPP3557E12Q</div>
          </div>
        </div>
        <script>
          window.onload = () => {
            setTimeout(() => {
              window.print();
              window.onafterprint = () => {
                window.close();
              };
            }, 500);
          };
        <\/script>
      </body>
    </html>
  `;
};

  const handleDirectPrint = (quotation) => {
    const printContent = generatePrintHTML(quotation);
    const printWindow = window.open('', '_blank', 'width=1200,height=800');
    printWindow.document.write(printContent);
    printWindow.document.close();
  };

  const generatePDFAndDownload = async (quotation, filename) => {
    try {
      toast.info('Generating PDF...');

      const iframe = document.createElement('iframe');
      iframe.style.cssText = 'position:fixed;left:-9999px;top:0;width:1000px;height:100vh;border:none;visibility:hidden;';
      document.body.appendChild(iframe);

      const printHTML = generatePrintHTML(quotation);
      const htmlWithoutScript = printHTML.replace(/<script[\s\S]*?<\/script>/gi, '');
      iframe.contentDocument.open();
      iframe.contentDocument.write(htmlWithoutScript);
      iframe.contentDocument.close();

      // Wait for images to load
      await new Promise((resolve) => {
        const imgs = Array.from(iframe.contentDocument.querySelectorAll('img'));
        if (imgs.length === 0) { resolve(); return; }
        let pending = imgs.length;
        imgs.forEach((img) => {
          if (img.complete && img.naturalHeight !== 0) {
            pending--;
            if (pending === 0) resolve();
          } else {
            img.onload = () => { pending--; if (pending === 0) resolve(); };
            img.onerror = () => { pending--; if (pending === 0) resolve(); };
          }
        });
      });

      await new Promise((r) => setTimeout(r, 500));

      const element = iframe.contentDocument.querySelector('.quotation-pdf');
      if (!element) {
        toast.error('Could not find PDF content');
        document.body.removeChild(iframe);
        return;
      }

      const elementWidth = element.scrollWidth;
      const A4_W_MM = 210;
      const MARGIN = 10;
      const CONTENT_W_MM = A4_W_MM - MARGIN * 2;
      const targetWidthPx = CONTENT_W_MM * 3.7795275591;
      const scale = targetWidthPx / elementWidth;

      const canvas = await html2canvas(element, {
        scale: scale * 1.5,
        backgroundColor: '#ffffff',
        logging: false,
        useCORS: true,
        allowTaint: false,
        width: elementWidth,
        height: element.scrollHeight,
      });

      document.body.removeChild(iframe);

      const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      const imgWidth = CONTENT_W_MM;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      const pageHeight = 297;
      
      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(canvas.toDataURL('image/png'), 'PNG', MARGIN, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft > 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(canvas.toDataURL('image/png'), 'PNG', MARGIN, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      pdf.save(filename);
      toast.success('PDF downloaded successfully!');
    } catch (err) {
      console.error('PDF download error:', err);
      toast.error('Failed to generate PDF');
    }
  };

  const handleDirectDownload = (quotation) => {
    generatePDFAndDownload(quotation, `Quotation_${quotation?.quotationNumber || 'draft'}.pdf`);
  };

  const downloadPDF = () => {
    if (!previewQuotation) { 
      toast.error('No quotation to download'); 
      return; 
    }
    generatePDFAndDownload(previewQuotation, `Quotation_${previewQuotation?.quotationNumber || 'draft'}.pdf`);
  };

  const getStatusBadgeClass = (status) => {
    const classes = {
      'Draft': 'status-draft',
      'Sent': 'status-sent',
      'Accepted': 'status-accepted',
      'Expired': 'status-expired',
      'Converted to Order': 'status-converted'
    };
    return classes[status] || 'status-draft';
  };

  const Logo = () => (
    <div className="logo-container">
      <img src={logo} alt="Company Logo" className="logo-image" />
      <div className="estimation-title">ESTIMATION & PROPOSAL</div>
    </div>
  );

  const CheckboxGroup = ({ title, options, selected, setSelected, customItems, setCustomItems, inputRef, onAddCustom, placeholder }) => {
    const allOptions = [...options];
    customItems.forEach(item => {
      if (!allOptions.includes(item)) allOptions.push(item);
    });
    
    return (
      <div className="checkbox-group">
        {title && <label className="checkbox-group-label">{title}</label>}
        <div className="checkbox-options">
          {allOptions.map((option, idx) => (
            <label key={`${option}-${idx}`} className="checkbox-label">
              <input
                type="checkbox"
                checked={selected.includes(option)}
                onChange={(e) => {
                  if (e.target.checked) {
                    setSelected([...selected, option]);
                  } else {
                    setSelected(selected.filter(item => item !== option));
                  }
                }}
              />
              <span>{option}</span>
              {customItems.includes(option) && (
                <button
                  type="button"
                  className="btn-remove-custom"
                  onClick={() => {
                    setCustomItems(customItems.filter(i => i !== option));
                    setSelected(selected.filter(i => i !== option));
                  }}
                >
                  <FiX size={12} />
                </button>
              )}
            </label>
          ))}
        </div>
        <div className="custom-add">
          <input ref={inputRef} type="text" placeholder={placeholder || "Add custom item..."} className="custom-input" />
          <button type="button" className="btn-add-custom" onClick={onAddCustom}><FiPlus /> Add</button>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading quotations...</p>
      </div>
    );
  }

  return (
    <div className="quotation-manager">
      <div className="quotation-header">
        <h1 className="quotation-title">Quotation Manager</h1>
        <button className="btn-primary" onClick={() => { resetForm(); setEditingQuotation(null); setShowModal(true); }}>
          <FiPlus /> Create New Quotation
        </button>
      </div>

      <div className="quotations-list">
        <table className="quotations-table">
          <thead>
            <tr>
              <th>QTN #</th>
              <th>Customer</th>
              <th>Subject</th>
              <th>Amount</th>
              <th>Date</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {quotations.length > 0 ? (
              quotations.map((qtn) => (
                <tr key={qtn._id}>
                  <td className="font-bold">{qtn.quotationNumber}</td>
                  <td>{qtn.toName?.split('\n')[0]}</td>
                  <td>{qtn.subject?.substring(0, 50)}...</td>
                  <td>₹{qtn.totalAmount?.toLocaleString()}</td>
                  <td>{qtn.date}</td>
                  <td>
                    <span className={`status-badge ${getStatusBadgeClass(qtn.status)}`}>
                      {qtn.status}
                    </span>
                  </td>
                  <td>
                    <div className="action-buttons">
                      <button className="action-btn view" onClick={() => handlePreview(qtn)} title="Preview"><FiEye /></button>
                      <button className="action-btn print" onClick={() => handleDirectPrint(qtn)} title="Print"><FiPrinter /></button>
                      <button className="action-btn download" onClick={() => handleDirectDownload(qtn)} title="Download PDF"><FiDownload /></button>
                      <button className="action-btn edit" onClick={() => handleEdit(qtn)} title="Edit"><FiEdit2 /></button>
                      <button className="action-btn delete" onClick={() => handleDelete(qtn._id)} title="Delete"><FiTrash2 /></button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="7" style={{ textAlign: 'center', padding: '60px' }}>
                  No quotations found. Click "Create New Quotation" to get started.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Create/Edit Modal */}
      {showModal && (
        <div className="modal-overlay full-page-modal">
          <div className="modal-content-full">
            <div className="modal-header">
              <h2>{editingQuotation ? 'Edit Quotation' : 'Create New Quotation'}</h2>
              <button className="close-btn" onClick={() => setShowModal(false)}><FiX /></button>
            </div>
            <div className="modal-body-scroll">
              <form onSubmit={handleSubmit} className="quotation-form-full">
                <div className="form-section">
                  <h3 className="section-title">Customer Details</h3>
                  <div className="form-row">
                    <div className="form-group"><label>Name *</label><input type="text" name="toName" value={formData.toName} onChange={handleInputChange} required /></div>
                    <div className="form-group"><label>Mobile Number *</label><input type="tel" name="toMobile" value={formData.toMobile} onChange={handleInputChange} required /></div>
                  </div>
                  <div className="form-group full-width"><label>Address *</label><textarea name="toAddress" rows="3" value={formData.toAddress} onChange={handleInputChange} required /></div>
                </div>

                <div className="form-section">
                  <h3 className="section-title">Project Details</h3>
                  <div className="form-row">
                    <div className="form-group"><label>Date *</label><input type="date" name="date" value={formData.date} onChange={handleInputChange} required /></div>
                    <div className="form-group"><label>Status</label><select name="status" value={formData.status} onChange={handleInputChange}><option value="Draft">Draft</option><option value="Sent">Sent</option><option value="Accepted">Accepted</option></select></div>
                  </div>
                  <div className="form-row">
                    <div className="form-group"><label>Setter Capacity (Eggs) *</label><input type="number" name="setterCapacity" value={formData.setterCapacity} onChange={handleInputChange} required /></div>
                    <div className="form-group"><label>Hatchery Capacity (Eggs) *</label><input type="number" name="hatcheryCapacity" value={formData.hatcheryCapacity} onChange={handleInputChange} required /></div>
                  </div>
                  <div className="form-row">
                    <div className="form-group"><label>System Type *</label><div className="custom-select-group"><select value={selectedSystemType} onChange={(e) => setSelectedSystemType(e.target.value)}>{systemTypeOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}{customSystemTypes.map(opt => <option key={opt} value={opt}>{opt}</option>)}</select><div className="custom-add-inline"><input type="text" value={newSystemType} onChange={(e) => setNewSystemType(e.target.value)} placeholder="New type" /><button type="button" onClick={addCustomSystemType}><FiPlus /> Add</button></div></div></div>
                    <div className="form-group"><label>Application *</label><div className="custom-select-group"><select value={selectedApplication} onChange={(e) => setSelectedApplication(e.target.value)}>{applicationOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}{customApplications.map(opt => <option key={opt} value={opt}>{opt}</option>)}</select><div className="custom-add-inline"><input type="text" value={newApplication} onChange={(e) => setNewApplication(e.target.value)} placeholder="New application" /><button type="button" onClick={addCustomApplication}><FiPlus /> Add</button></div></div></div>
                  </div>
                </div>

                <div className="form-section"><h3 className="section-title">Technical Features</h3><CheckboxGroup options={technicalFeaturesOptions} selected={selectedTechnicalFeatures} setSelected={setSelectedTechnicalFeatures} customItems={customTechnicalFeatures} setCustomItems={setCustomTechnicalFeatures} inputRef={techInputRef} onAddCustom={addCustomTechnicalFeature} placeholder="Add custom technical feature..." /></div>
                <div className="form-section"><h3 className="section-title">Control System & Automation</h3><CheckboxGroup options={controlSystemOptions} selected={selectedControlSystem} setSelected={setSelectedControlSystem} customItems={customControlSystem} setCustomItems={setCustomControlSystem} inputRef={controlInputRef} onAddCustom={addCustomControlSystem} placeholder="Add custom control system..." /></div>
                <div className="form-section"><h3 className="section-title">Reliability Highlights</h3><CheckboxGroup options={reliabilityOptions} selected={selectedReliability} setSelected={setSelectedReliability} customItems={customReliability} setCustomItems={setCustomReliability} inputRef={reliabilityInputRef} onAddCustom={addCustomReliability} placeholder="Add custom reliability feature..." /></div>

                <div className="form-section"><h3 className="section-title">Project Estimation</h3><div className="form-group"><label>Total Project Cost (₹) *</label><input type="number" name="totalProjectCost" value={formData.totalProjectCost} onChange={handleInputChange} required /><small>Auto-split: 60% Incubator, 40% Hatcher + GST 12%</small></div></div>
                <div className="form-section"><h3 className="section-title">Scope of Work</h3><CheckboxGroup options={scopeOfWorkOptions} selected={selectedScopeOfWork} setSelected={setSelectedScopeOfWork} customItems={customScopeOfWork} setCustomItems={setCustomScopeOfWork} inputRef={scopeInputRef} onAddCustom={addCustomScopeOfWork} placeholder="Add custom scope item..." /></div>

                <div className="form-section"><h3 className="section-title">Installation Requirements</h3><div className="form-row"><div className="form-group"><label>Min Space Width (ft)</label><input type="number" name="minSpaceWidth" value={formData.minSpaceWidth} onChange={handleInputChange} step="0.01" /></div><div className="form-group"><label>Min Space Height (ft)</label><input type="number" name="minSpaceHeight" value={formData.minSpaceHeight} onChange={handleInputChange} step="0.01" /></div></div><div className="form-row"><div className="form-group"><label>Recommended Space Width (ft)</label><input type="number" name="recommendedSpaceWidth" value={formData.recommendedSpaceWidth} onChange={handleInputChange} step="0.01" /></div><div className="form-group"><label>Recommended Space Height (ft)</label><input type="number" name="recommendedSpaceHeight" value={formData.recommendedSpaceHeight} onChange={handleInputChange} step="0.01" /></div></div></div>
                <div className="form-section"><h3 className="section-title">Ventilation & Power</h3><CheckboxGroup options={ventilationOptions} selected={selectedVentilation} setSelected={setSelectedVentilation} customItems={customVentilation} setCustomItems={setCustomVentilation} inputRef={ventilationInputRef} onAddCustom={addCustomVentilation} placeholder="Add custom requirement..." /></div>

                <div className="form-section"><h3 className="section-title">Layout & Dimensions</h3><div className="form-group"><label>Layout Description</label><textarea rows="6" value={layoutDescription} onChange={(e) => setLayoutDescription(e.target.value)} placeholder="Enter overall dimensions, construction details, chamber configuration..." /></div><div className="form-group"><label>Layout Image</label><div className="image-upload-area"><input type="file" accept="image/*" onChange={handleImageUpload} style={{ display: 'none' }} id="layout-image-upload" /><label htmlFor="layout-image-upload" className="image-upload-label"><FiUpload /> Choose Image</label>{layoutImagePreview && (<div className="image-preview"><img src={layoutImagePreview} alt="Layout Preview" /><button type="button" className="btn-remove-image" onClick={() => { setLayoutImage(null); setLayoutImagePreview(null); }}><FiX /> Remove</button></div>)}</div></div></div>

                <div className="form-section"><h3 className="section-title">Bank Details for Payment</h3><div className="bank-details-form"><div className="form-row"><div className="form-group"><label>Account Name</label><input type="text" value={bankDetails.accountName} onChange={(e) => setBankDetails({...bankDetails, accountName: e.target.value})} placeholder="PITCHAIMANI" /></div><div className="form-group"><label>Account Number</label><input type="text" value={bankDetails.accountNumber} onChange={(e) => setBankDetails({...bankDetails, accountNumber: e.target.value})} placeholder="6486741612" /></div></div><div className="form-row"><div className="form-group"><label>IFSC Code</label><input type="text" value={bankDetails.ifscCode} onChange={(e) => setBankDetails({...bankDetails, ifscCode: e.target.value})} placeholder="IDIBOOOK275" /></div><div className="form-group"><label>Bank Name</label><input type="text" value={bankDetails.bankName} onChange={(e) => setBankDetails({...bankDetails, bankName: e.target.value})} placeholder="Indian Bank" /></div></div><div className="form-row"><div className="form-group full-width"><label>Branch</label><input type="text" value={bankDetails.branch} onChange={(e) => setBankDetails({...bankDetails, branch: e.target.value})} placeholder="KADAYALURTI" /></div></div></div></div>

                <div className="form-section"><h3 className="section-title">Company Stamp & Seal</h3><label className="checkbox-label" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><input type="checkbox" checked={showStampAndSeal} onChange={(e) => setShowStampAndSeal(e.target.checked)} /><span>Show Company Stamp and Seal in Quotation</span></label>{showStampAndSeal && (<div style={{ marginTop: '15px', display: 'flex', gap: '20px', alignItems: 'center' }}><div style={{ textAlign: 'center' }}><img src={picStamp} alt="Stamp Preview" style={{ width: '80px', border: '1px solid #ddd', padding: '5px', borderRadius: '5px' }} /><p style={{ fontSize: '12px', marginTop: '5px' }}>Company Stamp</p></div><div style={{ textAlign: 'center' }}><img src={sealImg} alt="Seal Preview" style={{ width: '80px', border: '1px solid #ddd', padding: '5px', borderRadius: '5px' }} /><p style={{ fontSize: '12px', marginTop: '5px' }}>Company Seal</p></div></div>)}</div>

                <div className="form-section"><h3 className="section-title">Terms & Conditions</h3><div className="form-row"><div className="form-group"><label>Delivery Time</label><input type="text" value={deliveryTime} onChange={(e) => setDeliveryTime(e.target.value)} /></div><div className="form-group"><label>Warranty</label><input type="text" value={warranty} onChange={(e) => setWarranty(e.target.value)} /></div></div><div className="form-group full-width"><label>Validity Note</label><textarea rows="2" value={validityNote} onChange={(e) => setValidityNote(e.target.value)} className="custom-input" /></div><div className="sub-section"><label className="sub-section-label">Payment Terms</label><CheckboxGroup options={paymentTermsOptions} selected={selectedPaymentTerms} setSelected={setSelectedPaymentTerms} customItems={customPaymentTerms} setCustomItems={setCustomPaymentTerms} inputRef={paymentInputRef} onAddCustom={addCustomPaymentTerm} placeholder="Add custom payment term..." /></div><div className="sub-section"><label className="sub-section-label">Additional Terms</label><CheckboxGroup options={[]} selected={selectedTermsConditions} setSelected={setSelectedTermsConditions} customItems={customTermsConditions} setCustomItems={setCustomTermsConditions} inputRef={termsInputRef} onAddCustom={addCustomTermCondition} placeholder="Add custom term..." /></div></div>

                <div className="form-actions"><button type="button" className="btn-secondary" onClick={() => setShowModal(false)}>Cancel</button><button type="submit" className="btn-primary"><FiCheck /> {editingQuotation ? 'Update' : 'Create'} Quotation</button></div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Preview Modal */}
      {previewQuotation && (
        <div className="modal-overlay">
          <div className="modal-content-large modal-preview">
            <div className="modal-header">
              <h2>Quotation Preview: {previewQuotation.quotationNumber}</h2>
              <div className="preview-actions">
                <button className="action-btn" onClick={downloadPDF} title="Download PDF"><FiDownload /> PDF</button>
                <button className="action-btn" onClick={() => { const printContent = generatePrintHTML(previewQuotation); const printWindow = window.open('', '_blank', 'width=1200,height=800'); printWindow.document.write(printContent); printWindow.document.close(); }} title="Print"><FiPrinter /> Print</button>
                <button className="close-btn" onClick={() => setPreviewQuotation(null)}><FiX /></button>
              </div>
            </div>
            <div className="preview-content" ref={pdfContentRef}>
              <div className="quotation-pdf">
                <div className="pdf-header"><Logo /></div>
                <div className="from-section" style={{ position: 'relative' }}>
  <div style={{ position: 'absolute', top: '0', right: '0', fontSize: '14px', fontWeight: '500', color: '#000000' }}>
    <strong>Quotation No:</strong> {previewQuotation.quotationNumber || 'DRAFT'}
  </div>
  <strong>From:</strong><br />
  PICS Technology Solutions<br />
  Egg Incubator Manufacturing & Services
</div>
                <div className="to-section"><strong>To:</strong><br />{previewQuotation.toName?.split('\n').map((line, i) => <span key={i}>{line}<br /></span>)}</div>
                <div className="details-section"><p><strong>Date:</strong> {previewQuotation.date}</p><p><strong>Subject:</strong> {previewQuotation.subject}</p></div>
                <p className="greeting">Dear Sir/Madam,</p><p className="message">We thank you for your enquiry and are pleased to submit our proposal for the design, manufacturing, supply, and installation of a fully automatic egg incubator and hatchery system.</p>
                <h3 className="section-heading">Project Overview</h3><div className="project-overview">{previewQuotation.projectOverview && (<><div className="overview-item">• Setter Capacity: {parseInt(previewQuotation.projectOverview.setterCapacity).toLocaleString()} Eggs</div><div className="overview-item">• Hatchery Capacity: {parseInt(previewQuotation.projectOverview.hatcheryCapacity).toLocaleString()} Eggs</div><div className="overview-item">• System Type: {previewQuotation.projectOverview.systemType}</div><div className="overview-item">• Application: {previewQuotation.projectOverview.application}</div></>)}</div><div className="section-divider"></div>
                <h3 className="section-heading">Technical Features</h3><div className="technical-features">{safeGetArray(previewQuotation.technicalFeatures).map((feature, idx) => <div key={idx} className="feature-item">• {feature}</div>)}</div><div className="section-divider"></div>
                <h3 className="section-heading">Control System & Automation</h3><div className="control-system">{safeGetArray(previewQuotation.controlSystem).map((line, idx) => <div key={idx} className="control-item">• {line}</div>)}</div><div className="check-items">{safeGetArray(previewQuotation.reliabilityChecks).map((item, idx) => <div key={idx}>✓ {item}</div>)}</div><div className="section-divider"></div>
                <h3 className="section-heading">Project Estimation</h3><table className="estimation-table"><thead><tr><th>Description</th><th>Amount (₹)</th></tr></thead><tbody>{safeGetArray(previewQuotation.estimationItems).map((item, idx) => (<tr key={idx}><td>{item.description}</td><td>₹ {parseFloat(item.amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td></tr>))}</tbody></table><div className="section-divider"></div>
                <h3 className="section-heading">Scope of Work</h3><div className="scope-work">{safeGetArray(previewQuotation.scopeOfWork).map((item, idx) => <div key={idx}>• {item}</div>)}</div><div className="section-divider"></div>
                <h3 className="section-heading">Installation Requirement</h3><div className="installation-req">{previewQuotation.minSpaceRequired && <div><strong>Minimum space required:</strong> {previewQuotation.minSpaceRequired}</div>}{previewQuotation.recommendedSpace && <div><strong>Recommended space:</strong> {previewQuotation.recommendedSpace}</div>}{previewQuotation.ventilationPower && <div><strong>Ventilation & Power:</strong> {previewQuotation.ventilationPower}</div>}</div><div className="section-divider"></div>
                <h3 className="section-heading">Layout & Dimensions</h3>
                <div className="layout-section no-break">
                  {previewQuotation.layoutImage && (
                    <div className="layout-image">
                      <img src={previewQuotation.layoutImage} alt="System Layout" style={{ maxWidth: '100%', maxHeight: '250px' }} />
                    </div>
                  )}
                  {previewQuotation.layoutDescription && (
                    <div className="layout-description">
                      {previewQuotation.layoutDescription.split('\n').map((line, idx) => <div key={idx}>{line}</div>)}
                    </div>
                  )}
                </div>
                <div className="section-divider"></div>
                <h3 className="section-heading">Terms & Conditions</h3><div className="terms-conditions"><div><strong>Delivery Time:</strong> {previewQuotation.deliveryTime || '60-90 Days'}</div><div><strong>Warranty:</strong> {previewQuotation.warranty || '1 Year'}</div><div><strong>Payment Terms:</strong></div><div className="payment-terms-list">{safeGetArray(previewQuotation.paymentTerms).map((term, idx) => <div key={idx}>• {term}</div>)}</div>{safeGetArray(previewQuotation.termsAndConditions).length > 0 && (<><div><strong>Additional Terms:</strong></div><div className="payment-terms-list">{safeGetArray(previewQuotation.termsAndConditions).map((term, idx) => <div key={idx}>• {term}</div>)}</div></>)}<div className="horizontal-line" style={{ borderTop: '2px solid #2c3e66', margin: '20px 0', width: '100%' }}></div>{previewQuotation.bankDetails && previewQuotation.bankDetails.accountNumber && previewQuotation.bankDetails.ifscCode && (<div className="bank-details"><strong>Bank Details for Payment:</strong><br />Account Name: {previewQuotation.bankDetails.accountName || ''}<br />Account Number: {previewQuotation.bankDetails.accountNumber || ''}<br />IFSC Code: {previewQuotation.bankDetails.ifscCode || ''}<br />Bank Name: {previewQuotation.bankDetails.bankName || ''}<br />Branch: {previewQuotation.bankDetails.branch || ''}</div>)}</div><div className="section-divider"></div>
                <div className="closing">We assure you of high performance, reliability, and long-term service support.</div><div className="closing">We look forward to your valuable order and a successful business relationship.</div>
                <div className="validity-note"><strong>Note:</strong> {previewQuotation.validityNote || 'This quotation is valid for 20 days only.'}</div>
                <div className="signature-section">
                  <div className="signature-header">For PICS Technology Solutions</div>
                  {previewQuotation.showStampAndSeal && (
                    <div className="signature-images" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "10px" }}>
                      <div className="signature-image-left"><img src={picStamp} alt="Stamp" style={{ width: '250px' }} /></div>
                      <div className="signature-image-right"><img src={sealImg} alt="Seal" style={{ width: '250px' }} /></div>
                    </div>
                  )}
                </div>
                <div className="footer-info"><div><strong>Address:</strong> 4/579, Kamaraj Nagar,KADAYALURUTTI, Kadayanallur (Taluk), Tenkasi (Dist) - 627857</div><div><strong>Phone:</strong> 63799 54120 | 81487 90953</div><div><strong>Email:</strong> picstechs@gmail.com</div><div><strong>GST No:</strong> 33CGPPP3557E12Q</div></div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default QuotationManager;