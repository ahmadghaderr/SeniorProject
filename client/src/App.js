import React, { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./Components/Navbar/Navbar";
import Property from "./Components/Property/Property";
import PropertyDetail from "./Components/Property/Property";
import LoginPage from "./Components/LoginSignup/login";
import Home from "./Components/Home/Home";
import SearchResult from "./Components/SearchResult/SearchResult";
import AddProperty from "./Components/AddProperty/AddProperty";
import AdminPanel from "./Components/Admin/AdminPanel";
import UserPortal from "./Components/UserPortal/UserPortal";
import PropertiesListed from "./Components/UserPortal/PropertiesListed";
import Favourite from "./Components/UserPortal/Favourite";
import { UserDetailProvider } from "./Components/UserPortal/UserDetailContext";
import LebanonMap from './Components/Map/LebanonMap';
import Subscribe from './Components/Subscribe/Subscribe';
import UserEditProperty from "./Components/UserPortal/UserEditProperty";
import EditUser from "./Components/UserPortal/EditUser";
import LebanonMapSingleProperty from "./Components/Map/MapById"
import VRViewer from "./Components/Tour/VRViewer";
import VRViewer2 from "./Components/Tour/VRViewer2";
import VRViewer3 from "./Components/Tour/VRViewer3";

const App = () => {
  const [isAdmin, setIsAdmin] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (token) {
      try {
        const decodedToken = JSON.parse(atob(token.split('.')[1]));
        setIsAdmin(decodedToken.role === "admin");
      } catch (err) {
        setIsAdmin(false);
      }
    } else {
      setIsAdmin(false);
    }

    setIsLoading(false);
  }, []);

  if (isLoading) {
    return <div>Loading...</div>;
  }

  return (
    <Router>
      <UserDetailProvider>
        <Navbar />
        <Routes>
          <Route path="/" element={<Navigate to="/home" />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/home" element={<Home />} />
          <Route path="/property" element={<Property />} />
          <Route path="/property/:id" element={<PropertyDetail />} />
          <Route path="/search-result" element={<SearchResult />} />
          <Route path="/add-property" element={<AddProperty />} />
          <Route path="/admin/*" element={isAdmin ? <AdminPanel /> : <Navigate to="/home" />} />
          <Route path="/user-portal/*" element={<UserPortal />} />
          <Route path="/properties" element={<PropertiesListed />} />
          <Route path="/favourites" element={<Favourite />} />
          <Route path="/map" element={<LebanonMap />} />
          <Route path="/map/:id" element={<LebanonMapSingleProperty />} /> 
          <Route path="/subscribe" element={<Subscribe />} />
          <Route path="/UserEditProperty/:id" element={<UserEditProperty />} />
          <Route path="/user-portal/EditUser/" element={<EditUser />} />
          <Route path="/VRViewer" element={<VRViewer />} />
          <Route path="/VRViewer2" element={<VRViewer2 />} />
          <Route path="/VRViewer3" element={<VRViewer3 />} />

        </Routes>
      </UserDetailProvider>
    </Router>
  );
};

export default App;
