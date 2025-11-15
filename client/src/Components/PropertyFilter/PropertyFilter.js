import React, { useState } from "react";

const lebanonRegions = {
  north: [
    "Akkar", "Batroun", "Bsharri", "Chekka", "Fnaideq", "Halba", "Jbel",
    "Koura", "Minieh-Denniyeh", "Qoubaiyat", "Tripoli", "Zgharta"
  ],
  mountLebanon: [
    "Aaramoun", "Aley", "Baabda", "Bchamoun", "Bikfaya", "Chouf", "Choueifat",
    "Dbayeh", "Deir Koubel", "Feytroun", "Hazmieh", "Jbeil (Byblos)", "Jounieh",
    "Kaslik", "Mar Moussa", "Sin El Fil", "Zahle"
  ],
  beirut: [
    "Achrafieh", "Ain El Mreisseh", "Aishe Bakar", "Aub", "Bachoura", "Clemenceau",
    "Cola", "Corniche El Mazraa", "Geitawi", "Gemayzeh", "Hamra", "Mar Mikhael",
    "Ras Beirut", "Rmeileh", "Salim Salam", "Sodeco", "Tariq el JDide", "Verdun"
  ],
  south: [
    "Al-Bass", "Barashit", "Bint Jbeil", "Bourj al-Shamali", "Chebaa", "Hasbaya",
    "Hebbariye", "Jezzine", "Kfar-Hamam", "Maghdouche", "Nabatieh", "Rmeish",
    "Sidon", "Tyre", "Zahrani"
  ],
  east: [
    "Baalbek", "Bar Elias", "Chtaura", "Deir El Ahmar", "Hermel", "Jeb Jannine",
    "Kaa", "Masyaf", "Rayak", "Riyaq", "Shmustar", "Taanayel", "Zahle"
  ]
};


const PropertyFilter = ({ onSearch }) => {
  const [filters, setFilters] = useState({
    propertyType: "",
    minPrice: "",
    maxPrice: "",
    bedrooms: "",
    bathrooms: "",
    garage: "",
    city: "",
    state: "",
    propertySize: ""
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value,
      ...(name === 'state' && { city: '' }),
      ...(name === 'propertyType' && value === 'land' && {
        bedrooms: '',
        bathrooms: '',
        garage: ''
      })
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log(filters);
    onSearch(filters);
  };

  return (
    <form onSubmit={handleSubmit} className="property-filter-form">
      <div className="form-group">
        <label htmlFor="propertyType">Property Type</label>
        <select
          name="propertyType"
          value={filters.propertyType}
          onChange={handleChange}
        >
          <option value="">Select Type</option>
          <option value="land">Land</option>
          <option value="house">House</option>
          <option value="apartment">Apartment</option>
        </select>
      </div>

      <div className="form-group">
        <label htmlFor="propertySize">Size (m²)</label>
        <input
          type="number"
          name="propertySize"
          value={filters.propertySize}
          onChange={handleChange}
          placeholder="Size"
          min="0"
        />
      </div>

      <div className="form-group">
        <label htmlFor="minPrice">Min Price ($)</label>
        <input
          type="number"
          name="minPrice"
          value={filters.minPrice}
          onChange={handleChange}
          placeholder="Min"
          min="0"
        />
      </div>

      <div className="form-group">
        <label htmlFor="maxPrice">Max Price ($)</label>
        <input
          type="number"
          name="maxPrice"
          value={filters.maxPrice}
          onChange={handleChange}
          placeholder="Max"
          min="0"
        />
      </div>

      {filters.propertyType !== "land" && (
        <>
          <div className="form-group">
            <label htmlFor="bedrooms">Bedrooms</label>
            <input
              type="number"
              name="bedrooms"
              value={filters.bedrooms}
              onChange={handleChange}
              placeholder="0+"
              min="0"
            />
          </div>

          <div className="form-group">
            <label htmlFor="bathrooms">Bathrooms</label>
            <input
              type="number"
              name="bathrooms"
              value={filters.bathrooms}
              onChange={handleChange}
              placeholder="0+"
              min="0"
            />
          </div>

          <div className="form-group">
            <label htmlFor="garage">Garage</label>
            <select
              name="garage"
              value={filters.garage}
              onChange={handleChange}
            >
              <option value="">Any</option>
              <option value="yes">Yes</option>
              <option value="no">No</option>
            </select>
          </div>
        </>
      )}

      <div className="form-group">
        <label htmlFor="state">Region</label>
        <select
          name="state"
          value={filters.state}
          onChange={handleChange}
        >
          <option value="">Select Region</option>
          {Object.keys(lebanonRegions).map(region => (
            <option key={region} value={region}>
              {region.charAt(0).toUpperCase() + region.slice(1).replace(/([A-Z])/g, ' $1')}
            </option>
          ))}
        </select>
      </div>

      {filters.state && (
        <div className="form-group">
          <label htmlFor="city">City</label>
          <select
            name="city"
            value={filters.city}
            onChange={handleChange}
          >
            <option value="">Select City</option>
            {lebanonRegions[filters.state].map(city => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </select>
        </div>
      )}

      <button type="submit" className="search-button">Search Properties</button>
    </form>
  );
};

export default PropertyFilter;
