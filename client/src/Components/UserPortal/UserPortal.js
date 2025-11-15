import React from "react";
import { Navigate, Routes, Route, useNavigate } from "react-router-dom";
import Favourites from "../UserPortal/Favourite";
import PropertiesListed from "../UserPortal/PropertiesListed";
import UserEditProperty from "../UserPortal/UserEditProperty";
import EditUser from "../UserPortal/EditUser";
import './UserPortal.css';

const UserPortal = () => {
  const token = localStorage.getItem("token");
  const navigate = useNavigate();

  if (!token) {
    return <Navigate to="/login" />;
  }

  let userId = localStorage.getItem("userId");

  return (
    <div className="user-portal">
      <h1>User Portal</h1>
      <Routes>
        <Route
          path="/"
          element={
            <>
              <div className="section">
                <h2>Favourites</h2>
                <p className="section-description">The favorite properties:</p>
                <Favourites fallbackMessage="You have no favorite properties." />
              </div>
              <div className="section">
                <h2>Properties Listed</h2>
                <p className="section-description">The properties you listed:</p>
                <PropertiesListed fallbackMessage="You have not listed any properties." />
              </div>
              <div className="section">
                <h2>Edit User Information</h2>
                <p className="section-description">Edit your personal information:</p>
                <button 
                  className="edit-button" 
                  onClick={() => navigate(`/user-portal/EditUser/`)} 
                >
                  Edit Information
                </button>
              </div>
            </>
          }
        />
        <Route path="EditProperty/:id" element={<UserEditProperty />} />
        <Route path="EditUser/:id" element={<EditUser />} />
      </Routes>
    </div>
  );
};

export default UserPortal;
