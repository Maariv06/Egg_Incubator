import { Instagram, Youtube, Mail, Phone } from "lucide-react";
import "./Footer.css";

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-container">

        {/* Top Section */}
        <div className="footer-top">

          {/* Company */}
          <div className="footer-column">
            <h2 className="footer-title">My Website</h2>
            <p className="footer-text">
              We provide the best products and services for our customers.
            </p>
          </div>

          {/* Quick Links */}
          <div className="footer-column">
            <h2 className="footer-title">Quick Links</h2>
            <ul className="footer-links">
              <li><a href="/">Home</a></li>
              <li><a href="/about">About</a></li>
              <li><a href="/products">Products</a></li>
              <li><a href="/contact">Contact</a></li>
            </ul>
          </div>

          {/* Contact + Social Icons */}
          <div className="footer-column">
            <h2 className="footer-title">Contact</h2>

            <p className="footer-contact">
              <Mail size={16} /> <a href="mailto:picstechs@gmail.com">picstechs@gmail.com</a>
            </p>

            <p className="footer-contact">
              <Phone size={16} /> <a href="tel:+918148790953">+91 8148790953</a>
            </p>

            {/* Social Icons */}
            <div className="footer-social">
              <a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram">
                <Instagram size={22} />
              </a>
              <a href="https://wa.me/message/2NQLKBN5RWOKA1" target="_blank" rel="noreferrer" aria-label="WhatsApp">
                <Phone size={22} />
              </a>
              <a href="mailto:picstechs@gmail.com" aria-label="Email">
                <Mail size={22} />
              </a>
              <a href="https://youtube.com/@picstechnologysolutions?si=9C2eQv3gnYj4Kfgd" target="_blank" rel="noreferrer" aria-label="YouTube">
                <Youtube size={22} />
              </a>
            </div>
          </div>

        </div>

        {/* Bottom Section */}
        <div className="footer-bottom">
          © 2026 All Rights Reserved.
        </div>

      </div>
    </footer>
  );
};

export default Footer;