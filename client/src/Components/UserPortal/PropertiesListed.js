import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./PropertiesListed.css";

const PropertiesListed = () => {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUserProperties = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          setError("No token found. Please log in.");
          setLoading(false);
          return;
        }

        const decodedToken = JSON.parse(atob(token.split(".")[1]));
        const userId = decodedToken.id || decodedToken._id || decodedToken.userId;

        const response = await axios.get("http://localhost:3000/properties", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (response.data.success) {
          const allProperties = response.data.data || [];
          const userProperties = allProperties.filter(
            (property) => property.sellerID._id === userId
          );
          setProperties(userProperties);
        } else {
          setError("Failed to fetch user properties.");
        }
      } catch {
        setError("An error occurred while fetching properties.");
      } finally {
        setLoading(false);
      }
    };

    fetchUserProperties();
  }, []);

  const handleEdit = (e, propertyId) => {
    e.stopPropagation();
    navigate(`/UserEditProperty/${propertyId}`);
  };

  const handleDelete = async (e, propertyId) => {
    e.stopPropagation();
    const confirmDelete = window.confirm("Are you sure you want to delete this property?");
    if (!confirmDelete) return;

    try {
      const token = localStorage.getItem("token");
      const response = await axios.delete(`http://localhost:3000/properties/${propertyId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.data.success) {
        setProperties((prev) => prev.filter((prop) => prop._id !== propertyId));
      } else {
        alert("Failed to delete property.");
      }
    } catch {
      alert("An error occurred while deleting the property.");
    }
  };

  return (
    <div className="properties-container">
      <h2>Your Listings</h2>

      {loading ? (
        <p>Loading...</p>
      ) : error ? (
        <p>{error}</p>
      ) : properties.length > 0 ? (
        <div className="properties-grid">
          {properties.map((property) => {
            const propertyImage = (() => {
              if (property.coverImage) {
                return `http://localhost:3000/${property.coverImage.replace(/\\/g, "/")}`;
              } else if (Array.isArray(property.images) && property.images.length > 0 && property.images[0]) {
                return `http://localhost:3000/${property.images[0].replace(/\\/g, "/")}`;
              } else {
                return "/default-image.jpg";
              }
            })();

            return (
              <div
                key={property._id}
                className="property-card"
                onClick={() => navigate(`/property/${property._id}`)}
              >
                <img
                  src={propertyImage}
                  alt={property.propertyName}
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = "/default-image.jpg";
                  }}
                  className="property-image"
                />
                <div className="property-content">
                  <h3 className="property-title">{property.propertyName}</h3>
                  <p className="property-location">
                    {[property.city, property.state].filter(Boolean).join(", ")}
                  </p>
                  <div className="property-price">
                    <span className="currency-sign">$</span>
                    <span className="price">{property.price?.toLocaleString()}</span>
                  </div>
                  {property.propertyType !== "land" && (
                    <div className="property-details">
                      <span>{property.bedrooms} Beds</span>
                      <span>{property.bathrooms} Baths</span>
                    </div>
                  )}
                  {property.approvalStatus === "rejected" && (
                    <p className="rejection-reason">
                      <strong>Rejection Reason:</strong> {property.rejectionReason}
                    </p>
                  )}
                  <div className="property-actions">
                    <button onClick={(e) => handleEdit(e, property._id)}>Edit</button>
                    <button onClick={(e) => handleDelete(e, property._id)}>Delete</button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <p className="no-available-property">You have no properties listed yet.</p>
      )}
    </div>
  );
};

export default PropertiesListed;
