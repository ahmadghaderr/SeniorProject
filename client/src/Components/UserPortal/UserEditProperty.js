import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './editUserProperty.css';

const lebanonRegions = {
  north: ["Akkar", "Batroun", "Bsharri", "Chekka", "Fnaideq", "Halba", "Jbel", "Koura", "Minieh-Denniyeh", "Qoubaiyat", "Tripoli", "Zgharta"],
  mountLebanon: ["Aaramoun", "Aley", "Baabda", "Bchamoun", "Bikfaya", "Chouf", "Choueifat", "Dbayeh", "Deir Koubel", "Feytroun", "Hazmieh", "Jbeil (Byblos)", "Jounieh", "Kaslik", "Mar Moussa", "Sin El Fil", "Zahle"],
  beirut: ["Achrafieh", "Ain El Mreisseh", "Aishe Bakar", "Aub", "Bachoura", "Clemenceau", "Cola", "Corniche El Mazraa", "Geitawi", "Gemayzeh", "Hamra", "Mar Mikhael", "Ras Beirut", "Rmeileh", "Salim Salam", "Sodeco", "Tariq el JDide", "Verdun"],
  south: ["Al-Bass", "Barashit", "Bint Jbeil", "Bourj al-Shamali", "Chebaa", "Hasbaya", "Hebbariye", "Jezzine", "Kfar-Hamam", "Maghdouche", "Nabatieh", "Rmeish", "Sidon", "Tyre", "Zahrani"],
  east: ["Baalbek", "Bar Elias", "Chtaura", "Deir El Ahmar", "Hermel", "Jeb Jannine", "Kaa", "Masyaf", "Rayak", "Riyaq", "Shmustar", "Taanayel", "Zahle"]
};

