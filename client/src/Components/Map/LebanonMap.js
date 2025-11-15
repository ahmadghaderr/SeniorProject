import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { useParams } from 'react-router-dom';
import 'leaflet/dist/leaflet.css';

const DefaultIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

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
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconSize: [30, 30],
  iconAnchor: [15, 30],
  popupAnchor: [0, -30],
});

const lebanonBounds = L.latLngBounds(
  L.latLng(33.0, 35.0),
  L.latLng(34.8, 36.6)
);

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

const cityCoordinates = {
  north: [
    { name: "Akkar", coordinates: [34.5500, 36.0667] },
    { name: "Batroun", coordinates: [34.2550, 35.6586] },
    { name: "Bsharri", coordinates: [34.2500, 36.0000] },
    { name: "Chekka", coordinates: [34.2500, 35.6500] },
    { name: "Fnaideq", coordinates: [34.6000, 36.1000] },
    { name: "Halba", coordinates: [34.5444, 36.0583] },
    { name: "Jbeil", coordinates: [34.1230, 35.6519] },
    { name: "Koura", coordinates: [34.3500, 35.8000] },
    { name: "Minieh-Denniyeh", coordinates: [34.4500, 36.0000] },
    { name: "Qoubaiyat", coordinates: [34.5667, 36.2667] },
    { name: "Tripoli", coordinates: [34.4333, 35.8333] },
    { name: "Zgharta", coordinates: [34.4000, 35.9000] }
  ],
  mountLebanon: [
    { name: "Aaramoun", coordinates: [33.7500, 35.5000] },
    { name: "Aley", coordinates: [33.8000, 35.6000] },
    { name: "Baabda", coordinates: [33.8333, 35.5333] },
    { name: "Bchamoun", coordinates: [33.7500, 35.5000] },
    { name: "Bikfaya", coordinates: [33.9000, 35.6833] },
    { name: "Chouf", coordinates: [33.7000, 35.6000] },
    { name: "Choueifat", coordinates: [33.7500, 35.5000] },
    { name: "Dbayeh", coordinates: [33.9333, 35.5833] },
    { name: "Deir Koubel", coordinates: [33.8000, 35.5000] },
    { name: "Feytroun", coordinates: [33.9667, 35.7500] },
    { name: "Hazmieh", coordinates: [33.8667, 35.5333] },
    { name: "Jbeil (Byblos)", coordinates: [34.1230, 35.6519] },
    { name: "Jounieh", coordinates: [33.9833, 35.6333] },
    { name: "Kaslik", coordinates: [33.9833, 35.6333] },
    { name: "Mar Moussa", coordinates: [33.9000, 35.7000] },
    { name: "Sin El Fil", coordinates: [33.8667, 35.5333] },
    { name: "Zahle", coordinates: [33.8500, 35.9000] }
  ],
  southLebanon: [
    { name: "Ansar", coordinates: [33.3956, 35.4633] },
    { name: "Bint Jbeil", coordinates: [33.2061, 35.4367] },
    { name: "Hasbaya", coordinates: [33.3841, 35.5066] },
    { name: "Joub Jannine", coordinates: [33.8000, 35.6000] },
    { name: "Khiam", coordinates: [33.2675, 35.4186] },
    { name: "Nabatieh", coordinates: [33.3797, 35.4936] },
    { name: "Sidon", coordinates: [33.5567, 35.3817] },
    { name: "Tyre", coordinates: [33.2700, 35.2000] }
  ],
  bekaa: [
    { name: "Baalbek", coordinates: [34.0042, 36.2000] },
    { name: "Chtaura", coordinates: [33.7667, 36.0833] },
    { name: "Hermel", coordinates: [34.4700, 36.5667] },
    { name: "Joub Jannine", coordinates: [33.8000, 35.6000] },
    { name: "Kfarmishki", coordinates: [33.8333, 36.2500] },
    { name: "Zahle", coordinates: [33.8500, 35.9000] }
  ],
  beirut: [
    { name: "Achrafieh", coordinates: [33.8889, 35.5256] },
    { name: "Badaro", coordinates: [33.8867, 35.5172] },
    { name: "Basta", coordinates: [33.8833, 35.5186] },
    { name: "Bourj Hammoud", coordinates: [33.8833, 35.5547] },
    { name: "Corniche el Mazraa", coordinates: [33.8875, 35.5200] },
    { name: "Gemayzeh", coordinates: [33.8833, 35.5167] },
    { name: "Hamra", coordinates: [33.8861, 35.4975] },
    { name: "Mar Mikhael", coordinates: [33.8833, 35.5222] },
    { name: "Achrafieh", coordinates: [33.8889, 35.5256] },
    { name: "Raouche", coordinates: [33.8944, 35.4958] },
    { name: "Tariq el-Jdideh", coordinates: [33.8967, 35.5167] },
    { name: "Zaitunay Bay", coordinates: [33.9000, 35.5000] }
  ]
};

