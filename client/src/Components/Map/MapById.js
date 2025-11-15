import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { useParams } from 'react-router-dom';
import 'leaflet/dist/leaflet.css';

// Default icon
const DefaultIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

// Custom icons
const houseIcon = new L.Icon({
  iconUrl: 'https://cdn-icons-png.flaticon.com/512/25/25613.png',
  iconSize: [30, 30],
  iconAnchor: [15, 30],
  popupAnchor: [0, -30],
});

const apartmentIcon = new L.Icon({
  iconUrl: 'https://cdn-icons-png.flaticon.com/512/619/619153.png',
  iconSize: [30, 30],
  iconAnchor: [15, 30],
  popupAnchor: [0, -30],
});

const landIcon = new L.Icon({
  iconUrl: 'https://cdn-icons-png.flaticon.com/512/484/484167.png',
  iconSize: [30, 30],
  iconAnchor: [15, 30],
  popupAnchor: [0, -30],
});

const lebanonBounds = L.latLngBounds(
  L.latLng(33.0, 35.0),
  L.latLng(34.8, 36.6)
);

function LebanonMapSingleProperty() {
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { id } = useParams();

  // Moved cityCoordinates inside the component
  const cityCoordinates = {
    north: [
      { name: "Akkar", coordinates: [34.5500, 36.0667] },
      // ... rest of your city coordinates
    ],
    // ... other regions
  };

  // Icon selector function
  const getIconByType = (type) => {
    switch (type?.toLowerCase()) {
      case 'house':
        return houseIcon;
      case 'apartment':
        return apartmentIcon;
      case 'land':
        return landIcon;
      default:
        return DefaultIcon;
    }
  };

  function parseCoordinatesFromAddress(address) {
    if (!address) return null;
    const match = address.match(/^([0-9.-]+),\s*([0-9.-]+)$/);
    if (!match) return null;
    const lat = parseFloat(match[1]);
    const lng = parseFloat(match[2]);
    if (isNaN(lat) || isNaN(lng)) return null;
    return [lat, lng];
  }

  useEffect(() => {
    const fetchProperty = async () => {
      try {
        const response = await fetch(`http://localhost:3000/properties/${id}`);
        if (!response.ok) throw new Error('Failed to fetch property');
        const { data } = await response.json();
        
        let coordinates = null;
        let displayLocation = '';

        const addressCoords = parseCoordinatesFromAddress(data.address);
        if (addressCoords) {
          coordinates = addressCoords;
          displayLocation = data.address;
        } else {
          const cityKey = data.city?.toLowerCase().replace(/\s+/g, '');
          let foundCity = null;
          
          for (const region in cityCoordinates) {
            foundCity = cityCoordinates[region].find(c => 
              c.name.toLowerCase().includes(cityKey) || 
              cityKey.includes(c.name.toLowerCase())
            );
            if (foundCity) break;
          }

          if (foundCity) {
            coordinates = foundCity.coordinates;
            displayLocation = foundCity.name;
          } else {
            coordinates = [33.8547, 35.8623];
            displayLocation = data.city || 'Unknown';
          }
        }

        const latlng = L.latLng(coordinates[0], coordinates[1]);
        const withinBounds = lebanonBounds.contains(latlng);

        if (!withinBounds) {
          throw new Error('Property location is outside Lebanon bounds');
        }

        setProperty({
          ...data,
          coordinates,
          displayLocation
        });
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProperty();
  }, [id]);

  const handleMapReady = (map) => {
    map.setMaxBounds(lebanonBounds);
    map.on('drag', () => {
      map.panInsideBounds(lebanonBounds, { animate: false });
    });
  };

  if (loading) return <div className="loading">Loading property...</div>;
  if (error) return <div className="error">Error: {error}</div>;
  if (!property) return <div>No property found</div>;

  return (
    <div style={{ height: '100vh', width: '100%', padding: '20px' }}>
      <h2>Property Details</h2>
      <div style={{ height: '600px', width: '100%', position: 'relative' }}>
        <MapContainer
          center={property.coordinates}
          zoom={12}
          minZoom={8}
          maxBounds={lebanonBounds}
          style={{ height: '100%', width: '100%' }}
          whenReady={(map) => handleMapReady(map.target)}
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            noWrap={true}
          />
          <Marker 
            position={property.coordinates}
            icon={getIconByType(property.propertyType)}
          >
            <Popup>
              <div style={{ minWidth: '200px' }}>
                <h3 style={{ marginTop: 0 }}>{property.propertyName}</h3>
                <p><strong>Type:</strong> {property.propertyType}</p>
                <p><strong>Location:</strong> {property.displayLocation}</p>
                <p><strong>Price:</strong> ${property.price}</p>
                <p>{property.propertyDescription}</p>
                {property.tourLink && (
                  <a href={property.tourLink} target="_blank" rel="noopener noreferrer">
                    Virtual Tour
                  </a>
                )}
              </div>
            </Popup>
          </Marker>
        </MapContainer>
      </div>
    </div>
  );
}

export default LebanonMapSingleProperty;