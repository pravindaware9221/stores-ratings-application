const express = require("express");
const router = express.Router();
const { getStores, getStoreById, createStore } = require("../controllers/store.controller");
const { authenticate, authorize, optionalAuth } = require("../middleware/auth");
const { validateCreateStore } = require("../middleware/validate");

// GET /api/stores - List stores (optionally authenticated to see user's own ratings)
router.get("/", optionalAuth, getStores);

// GET /api/stores/:id - Store detail with average rating
router.get("/:id", optionalAuth, getStoreById);

// POST /api/stores - Create store (admin only)
router.post("/", authenticate, authorize("ADMIN"), validateCreateStore, createStore);

module.exports = router;
