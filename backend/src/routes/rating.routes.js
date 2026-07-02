const express = require("express");
const router = express.Router();
const { submitRating, updateRating, getStoreRatings } = require("../controllers/rating.controller");
const { authenticate, authorize } = require("../middleware/auth");
const { validateRating, validateUpdateRating } = require("../middleware/validate");

// POST /api/ratings - Submit rating (authenticated USER only)
router.post("/", authenticate, authorize("USER"), validateRating, submitRating);

// PUT /api/ratings/:id - Update existing rating (owner of rating only)
router.put("/:id", authenticate, authorize("USER"), validateUpdateRating, updateRating);

// GET /api/ratings/store/:storeId - Get all ratings for a store
router.get("/store/:storeId", authenticate, getStoreRatings);

module.exports = router;
