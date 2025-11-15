import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import './UserList.css';

const UserList = () => {
  const [users, setUsers] = useState([]);
  const token = localStorage.getItem('token');

  const fetchUsers = () => {
    axios.get('http://localhost:3000/admin/get-all-users', {
      headers: { Authorization: `Bearer ${token}` }
    })
    .then(res => setUsers(res.data.data))
    .catch(error => {
      console.error('Error fetching users:', error);
    });
  };

  const handleDelete = (id) => {
    axios.delete(`http://localhost:3000/admin/delete-user-by-id/${id}`, {
      headers: { Authorization: `Bearer ${token}` }
    })
    .then(fetchUsers)
    .catch((error) => {
      console.error('Error deleting user:', error);
    });
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  return (
    <div className="user-list-container">
      <h2 className="text-2xl font-bold mb-4">All Users</h2>
      <table className="user-list-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Email</th>
            <th>Phone</th>
            <th>Role</th>
            <th>Status</th>
            <th>Free Post</th>
            <th>Date Joined</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.length > 0 ? (
            users.map((user) => (
              <tr key={user._id}>
                <td>{user._id}</td>
                <td>{user.name}</td>
                <td>{user.email}</td>
                <td>{user.phone}</td>   
                <td>{user.role}</td>
                <td>{user.isVerified ? 'Verified' : 'Not Verified'}</td>
                <td>{user.freePost ? 'Yes' : 'No'}</td>
                <td>{new Date(user.dateJoined).toLocaleDateString()}</td>
                <td className="user-list-actions">
                  <Link to={`/admin/edit-user/${user._id}`} className="user-list-button">Edit</Link>
                  <button className="user-list-button" onClick={() => handleDelete(user._id)}>Delete</button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="9" className="text-center p-2">No users found</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default UserList;
