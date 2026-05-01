import React, { useRef, useState } from "react";
import emailjs from "@emailjs/browser";
import { toast } from "react-toastify";
import "./Contact.css";

const MailIcon = () => (
  <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <path d="M4 4h16v16H4z" />
    <path d="M4 4l8 8 8-8" />
  </svg>
);

const PhoneIcon = () => (
  <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <path d="M2 4l6 6m0 0l6-6M8 10v4m0 0v4m0-4h4m-4 0H4" />
  </svg>
);

const MapPinIcon = () => (
  <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <path d="M12 2C8 2 4 8 4 12a8 8 0 0 0 16 0c0-4-4-10-8-10z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

const Contact = () => {
  const form = useRef();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    from_name: "",
    from_email: "",
    phone: "",
    message: ""
  });

  // EmailJS credentials
  const EMAILJS_SERVICE_ID = "service_9w75i0e";
  const EMAILJS_TEMPLATE_ID = "template_kj8kolc";
  const EMAILJS_PUBLIC_KEY = "Sis0t0GV4MQ3anb-L";

  // Handle input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Validate form
  const validateForm = () => {
    if (!formData.from_name.trim()) {
      toast.error("Please enter your name");
      return false;
    }
    if (!formData.from_email.trim()) {
      toast.error("Please enter your email");
      return false;
    }
    if (!/\S+@\S+\.\S+/.test(formData.from_email)) {
      toast.error("Please enter a valid email address");
      return false;
    }
    if (!formData.phone.trim()) {
      toast.error("Please enter your phone number");
      return false;
    }
    if (formData.phone.length !== 10) {
      toast.error("Please enter a valid 10-digit phone number");
      return false;
    }
    if (!formData.message.trim()) {
      toast.error("Please enter your message");
      return false;
    }
    return true;
  };

  const sendEmail = async (e) => {
  e.preventDefault();

  if (!validateForm()) return;

  setLoading(true);

  try {
    // 1️⃣ Send message to YOU (admin)
    await emailjs.sendForm(
      EMAILJS_SERVICE_ID,
      EMAILJS_TEMPLATE_ID, // your existing template
      form.current,
      EMAILJS_PUBLIC_KEY
    );

    // 2️⃣ Send THANK YOU email to USER
    await emailjs.send(
      EMAILJS_SERVICE_ID,
      "template_p9nvxwa", // new template
      {
        from_name: formData.from_name,
        from_email: formData.from_email,
        message: formData.message
      },
      EMAILJS_PUBLIC_KEY
    );

    toast.success("Message sent successfully!");

    // Reset form
    setFormData({
      from_name: "",
      from_email: "",
      phone: "",
      message: ""
    });

    form.current.reset();

  } catch (error) {
    console.error(error);
    toast.error("Failed to send message");
  }

  setLoading(false);
};

  return (
    <div className="contact-container">
      <div className="contact-inner">

        {/* Heading */}
        <div className="contact-header">
          <h1>Contact Us</h1>
          <p>Have questions? We'd love to hear from you.</p>
        </div>

        <div className="contact-grid">

          {/* Contact Form */}
          <div className="contact-form-card">
            <h2>Send a Message</h2>

            <form ref={form} onSubmit={sendEmail} className="contact-form">
              <input
                type="text"
                name="from_name"
                placeholder="Your Name *"
                value={formData.from_name}
                onChange={handleInputChange}
                required
              />

              <input
                type="email"
                name="from_email"
                placeholder="Your Email *"
                value={formData.from_email}
                onChange={handleInputChange}
                required
              />

              <input
                type="tel"
                name="phone"
                placeholder="Your Phone Number *"
                value={formData.phone}
                onChange={handleInputChange}
                pattern="[0-9]{10}"
                maxLength="10"
                required
              />

              <textarea
                name="message"
                rows="4"
                placeholder="Your Message *"
                value={formData.message}
                onChange={handleInputChange}
                required
              ></textarea>

              <button type="submit" disabled={loading}>
                {loading ? "Sending..." : "Send Message"}
              </button>
            </form>
          </div>

          {/* Contact Info */}
          <div className="contact-info-card">
            <h2>Contact Information</h2>

            <div className="contact-info-items">

              <div className="contact-item">
                <PhoneIcon />
                <div>
                  <strong>Phone</strong>
                  <span>+91 8148790953</span>
                </div>
              </div>

              <div className="contact-item">
                <MailIcon />
                <div>
                  <strong>Email</strong>
                  <span>picstechs@gmail.com</span>
                </div>
              </div>

              <div className="contact-item">
                <MapPinIcon />
                <div>
                  <strong>Address</strong>
                  <span>
                    4/579, Kamaraj Nagar, Kadayalurutti, Surandai,
                    Tenkasi (627 811)
                  </span>
                </div>
              </div>

            </div>

            {/* Google Map */}
            <iframe
              src="https://www.google.com/maps?q=4/579,kamaraj+nagar+kadayalurutti&output=embed"
              width="100%"
              height="200"
              className="contact-map"
              loading="lazy"
              title="location"
              style={{ border: 0, borderRadius: "8px" }}
            ></iframe>

          </div>

        </div>
      </div>
    </div>
  );
};

export default Contact;