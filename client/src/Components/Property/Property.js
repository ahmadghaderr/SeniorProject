import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { PuffLoader } from "react-spinners";
import { FaHeart, FaRegHeart } from "react-icons/fa";
import { useUserDetail } from "../UserPortal/UserDetailContext";
import axios from "axios";
import "./Property.css";

const virtualTourMap = {
  "682401fc28e3729314325dbb": "/VRViewer",
  "6824027828e3729314325dc3": "/VRViewer2",
  "6824056272090d769cee12c3": "/VRViewer3",
};

const Property = () => {
  const { id } = useParams();
  const { favourites, toggleFavorite } = useUserDetail();
  const [property, setProperty] = useState(null);
  const [sellerContact, setSellerContact] = useState({ email: "N/A", phone: "N/A" });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isLoggedIn, setIsLoggedIn] = useState(true);
  const [localFavorites, setLocalFavorites] = useState(new Set(favourites));
  const navigate = useNavigate();

  useEffect(() => {
    setLocalFavorites(new Set(favourites));
  }, [favourites]);

  const getImageUrl = (path) => {
    if (!path) return "/default-image.jpg";
    if (Array.isArray(path)) path = path[0];
    if (path.startsWith("http")) return path;
    const cleanPath = path.replace(/\\/g, "/").replace(/^\/+/g, "");
    return `http://localhost:3000/${cleanPath}`;
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token && id) {
      setIsLoggedIn(false);
      setIsLoading(false);
      return;
    }
    const fetchProperty = async () => {
      setIsLoading(true);
      setError(null);
      try {
        if (id) {
          const res = await axios.get(`http://localhost:3000/properties/${id}`);
          const fetched = res.data?.data || res.data;
          if (fetched?.approvalStatus === "accepted") {
            setProperty(fetched);
          } else {
            setProperty(null);
          }
        } else {
          const res = await axios.get("http://localhost:3000/properties");
          const accepted = res.data?.data?.filter((p) => p.approvalStatus === "accepted") || [];
          setProperty(accepted);
        }
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load property");
      } finally {
        setIsLoading(false);
      }
    };
    fetchProperty();
  }, [id]);

  useEffect(() => {
    const fetchSellerContact = async () => {
      if (property?.sellerID?._id) {
        try {
          const res = await axios.get(
            `http://localhost:3000/admin/get-user-by-id/${property.sellerID._id}`,
            { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
          );
          setSellerContact({
            email: res.data.data?.email || "N/A",
            phone: res.data.data?.phone || "N/A",
          });
        } catch {
          setSellerContact({ email: "N/A", phone: "N/A" });
        }
      }
    };
    if (id && property?.sellerID) {
      fetchSellerContact();
    }
  }, [property]);

  const handleFavoriteClick = async (e, propertyId) => {
    e.stopPropagation();
    const newFavorites = new Set(localFavorites);
    if (newFavorites.has(propertyId)) {
      newFavorites.delete(propertyId);
    } else {
      newFavorites.add(propertyId);
    }
    setLocalFavorites(newFavorites);
    try {
      await toggleFavorite(propertyId);
    } catch {
      setLocalFavorites(new Set(favourites));
    }
  };

  const goToNextImage = () => {
    if (property?.images?.length > 1) {
      setCurrentImageIndex((i) => (i + 1) % property.images.length);
    }
  };

  const goToPreviousImage = () => {
    if (property?.images?.length > 1) {
      setCurrentImageIndex((i) => (i - 1 + property.images.length) % property.images.length);
    }
  };

  const handlePropertyClick = (propId) => {
    if (!isLoggedIn) {
      alert("You must be logged in to view property details.");
    } else {
      navigate(`/property/${propId}`);
    }
  };

  const handleLocationClick = (propertyId) => {
    navigate(`/map/${propertyId}`);
  };

  if (!isLoggedIn && id) {
    return (
      <div className="wrapperr">
        <div className="flexColCenter paddings innerWidth properties-containerr">
          <h1>Your Property Details</h1>
          <h2 className="no-favorites">You must be logged in to view property details.</h2>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="wrapper flexCenter" style={{ height: "60vh" }}>
        <PuffLoader color="#4066ff" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="wrapper flexCenter" style={{ height: "60vh" }}>
        <p className="error-message">{error}</p>
      </div>
    );
  }

  if (!property || (Array.isArray(property) && property.length === 0)) {
    return (
      <div className="wrapper flexCenter" style={{ height: "60vh" }}>
        <p>No approved properties available</p>
      </div>
    );
  }

  if (id) {
    const currentImage = getImageUrl(
      property.images?.[currentImageIndex] || property.coverImage || property.image
    );
    return (
      <div className="property-detail-container">
        <div className="property-detail">
          <div className="property-detail-header">
            <h2>{property.propertyName || property.title || "Untitled Property"}</h2>
            <span
              className="heart-icon"
              onClick={(e) => handleFavoriteClick(e, property._id || property.id)}
              style={{ cursor: "pointer", marginLeft: "10px" }}
            >
              {localFavorites.has(property._id || property.id) ? (
                <FaHeart color="#ff5a5f" size={24} />
              ) : (
                <FaRegHeart color="gray" size={24} />
              )}
            </span>
          </div>

          <div className="image-gallery">
            <img
              src={currentImage}
              alt={property.propertyName || property.title}
              onError={(e) => {
                if (e.target.src !== window.location.origin + "/default-image.jpg") {
                  e.target.src = "/default-image.jpg";
                }
              }}
            />
            {property.images?.length > 1 && (
              <>
                <button className="nav-button prev" onClick={goToPreviousImage}>
                  &lt;
                </button>
                <button className="nav-button next" onClick={goToNextImage}>
                  &gt;
                </button>
                <div className="image-indicators">
                  {property.images.map((_, index) => (
                    <span
                      key={index}
                      className={`indicator ${index === currentImageIndex ? "active" : ""}`}
                      onClick={() => setCurrentImageIndex(index)}
                    />
                  ))}
                </div>
              </>
            )}
          </div>

          <div className="property-features">
            {property.propertyType !== "land" && (
              <>
                <div className="feature">
                  <span className="feature-value">{property.bedrooms || "N/A"}</span>
                  <span className="feature-label">Bedrooms</span>
                </div>
                <div className="feature">
                  <span className="feature-value">{property.bathrooms || "N/A"}</span>
                  <span className="feature-label">Bathrooms</span>
                </div>
              </>
            )}
            <div className="feature">
              <span className="feature-value">{property.garage ? "Yes" : "No"}</span>
              <span className="feature-label">Garage</span>
            </div>
            <div className="feature">
              <span className="feature-value">{property.propertySize || "N/A"}</span>
              <span className="feature-label">m²</span>
            </div>
          </div>

          <div className="property-type">
            <h3>Type</h3>
            <p>{property.propertyType || "N/A"}</p>
          </div>

          <div className="property-description">
            <h3>Description</h3>
            <p>{property.propertyDescription || "No description available"}</p>
          </div>

          <div className="property-contact">
            <h3>Contact Seller</h3>
            <p>Email: {sellerContact.email}</p>
            <p>Phone: {sellerContact.phone}</p>
          </div>

          <div className="property-location-details">
            <h3>Location</h3>
            <p onClick={() => handleLocationClick(id)} style={{ color: "blue", cursor: "pointer" }}>
              {property.city}, {property.state}
            </p>
          </div>

          <div className="property-pricee">
            <h3>Price</h3>
            <p>${property.price?.toLocaleString() || "N/A"}</p>
          </div>

          <div className="property-status">
            <h3>Status</h3>
            <p>{property.status || "N/A"}</p>
          </div>

          <div className="property-tour">
            <h3>Virtual Tour</h3>
            {virtualTourMap[property._id] ? (
              <Link
                to={virtualTourMap[property._id]}
                className="tour-link"
                style={{ color: "blue", cursor: "pointer" }}
              >
                View Virtual Tour
              </Link>
            ) : (
              <p>No virtual tour available</p>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="property-list-container">
      {Array.isArray(property) &&
        property.map((prop) => {
          const previewImage = getImageUrl(prop.images?.[0] || prop.coverImage || prop.image);
          return (
            <div key={prop._id} className="r-card" onClick={() => handlePropertyClick(prop._id)}>
              <span className="heart-icon" onClick={(e) => handleFavoriteClick(e, prop._id)}>
                {localFavorites.has(prop._id) ? (
                  <FaHeart color="#ff5a5f" size={20} />
                ) : (
                  <FaRegHeart color="white" size={20} />
                )}
              </span>
              <img
                src={previewImage}
                alt={prop.propertyName}
                className="property-image"
                onError={(e) => {
                  if (e.target.src !== window.location.origin + "/default-image.jpg") {
                    e.target.src = "/default-image.jpg";
                  }
                }}
              />
              <div className="card-content">
                <h3 className="property-card-title">{prop.propertyName || "Untitled Property"}</h3>
                <div className="property-details-line">
                  {prop.propertyType !== "land" && (
                    <>
                      <span className="property-detail">{prop.bedrooms} Bed</span>
                      <span className="property-detail">{prop.bathrooms} Bath</span>
                    </>
                  )}
                  {prop.propertySize && (
                    <span className="property-detail">{prop.propertySize} m²</span>
                  )}
                </div>
                <p className="property-location">
                  {[prop.state, prop.city].filter(Boolean).join(", ")}
                </p>
                <div className="price-container">
                  <span className="dollar-sign">$</span>
                  <span className="price">{prop.price?.toLocaleString() || "N/A"}</span>
                </div>
               
              </div>
            </div>
          );
        })}
    </div>
  );
};

export default Property;
