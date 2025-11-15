import React, { useEffect, useState } from "react";
import axios from "axios";
import PropertyCard from '../PropertyCard/PropertyCard';

const RecommendedProperties = () => {
  const [recommended, setRecommended] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const token = localStorage.getItem("token");

  useEffect(() => {
    const fetchFavorites = async () => {
      try {
        const favoritesResponse = await axios.get("http://localhost:3000/favorites", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setFavorites(favoritesResponse.data.data);
      } catch (err) {
        console.error("Error fetching favorites:", err);
      }
    };

    const fetchRecommended = async () => {
      if (favorites.length === 0) return;

      try {
        const recommendedResponse = await axios.get("http://localhost:3000/properties/recommended", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setRecommended(recommendedResponse.data.data);
      } catch (err) {
        console.error("Error fetching recommended properties:", err);
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      fetchFavorites();
    }
  }, [token, favorites.length]);

  if (loading) {
    return (
      <div className="loading-wrapper">
        <p>Loading recommended properties...</p>
      </div>
    );
  }

  return (
    <div className="recommended-section">
      <h2>Recommended For You</h2>
      <div className="recommended-grid">
        {recommended.length === 0 ? (
          <p>No recommended properties yet. Add some favorites to see suggestions!</p>
        ) : (
          recommended.map((property) => (
            <PropertyCard key={property._id} card={property} />
          ))
        )}
      </div>
    </div>
  );
};

export default RecommendedProperties;
     