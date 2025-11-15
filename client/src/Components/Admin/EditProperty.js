import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './EditProperty.css';

const lebanonRegions = {
  north: ["Akkar", "Batroun", "Bsharri", "Chekka", "Fnaideq", "Halba", "Jbel", "Koura", "Minieh-Denniyeh", "Qoubaiyat", "Tripoli", "Zgharta"],
  mountLebanon: ["Aaramoun", "Aley", "Baabda", "Bchamoun", "Bikfaya", "Chouf", "Choueifat", "Dbayeh", "Deir Koubel", "Feytroun", "Hazmieh", "Jbeil (Byblos)", "Jounieh", "Kaslik", "Mar Moussa", "Sin El Fil", "Zahle"],
  beirut: ["Achrafieh", "Ain El Mreisseh", "Aishe Bakar", "Aub", "Bachoura", "Clemenceau", "Cola", "Corniche El Mazraa", "Geitawi", "Gemayzeh", "Hamra", "Mar Mikhael", "Ras Beirut", "Rmeileh", "Salim Salam", "Sodeco", "Tariq el JDide", "Verdun"],
  south: ["Al-Bass", "Barashit", "Bint Jbeil", "Bourj al-Shamali", "Chebaa", "Hasbaya", "Hebbariye", "Jezzine", "Kfar-Hamam", "Maghdouche", "Nabatieh", "Rmeish", "Sidon", "Tyre", "Zahrani"],
  east: ["Baalbek", "Bar Elias", "Chtaura", "Deir El Ahmar", "Hermel", "Jeb Jannine", "Kaa", "Masyaf", "Rayak", "Riyaq", "Shmustar", "Taanayel", "Zahle"]
};

const EditProperty = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const token = localStorage.getItem('token');

  if (!token) {
    alert('Please log in to edit the property.');
    navigate('/login');
  }

  const [property, setProperty] = useState(null);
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
    state: '',
    zipCode: '',
    price: '',
    images: [],
    coverImage: '',
    status: 'available',
    approvalStatus: 'pending',
    rejectionReason: '',
    tourLink: ''
  });

  useEffect(() => {
    const fetchPropertyData = async () => {
      try {
        const propertyResponse = await axios.get(`http://localhost:3000/properties/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });

        const propertyData = propertyResponse.data.data;
        const imagesWithUrls = propertyData.images.map(img =>
          img.startsWith('http') ? img : `http://localhost:3000/${img}`
        );

        setProperty(propertyData);
        setFormData(prev => ({
          ...prev,
          ...propertyData,
          images: imagesWithUrls,
          rejectionReason: propertyData.rejectionReason || ''
        }));
      } catch (err) {
        console.error('Failed to load property details:', err);
        alert('Error loading property');
      }
    };

    const fetchApprovalStatus = async () => {
      try {
        const statusResponse = await axios.get(`http://localhost:3000/admin/update-property-status/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });

        const { approvalStatus } = statusResponse.data;
        setFormData(prev => ({
          ...prev,
          approvalStatus: approvalStatus || 'pending'
        }));
      } catch (err) {
        console.error('Failed to fetch approval status:', err);
      }
    };

    fetchPropertyData();
    fetchApprovalStatus();
  }, [id, token]);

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
    setFormData(prev => ({ ...prev, images: updatedImages }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const submissionData = {
      ...formData,
      images: formData.images.map(img =>
        img.includes('blob:') ? img : img.replace('http://localhost:3000/', '')
      ),
      coverImage: formData.coverImage.replace('http://localhost:3000/', '')
    };

    axios.put(`http://localhost:3000/properties/${id}`, submissionData, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    })
      .then(() => {
        alert('Property updated successfully');
        navigate('/admin/properties');
      })
      .catch(err => {
        console.error('Error updating property:', err);
        alert(`Failed to update property: ${err.response?.data?.message || err.message}`);
      });
  };

  if (!property) return <p>Loading property data...</p>;

  return (
    <div className="edit-property-container">
      <h2 className="edit-property-heading">Edit Property</h2>
      <form onSubmit={handleSubmit} className="edit-property-form">
        <div className="form-section">
          <label>State</label>
          <select
            name="state"
            value={formData.state}
            onChange={handleChange}
            className="form-select"
            required
          >
            <option value="">Select State</option>
            {Object.keys(lebanonRegions).map(region => (
              <option key={region} value={region}>
                {region.charAt(0).toUpperCase() + region.slice(1).replace(/([A-Z])/g, ' $1')}
              </option>
            ))}
          </select>
        </div>

        <div className="form-section">
          <label>City</label>
          {formData.state ? (
            <select
              name="city"
              value={formData.city}
              onChange={handleChange}
              className="form-select"
              required
            >
              <option value="">Select City</option>
              {lebanonRegions[formData.state].map(city => (
                <option key={city} value={city}>{city}</option>
              ))}
            </select>
          ) : (
            <input
              name="city"
              value={formData.city}
              onChange={handleChange}
              placeholder="City"
              className="form-input"
              required
            />
          )}
        </div>

        <div className="form-section">
          <label>Property Name</label>
          <input
            name="propertyName"
            value={formData.propertyName}
            onChange={handleChange}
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
            <option value="commercial">Commercial</option>
          </select>
        </div>

        <div className="form-section">
          <label>Property Description</label>
          <textarea
            name="propertyDescription"
            value={formData.propertyDescription}
            onChange={handleChange}
            className="form-input"
            required
          />
        </div>

        <div className="form-section">
          <label>Property Size</label>
          <input
            name="propertySize"
            type="number"
            value={formData.propertySize}
            onChange={handleChange}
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
            className="form-input"
            required
          />
        </div>

        <div className="form-section">
          <label>Zip Code</label>
          <input
            name="zipCode"
            value={formData.zipCode}
            onChange={handleChange} 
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
            className="form-input"
            required
          />
        </div>

        <div className="form-section">
          <label>Tour Link</label>
          <input
            name="tourLink"
            value={formData.tourLink}
            onChange={handleChange}
            className="form-input"
          />
        </div>

        <div className="form-section">
          <label>Images</label>
          <input
            type="file"
            multiple
            accept="image/*"
            onChange={handleImageChange}
            className="form-input"
          />
          <div className="image-preview">
            {formData.images.map((img, index) => (
              <div key={index} className="image-thumbnail-container">
                <img src={img} className="image-thumbnail" />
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
          <label>Status</label>
          <select
            name="status"
            value={formData.status}
            onChange={handleChange}
            className="form-select"
          >
            <option value="available">Available</option>
            <option value="sold">Sold</option>
            <option value="pending">Pending</option>
          </select>
        </div>

        <div className="form-section">
          <label>Approval Status</label>
          <select
            name="approvalStatus"
            value={formData.approvalStatus}
            onChange={handleChange}
            className="form-select"
          >
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>

        {(formData.approvalStatus === 'rejected' || formData.approvalStatus === 'pending') && (
          <div className="form-section">
            <label>Rejection Reason</label>
            <textarea
              name="rejectionReason"
              value={formData.rejectionReason}
              onChange={handleChange}
              className="form-input"
            />
          </div>
        )}

        <button type="submit" className="submit-btn">Update Property</button>
      </form>
    </div>
  );
};

export default EditProperty;
