import React, { useState, useEffect, useRef } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "./Residencies.css";
import PropertyCard from "../PropertyCard/PropertyCard";
import { PuffLoader } from "react-spinners";
import axios from "axios";

const Residencies = () => {
  const [data, setData] = useState([]);
  const [recommended, setRecommended] = useState([]);
  const [recentlyAdded, setRecentlyAdded] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const swiperRef = useRef(null);
  const recommendedSwiperRef = useRef(null);
  const recentlySwiperRef = useRef(null);

  const [popularSwiperState, setPopularSwiperState] = useState({
    isBeginning: true,
    isEnd: false,
  });

  const [recommendedSwiperState, setRecommendedSwiperState] = useState({
    isBeginning: true,
    isEnd: false,
  });

  const [recentlySwiperState, setRecentlySwiperState] = useState({
    isBeginning: true,
    isEnd: false,
  });

  const token = localStorage.getItem("token");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [resAll, resRecommended, resRecent] = await Promise.all([
          axios.get("http://localhost:3000/properties/"),
          axios.get("http://localhost:3000/properties/recommended", {
            headers: { Authorization: `Bearer ${token}` },
          }),
          axios.get("http://localhost:3000/properties/recent"),
        ]);
         const allProperties = resAll.data.data || [];
         const acceptedProperties = allProperties.filter(
        (prop) => prop.approvalStatus === "accepted"
      );
      setData(acceptedProperties);


        // if (Array.isArray(resAll.data.data)) {
        //   setData(resAll.data.data);
        // }

        if (Array.isArray(resRecommended.data.data)) {
          setRecommended(resRecommended.data.data);
        }

        if (Array.isArray(resRecent.data.data)) {
          setRecentlyAdded(resRecent.data.data);
        }

        setIsLoading(false);
      } catch (error) {
        console.error("Error fetching data:", error);
        setIsLoading(false);
      }
    };

    fetchData();
  }, [token]);

  const handlePrev = () => {
    if (swiperRef.current && !popularSwiperState.isBeginning) {
      swiperRef.current.slidePrev();
    }
  };

  const handleNext = () => {
    if (swiperRef.current && !popularSwiperState.isEnd) {
      swiperRef.current.slideNext();
    }
  };

  const updatePopularNavigationState = (swiper) => {
    setPopularSwiperState({
      isBeginning: swiper.isBeginning,
      isEnd: swiper.isEnd,
    });
  };

  const handlePrevRecommended = () => {
    if (recommendedSwiperRef.current && !recommendedSwiperState.isBeginning) {
      recommendedSwiperRef.current.slidePrev();
    }
  };

  const handleNextRecommended = () => {
    if (recommendedSwiperRef.current && !recommendedSwiperState.isEnd) {
      recommendedSwiperRef.current.slideNext();
    }
  };

  const updateRecommendedNavigationState = (swiper) => {
    setRecommendedSwiperState({
      isBeginning: swiper.isBeginning,
      isEnd: swiper.isEnd,
    });
  };

  const handlePrevRecently = () => {
    if (recentlySwiperRef.current && !recentlySwiperState.isBeginning) {
      recentlySwiperRef.current.slidePrev();
    }
  };

  const handleNextRecently = () => {
    if (recentlySwiperRef.current && !recentlySwiperState.isEnd) {
      recentlySwiperRef.current.slideNext();
    }
  };

  const updateRecentlyNavigationState = (swiper) => {
    setRecentlySwiperState({
      isBeginning: swiper.isBeginning,
      isEnd: swiper.isEnd,
    });
  };

  if (isLoading) {
    return (
      <div className="wrapper flexCenter" style={{ height: "60vh" }}>
        <PuffLoader height="80" width="80" radius={1} color="#4066ff" />
      </div>
    );
  }

  return (
    <div id="residencies" className="r-wrapper">
      <div className="paddings innerWidth r-container">
        {/* Popular Residencies */}
        <div className="flexColStart r-head">
          <span className="orangeText">Best Choices</span>
          <span className="primaryText">Popular Residencies</span>
        </div>

        <Swiper
          onSwiper={(swiper) => {
            swiperRef.current = swiper;
            updatePopularNavigationState(swiper);
          }}
          onSlideChange={(swiper) => updatePopularNavigationState(swiper)}
          slidesPerView={1}
          spaceBetween={30}
          grabCursor={true}
          breakpoints={{
            480: { slidesPerView: 1 },
            768: { slidesPerView: 2 },
            1024: { slidesPerView: 3 },
          }}
        >
          <div className="flexCenter r-buttons">
            <button
              onClick={handlePrev}
              className={`r-prevButton ${popularSwiperState.isBeginning ? "disabled" : ""}`}
              disabled={popularSwiperState.isBeginning}
            >
              &lt;
            </button>
            <button
              onClick={handleNext}
              className={`r-nextButton ${popularSwiperState.isEnd ? "disabled" : ""}`}
              disabled={popularSwiperState.isEnd}
            >
              &gt;
            </button>
          </div>

          {data.map((card, i) => (
            <SwiperSlide key={i}>
              <PropertyCard card={card} />
            </SwiperSlide>
          ))}
        </Swiper>

        {/* Recommended Properties */}
        {recommended.length > 0 && (
          <div className="recommended-wrapper">
            <div className="flexColStart r-head" style={{ marginTop: "3rem" }}>
              <span className="orangeText">Tailored For You</span>
              <span className="primaryText">Recommended Properties</span>
            </div>

            <Swiper
              onSwiper={(swiper) => {
                recommendedSwiperRef.current = swiper;
                updateRecommendedNavigationState(swiper);
              }}
              onSlideChange={(swiper) => updateRecommendedNavigationState(swiper)}
              slidesPerView={1}
              spaceBetween={30}
              grabCursor={true}
              breakpoints={{
                480: { slidesPerView: 1 },
                768: { slidesPerView: 2 },
                1024: { slidesPerView: 3 },
              }}
            >
              <div className="flexCenter r-buttons">
                <button
                  onClick={handlePrevRecommended}
                  className={`r-prevButton ${recommendedSwiperState.isBeginning ? "disabled" : ""}`}
                  disabled={recommendedSwiperState.isBeginning}
                >
                  &lt;
                </button>
                <button
                  onClick={handleNextRecommended}
                  className={`r-nextButton ${recommendedSwiperState.isEnd ? "disabled" : ""}`}
                  disabled={recommendedSwiperState.isEnd}
                >
                  &gt;
                </button>
              </div>

              {recommended.map((card) => (
                <SwiperSlide key={card._id}>
                  <PropertyCard card={card} />
                </SwiperSlide>
              ))}
            </Swiper>
          </div>
        )}

        {/* Recently Added Properties */}
        {recentlyAdded.length > 0 && (
          <div className="recently-wrapper">
            <div className="flexColStart r-head" style={{ marginTop: "3rem" }}>
              <span className="orangeText">Fresh Listings</span>
              <span className="primaryText">Recently Added</span>
            </div>

            <Swiper
              onSwiper={(swiper) => {
                recentlySwiperRef.current = swiper;
                updateRecentlyNavigationState(swiper);
              }}
              onSlideChange={(swiper) => updateRecentlyNavigationState(swiper)}
              slidesPerView={1}
              spaceBetween={30}
              grabCursor={true}
              breakpoints={{
                480: { slidesPerView: 1 },
                768: { slidesPerView: 2 },
                1024: { slidesPerView: 3 },
              }}
            >
              <div className="flexCenter r-buttons">
                <button
                  onClick={handlePrevRecently}
                  className={`r-prevButton ${recentlySwiperState.isBeginning ? "disabled" : ""}`}
                  disabled={recentlySwiperState.isBeginning}
                >
                  &lt;
                </button>
                <button
                  onClick={handleNextRecently}
                  className={`r-nextButton ${recentlySwiperState.isEnd ? "disabled" : ""}`}
                  disabled={recentlySwiperState.isEnd}A
                >
                  &gt;  
                </button>
              </div>

              {recentlyAdded.map((card) => (
                <SwiperSlide key={card._id}>
                  <PropertyCard card={card} />
                </SwiperSlide>
              ))}
            </Swiper>
          </div>
        )}
      </div>
    </div>
  );
};

export default Residencies;
