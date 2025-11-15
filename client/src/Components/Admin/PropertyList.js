import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import './PropertyList.css';

const PropertyList = () => {
  const [properties, setProperties] = useState([]);
  const token = localStorage.getItem('token');

  const fetchProperties = () => {
    axios.get('http://localhost:3000/properties/', {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => setProperties(res.data.data))
      .catch(error => { 
        console.error('Error fetching properties:', error);
      });
  };

  const handleAccept = (id) => {
    axios.put(`http://localhost:3000/admin/update-property-status/${id}`,
      { approvalStatus: 'accepted' },
      {
        headers: { Authorization: `Bearer ${token}` }
      })
      .then(fetchProperties)
      .catch((error) => {
        console.error('Error accepting property:', error);
        alert('Error accepting property');
      });
  };

  const handleReject = (id) => {
    const reason = prompt('Enter the reason for rejection:');
    if (!reason) {
      alert('Rejection reason is required.');
      return;
    }

    axios.put(`http://localhost:3000/admin/update-property-status/${id}`,
      { approvalStatus: 'rejected', rejectionReason: reason },
      {
        headers: { Authorization: `Bearer ${token}` }
      })
      .then(fetchProperties)
      .catch((error) => {
        console.error('Error rejecting property:', error);
        alert('Error rejecting property. Please check logs.');
      });
  };

  const handleDelete = (id) => {
    axios.delete(`http://localhost:3000/properties/${id}`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(fetchProperties)
      .catch((error) => {
        console.error('Error deleting property:', error);
        alert('Error deleting property');
      });
  };

  useEffect(() => {
    fetchProperties();
  }, []);

  return (
    <div className="property-container">
      <h2 className="property-titlee">All Properties</h2>
      <table className="property-table">
        <thead>
          <tr>
            <th className="property-header">ID</th>
            <th className="property-header">Title</th>
            <th className="property-header">Type</th>
            <th className="property-header">Size (m²)</th>
            <th className="property-header">Location</th>
            <th className="property-header">Price</th>
            <th className="property-header">Approval Status</th>
            <th className="property-header">Status</th>
            <th className="property-header">Actions</th>
          </tr>
        </thead>
        <tbody>
          {properties.length > 0 ? (
            properties.map((prop) => (
              <tr key={prop._id}>
                <td className="property-cell">{prop._id}</td>
                <td className="property-cell">{prop.propertyName}</td>
                <td className="property-cell">{prop.propertyType}</td>
                <td className="property-cell">{prop.propertySize} m²</td>
                <td className="property-cell">{prop.city}, {prop.state}</td>
                <td className="property-cell">${prop.price}</td>
                <td className="property-cell">
                  {prop.approvalStatus === 'accepted' && (
                    <span className="property-status-accepted">Accepted</span>
                  )}
                  {prop.approvalStatus === 'rejected' && (
                    <>
                      <span className="property-status-rejected">Rejected</span>
                      {prop.rejectionReason && (
                        <div className="rejection-reason">
                          Reason: {prop.rejectionReason}
                        </div>
                      )}
                    </>
                  )}
                  {prop.approvalStatus === 'pending' && (
                    <div className="property-actions">
                      <button
                        className="property-btn property-btn-accept"
                        onClick={() => handleAccept(prop._id)}
                      >
                        Accept
                      </button>
                      <button
                        className="property-btn property-btn-reject"
                        onClick={() => handleReject(prop._id)}
                      >
                        Reject
                      </button>
                    </div>
                  )}
                </td>
                <td className="property-cell">
                  {prop.status === 'available' && (
                    <span className="property-status-available">Available</span>
                  )}
                  {prop.status === 'sold' && (
                    <span className="property-status-sold">Sold</span>
                  )}
                  {prop.status === 'pending' && (
                    <span className="property-status-pending">Pending</span>
                  )}
                </td>
                <td className="property-cell property-actions">
                  <Link
                    to={`/admin/edit-property/${prop._id}`}
                    className="property-btn property-btn-edit"
                  >
                    Edit
                  </Link>
                  <button
                    className="property-btn property-btn-delete"
                    onClick={() => handleDelete(prop._id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="9" className="property-cell property-no-data">
                No properties available
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default PropertyList;
