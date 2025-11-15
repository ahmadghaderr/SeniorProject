import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './EditUser.css';

const EditUser = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const token = localStorage.getItem('token');

  const [user, setUser] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    role: '',
    isVerified: false,
    freePost: true,
  });
  const [error, setError] = useState(null);

  useEffect(() => {
    axios.get(`http://localhost:3000/admin/get-user-by-id/${id}`, {
      headers: { Authorization: `Bearer ${token}` }
    })
    .then(response => {
      setUser(response.data.data);
      setFormData({
        name: response.data.data.name,
        email: response.data.data.email,
        phone: response.data.data.phone,
        role: response.data.data.role,
        isVerified: response.data.data.isVerified,
        freePost: response.data.data.freePost,
      });
    })
    .catch(error => {
      console.error('Error loading user details:', error);
      setError('Failed to load user details');
    });
  }, [id, token]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    axios.put(`http://localhost:3000/admin/update-user-by-id/${id}`, formData, {  
      headers: { Authorization: `Bearer ${token}` }
    })
    .then(() => {
      alert('User updated successfully');
      navigate('/admin/users');
    })
    .catch(error => {
      console.error('Error updating user:', error);
      setError('Failed to update user');
    });
  };

  if (error) {
    return <p style={{ color: 'red' }}>{error}</p>;
  }

  if (!user) {
    return <p>Loading user details...</p>;
  }

  return (
    <div className="edit-user-container">
      <h2>Edit User</h2>
      <form onSubmit={handleSubmit} className="edit-user-form">
        <label>Name</label>
        <input 
          type="text" 
          name="name" 
          value={formData.name} 
          onChange={handleChange} 
          className="edit-user-input"
        />
        <label>Email</label>
        <input 
          type="email" 
          name="email" 
          value={formData.email} 
          onChange={handleChange} 
          className="edit-user-input"
        />
        <label>Phone</label>
        <input 
          type="text" 
          name="phone" 
          value={formData.phone} 
          onChange={handleChange} 
          className="edit-user-input"
        />
        <label>Role</label>
        <select 
          name="role" 
          value={formData.role} 
          onChange={handleChange} 
          className="edit-user-input"
        >
          <option value="buyer">Buyer</option>
          <option value="seller">Seller</option>
          <option value="admin">Admin</option>
        </select>
        <label>
          <input 
            type="checkbox" 
            name="isVerified" 
            checked={formData.isVerified} 
            onChange={handleChange}
          /> Verified
        </label>
        <label>
          <input 
            type="checkbox" 
            name="freePost" 
            checked={formData.freePost} 
            onChange={handleChange}
          /> Free Post
        </label>
        <button type="submit" className="edit-user-button">Update User</button>
      </form>
    </div>
  );
};

export default EditUser;
