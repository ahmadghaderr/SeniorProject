import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import PropertyCard from "../PropertyCard/PropertyCard";
import axios from "axios";
import { PuffLoader } from "react-spinners";
import './SearchResult.css';

const SearchResult = () => {
  const location = useLocation();
  const { filters } = location.state || {};
  const [filteredProperties, setFilteredProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchProperties = async () => {
      try {
        setLoading(true);
        const response = await axios.get("http://localhost:3000/properties/");
        const allProperties = response.data?.data || [];

        const filtered = allProperties.filter((property) => {
          const matchesType = filters?.propertyType
            ? property.propertyType?.toLowerCase() === filters.propertyType.toLowerCase()
            : true;

          const matchesCity = filters?.city
            ? property.city?.toLowerCase() === filters.city.toLowerCase()
            : true;

          const matchesSize = filters?.propertySize
            ? Number(property.propertySize) === Number(filters.propertySize)
            : true;

          const matchesGarage = filters?.garage !== undefined
            ? property.garage === (filters.garage === "true" || filters.garage === true)
            : true;

          const matchesBedrooms = filters?.bedrooms
            ? Number(property.bedrooms) === Number(filters.bedrooms)
            : true;

          const matchesBathrooms = filters?.bathrooms
            ? Number(property.bathrooms) === Number(filters.bathrooms)
            : true;

          const matchesMinPrice = filters?.minPrice
            ? property.price >= Number(filters.minPrice)
            : true;

          const matchesMaxPrice = filters?.maxPrice
            ? property.price <= Number(filters.maxPrice)
            : true;

          return (
            matchesType &&
            matchesCity &&
            matchesSize &&
            matchesGarage &&
            matchesBedrooms &&
            matchesBathrooms &&
            matchesMinPrice &&
            matchesMaxPrice
          );
        });

        setFilteredProperties(filtered);
      } catch (error) {
        console.error("Error fetching properties:", error);
        setError("Failed to load properties. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchProperties();
  }, [filters]);

  if (loading) {
    return (
      <div className="results-loading">
        <PuffLoader height="80" width="80" color="#4066ff" />
      </div>
    );
  }

  if (error) {
    return <div className="results-error">{error}</div>;
  }

  return (
    <div className="results-wrapper">
      <h2 className="results-heading">Search Results</h2>
      <div className="results-grid">
        {filteredProperties.length > 0 ? (
          filteredProperties.map((property) => (
            <PropertyCard
              key={property._id || property.id}
              card={{
                ...property,
                propertySize: property.propertySize,
                coverImage: property.images?.[0],
              }}
            />
          ))
        ) : (
          <div className="results-empty">
            <p>No properties found matching your exact criteria.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchResult;
