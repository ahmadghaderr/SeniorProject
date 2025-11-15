import React, { useEffect, useState } from 'react';
import axios from 'axios';
import PropertyCard from './PropertyCard';

const RecentlyAddedProperties = () => {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchProperties = async () => {
      try {
        const response = await axios.get('/api/properties/recent');
        setProperties(response.data.data);
        setLoading(false);
      } catch (err) {
        setError('Error fetching recently added properties');
        setLoading(false);
      }
    };
    fetchProperties();
  }, []);

  if (loading) {
    return <div>Loading...</div>;
  }

  if (error) {
    return <div>{error}</div>;
  }

  return (
    <div className="recently-added-container">
      <h2>Recently Added Properties</h2>
      <div className="properties-grid">
        {properties.length > 0 ? (
          properties.map(property => (
            <PropertyCard key={property._id} property={property} />
          ))
        ) : (
          <div>No recently added properties available.</div>
        )}
      </div>
    </div>
  );
};

export default RecentlyAddedProperties;