function LebanonMap() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedType, setSelectedType] = useState('all');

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
    const fetchProperties = async () => {
      try {
        const response = await fetch('http://localhost:3000/properties');
        if (!response.ok) throw new Error('Failed to fetch properties');
        const { data } = await response.json();
        
        if (!Array.isArray(data)) throw new Error('Invalid data format from API');

        const processed = data.map(property => {
          let coordinates = null;
          let displayLocation = '';

          const addressCoords = parseCoordinatesFromAddress(property.address);
          if (addressCoords) {
            coordinates = addressCoords;
            displayLocation = property.address;
          } else {
            const cityKey = property.city?.toLowerCase().replace(/\s+/g, '');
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
              displayLocation = property.city || 'Unknown';
            }
          }

          const latlng = L.latLng(coordinates[0], coordinates[1]);
          const withinBounds = lebanonBounds.contains(latlng);

          return {
            ...property,
            coordinates,
            displayLocation,
            withinBounds
          };
        });

        setProperties(processed.filter(p => p.withinBounds));
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProperties();
  }, []);

  const filteredProperties = properties.filter(property => {
    if (selectedType === 'all') return true;
    return property.propertyType.toLowerCase() === selectedType.toLowerCase();
  });

  const handleMapReady = (map) => {
    map.setMaxBounds(lebanonBounds);
    map.on('drag', () => {
      map.panInsideBounds(lebanonBounds, { animate: false });
    });
  };

  const getPropertyById = async (id) => {
    try {
      const response = await fetch(`http://localhost:3000/properties/${id}`);
      if (!response.ok) throw new Error('Failed to fetch property');
      const { data } = await response.json();
      return data;
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <div className="loading">Loading properties...</div>;
  if (error) return <div className="error">Error: {error}</div>;
  if (properties.length === 0) return <div>No properties found</div>;

  return (
    <div style={{ height: '100vh', width: '100%', padding: '20px' }}>
      <h2>Lebanon Property Map</h2>
      <div>
        <label htmlFor="property-type">Choose Property Type:</label>
        <select
          id="property-type"
          value={selectedType}
          onChange={(e) => setSelectedType(e.target.value)}
        >
          <option value="all">All</option>
          <option value="house">House</option>
          <option value="apartment">Apartment</option>
          <option value="land">Land</option>
        </select>
      </div>
      <div style={{ height: '600px', width: '100%', position: 'relative' }}>
        <MapContainer
          center={[33.8547, 35.8623]}
          zoom={8}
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
          {filteredProperties.map(property => (
            <Marker 
              key={property._id} 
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
                  <button
                    onClick={async () => {
                      const propertyDetails = await getPropertyById(property._id);
                      console.log(propertyDetails);
                    }}
                  >
                    View Details
                  </button>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
    </div>
  );
}

export default LebanonMap;