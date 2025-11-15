import React, { useState, useEffect } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
//  import 'swiper/css';
import 'aframe';
import './VRGallery.css';

const images = [
  { src: '/tt.jpeg', thumb: '/tt.jpeg' },
  { src: '/a1.jpeg', thumb: '/a1.jpeg' },
  { src: '/a2.jpeg', thumb: '/a2.jpeg' },
  { src: '/a3.jpeg', thumb: '/a3.jpeg' },
  { src: '/a4.jpeg', thumb: '/a4.jpeg' },
  { src: '/a5.jpeg', thumb: '/a5.jpeg' },
];

export default function VRGallery() {
  const [currentSrc, setCurrentSrc] = useState(images[0].src);

  useEffect(() => {
  const originalBodyStyle = {
    margin: document.body.style.margin,
    height: document.body.style.height,
  };

  const originalHtmlStyle = {
    height: document.documentElement.style.height,
  };

  // Apply VR-specific styles
  document.body.style.margin = '0';
  document.body.style.height = '100vh';
  document.documentElement.style.height = '100vh';

  // Clean up on unmount
  return () => {
    document.body.style.margin = originalBodyStyle.margin;
    document.body.style.height = originalBodyStyle.height;
    document.documentElement.style.height = originalHtmlStyle.height;
  };
}, []);


  return (
    <div className="vr-container">
      <a-scene
        embedded
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
        }}
      >
        <a-entity rotation="0 0 0">
          <a-animation
            attribute="rotation"
            dur="150000"
            easing="linear"
            fill="forwards"
            to="0 360 0"
            repeat="indefinite"
          ></a-animation>
          <a-sky id="sky" src={currentSrc}></a-sky>
        </a-entity>
      </a-scene>

<div className="swiperr-container">
  <Swiper slidesPerView={5} spaceBetween={20}>
    {images.map((img, index) => (
      <SwiperSlide key={index}>
        <img
          src={img.thumb}
          alt={`Scene ${index + 1}`}
          onClick={() => setCurrentSrc(img.src)}
          style={{
            border:
              currentSrc === img.src
                ? '3px solid #00e0ff'
                : '2px solid white',
          }}
        />
      </SwiperSlide>
    ))}
  </Swiper>
</div>

    </div>
  );
}