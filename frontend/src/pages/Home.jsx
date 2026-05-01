import React from "react";
import inc1 from "../assets/inc1.jpeg";
import incubatorImage from "../assets/incubator.jpeg";
import mini from "../assets/mini.jpeg";
import center from "../assets/center.jpeg";
import { ShieldCheck, Cpu, IndianRupee, Headphones } from "lucide-react";
import { useNavigate } from "react-router-dom";
import './Home.css'; // import the new CSS file

const Home = () => {
  const navigate = useNavigate();

  return (
    <div className="home-container">

      {/* HERO SECTION */}
      <section className="hero-section">
        <div className="hero-content">
          {/* Left */}
          <div className="hero-left">
            <h1>Best Egg Incubators for Your Farm</h1>
            <p>We provide high quality automatic egg incubators with latest technology. Perfect for poultry farms and home use.</p>
            <button onClick={() => navigate("/products")} className="hero-button">View Products</button>
          </div>

          {/* Right Image */}
          <div className="hero-right">
            <img src={incubatorImage} alt="incubator" className="hero-image"/>
          </div>
        </div>
      </section>

      {/* ABOUT SECTION */}
      <section className="about-section">
        <div className="section-content">
          <h2>About Our Company</h2>
          <p>We are a trusted incubator manufacturing company providing advanced and reliable egg incubators. Our products help farmers increase hatching success with automatic temperature and humidity control.</p>
        </div>
      </section>

      {/* PRODUCTS SECTION */}
      <section className="products-section">
        <div className="section-content">
          <h2>Our Products</h2>
          <div className="products-grid">

            {/* Card 1 */}
            <div className="product-card">
              <img src={inc1} alt="incubator" className="product-image"/>
              <h3>100 Eggs Incubator</h3>
              <p>Fully automatic egg incubator with temperature control.</p>
            </div>

            {/* Card 2 */}
            <div className="product-card">
              <img src={center} alt="incubator" className="product-image"/>
              <h3>200 Eggs Incubator</h3>
              <p>High capacity incubator for farms and commercial use.</p>
            </div>

            {/* Card 3 */}
            <div className="product-card">
              <img src={mini} alt="incubator" className="product-image"/>
              <h3>Mini Home Incubator</h3>
              <p>Small incubator perfect for beginners and home use.</p>
            </div>

          </div>
        </div>
      </section>

      {/* WHY CHOOSE US */}
      <section className="why-section">
        <div className="section-content">
          <h2>Why Choose Us?</h2>
          <div className="why-grid">
            <div className="why-card">
              <ShieldCheck size={40} />
              <h4>High Quality</h4>
              <p>Durable and long-lasting machines.</p>
            </div>

            <div className="why-card">
              <Cpu size={40} />
              <h4>Automatic Control</h4>
              <p>Smart temperature & humidity system.</p>
            </div>

            <div className="why-card">
              <IndianRupee size={40} />
              <h4>Affordable Price</h4>
              <p>Best price in the market.</p>
            </div>

            <div className="why-card">
              <Headphones size={40} />
              <h4>Customer Support</h4>
              <p>24/7 support for all customers.</p>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
};

export default Home;