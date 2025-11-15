const express = require("express")
const router = express.Router();
const controller = require("../../controllers/adminController")
const verifyJWT = require("../../middleware/verifyJWT")

router.get("/get-all-users",verifyJWT, controller.getAllUsers)
router.get("/get-user-by-id/:id", verifyJWT, controller.getUserById)
router.delete("/delete-user-by-id/:id", verifyJWT, controller.deleteUserById);

router.put("/update-user-by-id/:id",verifyJWT, controller.updateUserInfo)
router.put("/update-property-status/:id", verifyJWT, controller.updatePropertyStatus);


module.exports = router;    