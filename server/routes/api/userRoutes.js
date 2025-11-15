const router = require("express").Router();
const userController = require("../../controllers/userController");
const verifyJWT = require("../../middleware/verifyJWT");


router.post("/signup", userController.signup);
router.post("/login", userController.login);
router.post("/logout", userController.logout);
// router.get("/refresh-token", verifyJWT, controller.handleRefreshToken);
router.post('/favorites/:propertyId', verifyJWT, userController.addFavoriteProperty);
router.delete('/favorites/:propertyId', verifyJWT, userController.removeFavoriteProperty);
router.get('/favorites', verifyJWT, userController.getFavoriteProperties);

module.exports = router;
