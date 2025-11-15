import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";

const EditUser = () => {
  const [userInfo, setUserInfo] = useState({
    name: "",
    phone: "",
    oldPassword: "",
    newPassword: "",
  });
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const navigate = useNavigate();
  const { id } = useParams();

  const getUserIdFromToken = () => {
    const token = localStorage.getItem("token");
    if (!token) return null;
    try {
      const decoded = JSON.parse(atob(token.split(".")[1]));
      return decoded._id;
    } catch {
      return null;
    }
  };

  useEffect(() => {
    const fetchUserDetails = async () => {
      const token = localStorage.getItem("token");
      if (!token) {
        setErrorMessage("Authentication token missing. Please log in.");
        return;
      }

      let userId = id && id !== "null" ? id : getUserIdFromToken();
      if (!userId) {
        setErrorMessage("Unable to determine user ID.");
        return;
      }

      try {
        const response = await axios.get(
          `http://localhost:3000/admin/get-user-by-id/${userId}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        const user = response.data.data;
        setUserInfo((prev) => ({
          ...prev,
          name: user.name || "",
          phone: user.phone || "",
        }));
      } catch (error) {
        setErrorMessage(
          error.response?.data?.message || "Failed to fetch user details."
        );
      }
    };

    fetchUserDetails();
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setUserInfo((prevState) => ({ ...prevState, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    const { name, phone, oldPassword, newPassword } = userInfo;
    const token = localStorage.getItem("token");

    let userId = id && id !== "null" ? id : getUserIdFromToken();
    if (!token || !userId) {
      setErrorMessage("Authentication failed or user ID missing.");
      return;
    }

    try {
      await axios.put(
        `http://localhost:3000/admin/update-user-by-id/${userId}`,
        { name, phone, oldPassword, newPassword },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setSuccessMessage("✅ User info updated successfully. Redirecting...");
      setUserInfo((prev) => ({ ...prev, oldPassword: "", newPassword: "" }));
      setTimeout(() => {
        navigate("/user-portal");
      }, 1500);
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message || "Failed to update user."
      );
    }
  };

  return (
    <div className="edit-user">
      <h1>Edit User Information</h1>
      {errorMessage && <p className="error-message">{errorMessage}</p>}
      {successMessage && <p className="success-message">{successMessage}</p>}
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="name">Name:</label>
          <input
            type="text"
            id="name"
            name="name"
            value={userInfo.name}
            onChange={handleChange}
            required
          />
        </div>
        <div className="form-group">
          <label htmlFor="phone">Phone:</label>
          <input
            type="text"
            id="phone"
            name="phone"
            value={userInfo.phone}
            onChange={handleChange}
            required
          />
        </div>
        <div className="form-group">
          <label htmlFor="oldPassword">Old Password:</label>
          <input
            type="password"
            id="oldPassword"
            name="oldPassword"
            value={userInfo.oldPassword}
            onChange={handleChange}
          />
        </div>
        <div className="form-group">
          <label htmlFor="newPassword">New Password:</label>
          <input
            type="password"
            id="newPassword"
            name="newPassword"
            value={userInfo.newPassword}
            onChange={handleChange}
          />
        </div>
        <button type="submit">Update Information</button>
      </form>
    </div>
  );
};

export default EditUser;
