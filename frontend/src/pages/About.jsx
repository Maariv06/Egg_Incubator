import React from "react";
import aboutImg from "../assets/incubator.jpeg";
import { Target, Eye, Users, Award } from "lucide-react";
import "./About.css";

const About = () => {
  return (
    <div className="about">

      {/* TOP BANNER */}
      <section className="about-banner">
        <h1>About Our Company</h1>
        <p>Trusted Egg Incubator Manufacturer</p>
      </section>

      {/* COMPANY INTRO */}
      <section className="about-intro">
        <div className="about-intro-container">
          <img src={aboutImg} alt="incubator" className="about-image" />
          <div className="about-text">
            <h2>Who We Are</h2>
            <p>
              We are a leading incubator manufacturing company providing high
              quality automatic egg incubators for poultry farms and home use.
              Our machines are designed with advanced technology to ensure
              maximum hatching success.
            </p>
            <p>
              We focus on quality, reliability, and customer satisfaction.
              Our goal is to support farmers and businesses with affordable
              and efficient incubation solutions.
            </p>
          </div>
        </div>
      </section>

      {/* MISSION / VISION / TEAM */}
      <section className="about-mission">
        <div className="about-mission-container">

          <div className="about-card">
            <Target size={40} className="icon target-icon" />
            <h3>Our Mission</h3>
            <p>
              To provide high-quality and affordable egg incubators to help
              farmers increase productivity.
            </p>
          </div>

          <div className="about-card">
            <Eye size={40} className="icon eye-icon" />
            <h3>Our Vision</h3>
            <p>
              To become the most trusted incubator brand in India by offering
              advanced and reliable technology.
            </p>
          </div>

          <div className="about-card">
            <Users size={40} className="icon users-icon" />
            <h3>Our Team</h3>
            <p>
              Our experienced team works hard to deliver the best machines
              and customer support.
            </p>
          </div>

        </div>
      </section>

      {/* ACHIEVEMENTS */}
      <section className="about-achievements">
        <Award size={50} className="icon award-icon" />
        <h2>Our Achievements</h2>
        <p>
          We have successfully delivered incubators to many customers across
          different locations. Our machines are known for durability,
          performance, and high hatch rate results.
        </p>
      </section>

    </div>
  );
};

export default About;