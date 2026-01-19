const express = require("express");
const router = express.Router();

const {
    placeOrder,
    getMyOrders,
    getAllOrders,
} = require("../controllers/orderController");

const { protect, adminOnly } = require("../middleware/authMiddleware");

// USER
router.post("/", protect, placeOrder);
router.get("/", protect, getMyOrders);

// ADMIN
router.get("/all", protect, adminOnly, getAllOrders);

module.exports = router;