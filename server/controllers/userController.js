const User = require('../models/users');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

class Controller {
  hashPassword = async (password) => {
    try {
      const salt = await bcrypt.genSalt(12);
      const hashedPassword = await bcrypt.hash(password, salt);
      return hashedPassword;
    } catch (error) {
      return res.status(500).json({
        message: `Error ${error}`,
        success: false,
      });
    }
  };

  signup = async (req, res) => {
    try {
      bcrypt.hash(req.body.password, 12, async (err, hash) => {
        if (err) {
          return res.status(500).json({
            message: `Error ${err}`,
            success: false,
          });
        } else {
          try {
            const newUser = await User.create({
              ...req.body,
              isVerified: false,
              freePost: true, // Set freePost by default
              password: hash,
            });

            return res.status(201).json({
              message: "User Created Successfully",
              success: true,
              data: newUser,
            });
          } catch (error) {
            return res.status(500).json({
              message: `Error ${error}`,
              success: false,
            });
          }
        }
      });
    } catch (error) {
      return res.status(500).json({
        message: `Error ${error}`,
        success: false,
      });
    }
  };

  login = async (req, res) => {
    try {
      const { email, password } = req.body;
      const userLogin = await User.findOne({ email });

      if (!userLogin) {
        return res.status(400).json({
          message: "Email Not Found",
          success: false,
        });
      }

      if (userLogin.isDeleted) {
        return res.status(403).json({
          message: "This Account Is Forbidden",
          success: false,
        });
      }

      const isMatch = await bcrypt.compare(password, userLogin.password);
      if (!isMatch) {
        return res.status(401).json({
          message: "Not Allowed",
          success: false,
        });
      }

      // Create Access Token
      const accessToken = jwt.sign(
        {
          _id: userLogin._id,
          email: userLogin.email,
          role: userLogin.role,
        },
        process.env.ACCESS_TOKEN_SECRET,
        { expiresIn: "12h" }
      );

      // Create Refresh Token
      const refreshToken = jwt.sign(
        {
          userId: userLogin._id,
          email: userLogin.email,
          role: userLogin.role,
        },
        process.env.REFRESH_TOKEN_SECRET,
        { expiresIn: "40d" }
      );

      userLogin.refreshToken = refreshToken;
      await userLogin.save();

      res.cookie("jwt", refreshToken, {
        httpOnly: true,
        sameSite: "None",
        // secure: true, // enable in production
        maxAge: 3888000000,
      });

      return res.status(200).json({
        message: "User Logged In",
        success: true,
        data: {
          _id: userLogin._id,
          name: userLogin.name,
          email: userLogin.email,
          role: userLogin.role,
          freePost: userLogin.freePost, // ✅ Include freePost
        },
        accessToken,
      });
    } catch (error) {
      return res.status(500).json({
        message: `Error ${error}`,
        success: false,
      });
    }
  };

  handleRefreshToken = async (req, res) => {
    try {
      const cookies = req.headers.cookies;
      if (!cookies) {
        return res.status(400).json({
          message: "No refresh token provided",
          success: false,
        });
      }

      const refreshToken = cookies.split("=")[1];
      const foundUser = await User.findOne({ refreshToken });

      if (!foundUser) {
        return res.status(403).json({
          message: "Forbidden",
          success: false,
        });
      }

      jwt.verify(
        refreshToken,
        process.env.REFRESH_TOKEN_SECRET,
        (err, decoded) => {
          if (err || foundUser.email !== decoded.email) {
            return res.status(403).json({
              message: "Forbidden",
              success: false,
            });
          }

          const accessToken = jwt.sign(
            {
              userId: decoded._id,
              email: decoded.email,
            },
            process.env.ACCESS_TOKEN_SECRET,
            { expiresIn: "12h" }
          );

          res.json({ accessToken });
        }
      );
    } catch (error) {
      return res.status(500).json({
        message: `Error ${error}`,
        success: false,
      });
    }
  };

  logout = async (req, res) => {
    try {
      const cookie = req.headers.cookies;
      if (!cookie) {
        return res.status(400).json({
          message: "JWT Token Not Found",
          success: false,
        });
      }

      const refreshToken = cookie.split("=")[1];
      const foundUser = await User.findOne({ refreshToken });

      if (foundUser) {
        foundUser.refreshToken = "";
        await foundUser.save();

        res.clearCookie("jwt", {
          httpOnly: true,
          sameSite: "None",
          // secure: true,
        });
      }

      return res.status(200).json({
        message: "User Logout Successfully",
        success: true,
      });
    } catch (error) {
      return res.status(500).json({
        message: `Error ${error}`,
        success: false,
      });
    }
  };

  addFavoriteProperty = async (req, res) => {
    const userId = req.user._id;
    const propertyId = req.params.propertyId;

    try {
      const user = await User.findById(userId);

      if (user.favoriteProperties.includes(propertyId)) {
        return res.status(400).json({ message: "Already in favorites", success: false });
      }

      user.favoriteProperties.push(propertyId);
      await user.save();

      res.status(200).json({ message: "Property added to favorites", success: true });
    } catch (error) {
      res.status(500).json({ message: `Error: ${error.message}`, success: false });
    }
  };

  removeFavoriteProperty = async (req, res) => {
    const userId = req.user._id;
    const propertyId = req.params.propertyId;

    try {
      const user = await User.findById(userId);
      user.favoriteProperties = user.favoriteProperties.filter(
        (id) => id.toString() !== propertyId
      );
      await user.save();

      res.status(200).json({ message: "Property removed from favorites", success: true });
    } catch (error) {
      res.status(500).json({ message: `Error: ${error.message}`, success: false });
    }
  };

  getFavoriteProperties = async (req, res) => {
    const userId = req.user._id;

    try {
      const user = await User.findById(userId).populate("favoriteProperties");
      res.status(200).json({ favorites: user.favoriteProperties, success: true });
    } catch (error) {
      res.status(500).json({ message: `Error: ${error.message}`, success: false });
    }
  };
}

const controller = new Controller();
module.exports = controller;