const UserEditProperty = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const token = localStorage.getItem('token');

  useEffect(() => {
    if (!token) {
      alert('Please log in to edit the property.');
      navigate('/login');
    }
  }, [token, navigate]);

  const [formData, setFormData] = useState({
    propertyName: '',
    propertyType: 'house',
    propertyDescription: '',
    propertySize: '',
    bedrooms: '',
    bathrooms: '',
    garage: false,
    address: '',
    city: '',
    region: '',
    state: '',
    zipCode: '',
    price: '',
    images: [],
    coverImage: '',
    status: 'available',
    approvalStatus: 'pending',
    tourLink: '',
    rejectionReason: ''
  });

  useEffect(() => {
    axios.get(`http://localhost:3000/properties/${id}`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => {
        const property = res.data.data;
        setFormData({
          ...property,
          images: property.images.map(formatImagePath),
          coverImage: property.coverImage ? formatImagePath(property.coverImage) : '',
          region: getRegionByCity(property.city)
        });
      })
      .catch(err => {
        alert('Error loading property.');
        console.error(err);
      });
  }, [id, token]);

  const formatImagePath = (path) => {
    if (!path) return '';
    return path.startsWith('http') ? path : `http://localhost:3000/${path.replace(/\\/g, '/')}`;
  };

  const getRegionByCity = (city) => {
    for (const [region, cities] of Object.entries(lebanonRegions)) {
      if (cities.includes(city)) return region;
    }
    return '';
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleImageChange = (e) => {
    const { files } = e.target;
    const updatedImages = [...formData.images];
    for (let i = 0; i < files.length; i++) {
      updatedImages.push(URL.createObjectURL(files[i]));
    }
    setFormData(prev => ({
      ...prev,
      images: updatedImages
    }));
  };

  const removeImage = (index) => {
    const updatedImages = [...formData.images];
    updatedImages.splice(index, 1);
    setFormData(prev => ({...prev, images: updatedImages}));
  };

  const handleRegionChange = (e) => {
    const region = e.target.value;
    setFormData(prev => ({ ...prev, region, city: '' }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const updatedData = {
      ...formData,
      images: formData.images.map(img => img.replace('http://localhost:3000/', '')),
      coverImage: formData.coverImage.replace('http://localhost:3000/', ''),
      approvalStatus: 'pending'
    };
    axios.put(`http://localhost:3000/properties/${id}`, updatedData, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(() => {
        alert('Property updated successfully.');
        navigate('/user-portal');
      })
      .catch(err => {
        alert(`Failed to update property: ${err.response?.data?.message || err.message}`);
        console.error(err);
      });
  };

  const regionOptions = Object.keys(lebanonRegions);
  const cityOptions = formData.region ? lebanonRegions[formData.region] : [];

  return (
    <div className="edit-property-container">
      <h2 className="edit-property-heading">Edit Property</h2>
      <form onSubmit={handleSubmit} className="edit-property-form">
        <div className="form-section">
          <label>Property Name</label>
          <input
            name="propertyName"
            value={formData.propertyName}
            onChange={handleChange}
            placeholder="Property Name"
            className="form-input"
            required
          />
        </div>

        <div className="form-section">
          <label>Property Type</label>
          <select
            name="propertyType"
            value={formData.propertyType}
            onChange={handleChange}
            className="form-select"
          >
            <option value="house">House</option>
            <option value="apartment">Apartment</option>
            <option value="land">Land</option>
          </select>
        </div>

        <div className="form-section">
          <label>Property Description</label>
          <textarea
            name="propertyDescription"
            value={formData.propertyDescription}
            onChange={handleChange}
            placeholder="Description"
            className="form-input"
            required
          />
        </div>

        <div className="form-section">
          <label>Property Size (sq ft)</label>
          <input
            name="propertySize"
            type="number"
            value={formData.propertySize}
            onChange={handleChange}
            placeholder="Size"
            className="form-input"
            required
          />
        </div>

        <div className="form-section">
          <label>Bedrooms</label>
          <input
            name="bedrooms"
            type="number"
            value={formData.bedrooms}
            onChange={handleChange}
            placeholder="Bedrooms"
            className="form-input"
            required
          />
        </div>

        <div className="form-section">
          <label>Bathrooms</label>
          <input
            name="bathrooms"
            type="number"
            value={formData.bathrooms}
            onChange={handleChange}
            placeholder="Bathrooms"
            className="form-input"
            required
          />
        </div>

        <div className="form-section">
          <label>
            <input
              name="garage"
              type="checkbox"
              checked={formData.garage}
              onChange={handleChange}
              className="form-checkbox"
            />
            Has Garage
          </label>
        </div>

        <div className="form-section">
          <label>Address</label>
          <input
            name="address"
            value={formData.address}
            onChange={handleChange}
            placeholder="Address"
            className="form-input"
            required
          />
        </div>

        <div className="form-section">
          <label>Region</label>
          <select
            name="region"
            value={formData.region}
            onChange={handleRegionChange}
            className="form-select"
          >
            <option value="">Select Region</option>
            {regionOptions.map(region => (
              <option key={region} value={region}>
                {region.charAt(0).toUpperCase() + region.slice(1).replace(/([A-Z])/g, ' $1')}
              </option>
            ))}
          </select>
        </div>

        <div className="form-section">
          <label>City</label>
          <select
            name="city"
            value={formData.city}
            onChange={handleChange}
            className="form-select"
            disabled={!formData.region}
            required
          >
            <option value="">Select City</option>
            {cityOptions.map(city => (
              <option key={city} value={city}>{city}</option>
            ))}
          </select>
        </div>

        <div className="form-section">
          <label>State</label>
          <input
            name="state"
            value={formData.state}
            onChange={handleChange}
            placeholder="State"
            className="form-input"
          />
        </div>

        <div className="form-section">
          <label>Zip Code</label>
          <input
            name="zipCode"
            value={formData.zipCode}
            onChange={handleChange}
            placeholder="Zip Code"
            className="form-input"
            required
          />
        </div>

        <div className="form-section">
          <label>Price</label>
          <input
            name="price"
            type="number"
            value={formData.price}
            onChange={handleChange}
            placeholder="Price"
            className="form-input"
            required
          />
        </div>

        <div className="form-section">
          <label>Cover Image URL</label>
          <input
            name="coverImage"
            value={formData.coverImage}
            onChange={handleChange}
            placeholder="Cover Image URL"
            className="form-input"
          />
        </div>

        <div className="form-section">
          <label>Images</label>
          <input
            type="file"
            name="images"
            onChange={handleImageChange}
            multiple
            className="form-input"
            accept="image/*"
          />
          <div className="image-preview">
            {formData.images.map((img, index) => (
              <div key={index} className="image-thumbnail-container">
                <img
                  src={img}
                  alt={`Preview ${index}`}
                  className="image-thumbnail"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = '/placeholder-image.jpg';
                  }}
                />
                <button
                  type="button"
                  className="remove-image-btn"
                  onClick={() => removeImage(index)}
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="form-section">
          <label>Tour Link (Optional)</label>
          <input
            name="tourLink"
            value={formData.tourLink}
            onChange={handleChange}
            placeholder="Tour Link"
            className="form-input"
          />
        </div>

        <button type="submit" className="submit-btn">Update Property</button>
      </form>
    </div>
  );
};

export default UserEditProperty;