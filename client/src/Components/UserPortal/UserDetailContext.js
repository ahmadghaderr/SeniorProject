import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import axios from "axios";

const UserDetailContext = createContext();

export const UserDetailProvider = ({ children }) => {
  const [favourites, setFavourites] = useState([]);

  const loadFavouritesFromServer = useCallback(async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      setFavourites([]);
      return;
    }

    try {
      const response = await axios.get("http://localhost:3000/favorites", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.data.success) {
        setFavourites(response.data.favorites.map((prop) => prop._id || prop.id));
      }
    } catch (error) {
      console.error("Error loading favorites:", error);
    }
  }, []);

  const toggleFavorite = useCallback(async (propertyId) => {
    const token = localStorage.getItem("token");
    if (!token) {
      alert("Please login to manage favorites");
      return false;
    }

    try {
      const url = `http://localhost:3000/favorites/${propertyId}`;
      let response;

      if (favourites.includes(propertyId)) {
        response = await axios.delete(url, {
          headers: { Authorization: `Bearer ${token}` },
        });
      } else {
        response = await axios.post(url, null, {
          headers: { Authorization: `Bearer ${token}` },
        });
      }

      if (response.data.success) {
        await loadFavouritesFromServer();
        return true;
      }
      return false;
    } catch (error) {
      console.error("Error toggling favorite:", error);
      return false;
    }
  }, [favourites, loadFavouritesFromServer]);

  useEffect(() => {
    loadFavouritesFromServer();
  }, [loadFavouritesFromServer]);

  return (
    <UserDetailContext.Provider value={{ 
      favourites, 
      setFavourites, 
      loadFavouritesFromServer,
      toggleFavorite 
    }}>
      {children}
    </UserDetailContext.Provider>
  );
};

export const useUserDetail = () => useContext(UserDetailContext);