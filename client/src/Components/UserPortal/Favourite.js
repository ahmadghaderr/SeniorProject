import React, { useEffect, useState } from "react";
import { useUserDetail } from '../UserPortal/UserDetailContext';
import PropertyCard from "../PropertyCard/PropertyCard";
import axios from "axios";
import './Favourite.css'; 

const Favourites = () => {
  const { favourites, setFavourites } = useUserDetail();
  const [favoriteProperties, setFavoriteProperties] = useState([]);
  const token = localStorage.getItem("token");

  useEffect(() => {
    const fetchFavorites = async () => {
      if (!token) return;

      try {
        const response = await axios.get("http://localhost:3000/favorites", {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (response.data.success) {
          setFavoriteProperties(response.data.favorites);
          setFavourites(response.data.favorites.map((prop) => prop._id));
        }
      } catch (error) {
        console.error("Error fetching favorite properties:", error);
      }
    };

    fetchFavorites();
  }, [token, setFavourites]);

  return (
    <div className="wrapper">
      {favoriteProperties.length > 0 ? (
        <div className="properties">
          {favoriteProperties.map((property) => (
            <div className="property-cardd" key={property._id}>
              <PropertyCard card={property} />
            </div>
          ))}
        </div>
      ) : (
        <div className="no-favorites">No favorite properties found.</div>
      )}
    </div>
  );
};

export default Favourites;
