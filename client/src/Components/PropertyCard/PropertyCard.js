import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FaHeart, FaRegHeart } from "react-icons/fa";
import axios from "axios";
import { useUserDetail } from '../UserPortal/UserDetailContext';
import "./PropertyCard.css";

const PropertyCard = ({ card }) => {
  const { favourites, setFavourites } = useUserDetail();
  const navigate = useNavigate();
  const propertyId = card._id || card.id;
  const [localIsFavorite, setLocalIsFavorite] = useState(favourites.includes(propertyId));
  const [loading, setLoading] = useState(false);

  const token = localStorage.getItem("token");

  useEffect(() => {
    setLocalIsFavorite(favourites.includes(propertyId));
  }, [favourites, propertyId]);

  if (card.approvalStatus !== "accepted") return null;

  const handleCardClick = () => {
    navigate(`/property/${propertyId}`);
  };

  const handleHeartClick = async (e) => {
    e.stopPropagation();
    
    if (!token) {
      alert("Please login to add favorites");
      return;
    }

    if (loading) return;
    
    const newFavoriteState = !localIsFavorite;
    setLocalIsFavorite(newFavoriteState);
    setLoading(true);

    try {
      const url = `http://localhost:3000/favorites/${propertyId}`;
      
      if (newFavoriteState) {
        await axios.post(url, null, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setFavourites(prev => [...prev, propertyId]);
      } else {
        await axios.delete(url, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setFavourites(prev => prev.filter(id => id !== propertyId));
      }
    } catch (err) {
      console.error("Favorite toggle error:", err);
      setLocalIsFavorite(!newFavoriteState);
    } finally {
      setLoading(false);
    }
  };

  const propertyImage = (() => {
    if (card.coverImage) {
      return `http://localhost:3000/${card.coverImage.replace(/\\/g, '/')}`;
    } else if (Array.isArray(card.images) && card.images.length > 0) {
      return `http://localhost:3000/${card.images[0].replace(/\\/g, '/')}`;
    }
    return "/default-image.jpg";
  })();

  return (
    <div className="card-container">
      <div className="r-card" onClick={handleCardClick}>
        <img
          src={propertyImage}
          alt={card.propertyName || card.title}
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = "/default-image.jpg";
          }}
        />
        <span 
          className={`heart-icon ${loading ? 'heart-loading' : ''}`} 
          onClick={handleHeartClick}
          title={localIsFavorite ? "Remove from favorites" : "Add to favorites"}
        >
          {localIsFavorite ? (
            <FaHeart color="#ff5a5f" size={20} />
          ) : (
            <FaRegHeart color="white" size={20} />
          )}
        </span>
        <div className="card-content">
          <h3 className="property-card-title">{card.propertyName || card.title}</h3>
          <div className="property-details-line">
            {card.propertyType !== "land" && (
              <>
                <span className="property-detail">{card.bedrooms} Bed</span>
                <span className="property-detail">{card.bathrooms} Bath</span>
              </>
            )}
            {card.propertySize && (
              <span className="property-detail">{card.propertySize} m²</span>
            )}
          </div>
          <p className="property-location">
            {[card.state, card.city].filter(Boolean).join(", ")}
            
          </p>
          <div className="price-container">
            <span className="dollar-sign">$</span>
            <span className="price">{card.price?.toLocaleString()}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PropertyCard;
