import React from 'react';
import { Routes, Route, NavLink } from 'react-router-dom';
import UserList from './UserList';
import PropertyList from './PropertyList';
import EditProperty from './EditProperty';
import EditUser from './EditUser';
import './Admin.css';

const AdminPanel = () => {
  return (
    <div className="admin-panel-container">
      <nav className="admin-panel-nav">
        <NavLink to="/admin/users" className={({ isActive }) => (isActive ? 'active' : '')}>
          Users
        </NavLink>
        <NavLink to="/admin/properties" className={({ isActive }) => (isActive ? 'active' : '')}>
          Properties
        </NavLink>
      </nav>
      <div className="admin-panel-content">
        <Routes>
          <Route path="users" element={<UserList />} />
          <Route path="properties" element={<PropertyList />} />
          <Route path="edit-property/:id" element={<EditProperty />} />
          <Route path="edit-user/:id" element={<EditUser />} />
        </Routes>
      </div>
    </div>
  );
};

export default AdminPanel;
