import React from "react";
import { useNavigate } from "react-router-dom";
import "./Home.css";
import Residencies from "../Residencies/Residencies";
import Value from "../Value/Value";
import homepageImage from "../../pics/homepage.jpg";
import PropertyFilter from "../PropertyFilter/PropertyFilter";
import Contact from "../Contact/Contact";

const Home = () => {
  const navigate = useNavigate();

  const handleSearch = (filters) => {
    navigate("/search-result", { state: { filters } });
  };

  return (
    <div className="home-page">
      <section className="home-section">
        <div className="home-content">
          <div className="home-left">
            <div className="home-title">
              <div className="circle-background" />
              <h1>
                Discover <br />
                the Most Suitable<br />
                Property
              </h1>
            </div>

            <div className="home-description">
              <span>
                Find a variety of properties that suit you very easily
              </span>
            </div>

            <div className="search-wrapper">
              <PropertyFilter onSearch={handleSearch} />
            </div>
          </div>

          <div className="home-right">
            <div className="image-wrapper">
              <img
                src={homepageImage}
                alt="Hero"
                className="hero-image"
              />
            </div>
          </div>
        </div>
      </section>

      <Residencies />
      <Value />
      <Contact />
    </div>
  );
};

export default Home;
