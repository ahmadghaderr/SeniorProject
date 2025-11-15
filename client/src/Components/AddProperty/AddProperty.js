import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';
import './AddProperty.css';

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

const AddProperty = () => {
  const [property, setProperty] = useState({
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
    tourLink: '',
    approvalStatus: 'pending',
  });

  const [imagePreviews, setImagePreviews] = useState([]);
  const [requiresPayment, setRequiresPayment] = useState(false);
  const [regions] = useState(Object.keys(lebanonRegions));
  const [cities, setCities] = useState([]);
  const [remainingPosts, setRemainingPosts] = useState(0);
  const [hasFreePost, setHasFreePost] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUserDetails = async () => {
      const token = localStorage.getItem('token');
      if (!token) return;

      const freePostAvailable = localStorage.getItem('freePost') === 'true';
      setHasFreePost(freePostAvailable);

      try {
        const decoded = jwtDecode(token);
        const userId = decoded._id;

        const response = await fetch(`http://localhost:3000/admin/get-user-by-id/${userId}`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        const result = await response.json();
        if (response.ok && result.success) {
          const posts = result.data.nbrOfPosts || 0;
          setRemainingPosts(posts);

          const paymentRequired = !freePostAvailable && posts <= 0;
          setRequiresPayment(paymentRequired);
        }
      } catch (error) {
        console.error("Error fetching user data:", error);
      }
    };

    fetchUserDetails();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (name === 'garage') {
      setProperty((prev) => ({ ...prev, garage: value === 'yes' }));
    } else {
      setProperty((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    }

    if (name === 'state') {
      setCities(lebanonRegions[value] || []);
      setProperty((prev) => ({ ...prev, city: '' }));
    }

    if (name === 'propertyType') {
      let maxSize = 0;
      if (value === 'house') maxSize = 900;
      if (value === 'apartment') maxSize = 500;
      if (value === 'land') maxSize = 2500;

      if (parseInt(property.propertySize) > maxSize) {
        setProperty((prev) => ({ ...prev, propertySize: maxSize }));
      }
    }
  };

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files).slice(0, 10 - property.images.length);
    const previews = files.map((file) => URL.createObjectURL(file));
    setProperty((prev) => ({ ...prev, images: [...prev.images, ...files] }));
    setImagePreviews((prev) => [...prev, ...previews]);
  };

  const removeImage = (index) => {
    const newImages = [...property.images];
    const newPreviews = [...imagePreviews];
    newImages.splice(index, 1);
    newPreviews.splice(index, 1);
    setProperty((prev) => ({ ...prev, images: newImages }));
    setImagePreviews(newPreviews);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    if (requiresPayment) {
      navigate('/Subscribe');
      return;
    }

    const token = localStorage.getItem("token");
    if (!token) {
      setError('User not authenticated. Please log in.');
      setIsLoading(false);
      return;
    }

    const formData = new FormData();
    for (const key in property) {
      if (key !== 'images') {
        formData.append(key, property[key]);
      } else {
        property.images.forEach((img) => {
          formData.append('images', img);
        });
      }
    }

    try {
      const response = await fetch('http://localhost:3000/properties/', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
      });

      const result = await response.json();

      if (!response.ok) {
        setError(result.message || 'Failed to submit property. Please try again.');
        setIsLoading(false);
        return;
      }

      if (hasFreePost) {
        localStorage.setItem('freePost', 'false');
        setHasFreePost(false);
      }

      alert('Property submitted successfully! Awaiting admin approval.');
      navigate('/user-portal');
    } catch (error) {
      setError('An error occurred while submitting the property.');
      console.error('Submission error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="property-form-container">
      <h2>Add New Property</h2>

      {error && <div className="error-message">{error}</div>}

      {hasFreePost ? (
        <div className="free-post-message">
          <h3>Enjoy your free property listing!</h3>
        </div>
      ) : remainingPosts > 0 ? (
        <div className="remaining-posts-message">
          <h3>You have {remainingPosts} remaining post{remainingPosts > 1 ? 's' : ''}.</h3>
        </div>
      ) : (
        <div className="payment-required-banner">
          <p>You've used all your available listings. Please subscribe to add more properties.</p>
          <button className="subscribe-btn" onClick={() => navigate('/Subscribe')}>
            Subscribe Now
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-section">
          <h3>Basic Information</h3>
          <div className="form-group">
            <label>Property Name*</label>
            <input
              type="text"
              name="propertyName"
              value={property.propertyName}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-group">
            <label>Property Type*</label>
            <select
              name="propertyType"
              value={property.propertyType}
              onChange={handleChange}
              required
            >
              <option value="house">House</option>
              <option value="apartment">Apartment</option>
              <option value="land">Land</option>
            </select>
          </div>
          <div className="form-group">
            <label>Description*</label>
            <textarea
              name="propertyDescription"
              value={property.propertyDescription}
              onChange={handleChange}
              rows="4"
              required
              placeholder="add your description here."
            />
          </div>
        </div>

        <div className="form-section">
          <h3>Property Details</h3>
          <div className="form-row">
            <div className="form-group">
              <label>Size (m²)*</label>
              <input
                type="number"
                name="propertySize"
                value={property.propertySize}
                onChange={handleChange}
                min="0"
                required
              />
            </div>

            {property.propertyType !== 'land' && (
              <>
                <div className="form-group">
                  <label>Bedrooms*</label>
                  <input
                    type="number"
                    name="bedrooms"
                    value={property.bedrooms}
                    onChange={handleChange}
                    min="0"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Bathrooms*</label>
                  <input
                    type="number"
                    name="bathrooms"
                    value={property.bathrooms}
                    onChange={handleChange}
                    min="0"
                    required
                  />
                </div>
              </>
            )}
          </div>

          {property.propertyType !== 'land' && (
            <div className="form-group">
              <label>Garage*</label>
             <select name="garage" value={property.garage ? 'yes' : 'no'} onChange={handleChange} required>
              <option value="yes">Yes</option>
              <option value="no">No</option>
            </select>
          </div>
        )}
      </div>

      <div className="form-section">
        <h3>Location</h3>
        <div className="form-group">
          <label>Region*</label>
          <select name="state" value={property.state} onChange={handleChange} required>
            <option value="">Select a region</option>
            {regions.map((region) => (
              <option key={region} value={region}>
                {region.charAt(0).toUpperCase() + region.slice(1)}
              </option>
            ))}
          </select>
        </div>
        <div className="form-group">
          <label>City*</label>
          <select
            name="city"
            value={property.city}
            onChange={handleChange}
            required
            disabled={!property.state}
          >
            <option value="">Select a city</option>
            {cities.map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </select>
        </div>
        <div className="form-group">
          <label>Address*</label>
          <input
            type="text"
            name="address"
            value={property.address}
            onChange={handleChange}
            required
          />
        </div>
        <div className="form-group">
          <label>Zip Code*</label>
          <input
            type="text"
            name="zipCode"
            value={property.zipCode}
            onChange={handleChange}
            required
          />
        </div>
      </div>

      <div className="form-section">
        <h3>Additional Details</h3>
        <div className="form-group">
          <label>Price (in USD)*</label>
          <input
            type="number"
            name="price"
            value={property.price}
            onChange={handleChange}
            required
          />
        </div>
        <div className="form-group">
          <label>Tour Link</label>
          <input
            type="url"
            name="tourLink"
            value={property.tourLink}
            onChange={handleChange}
          />
        </div>
      </div>

      <div className="form-section">
        <h3>Images</h3>
        <input
          type="file"
          multiple
          accept="image/*"
          onChange={handleImageUpload}
        />
        <div className="image-previews">
          {imagePreviews.map((preview, index) => (
            <div key={index} className="image-preview">
              <img src={preview} alt={`preview-${index}`} />
              <button onClick={() => removeImage(index)}>Remove</button>
            </div>
          ))}
        </div>
      </div>

      <button type="submit" disabled={isLoading}>
        {isLoading ? 'Submitting...' : 'Submit Property'}
      </button>
    </form>
  </div>
);
};

export default AddProperty;
