const express = require("express");
const router = express.Router();
const { getUsers, getUserById, createUser } = require("../controllers/user.controller");
const { authenticate, authorize } = require("../middleware/auth");
const { validateCreateUser } = require("../middleware/validate");

// All user routes require authentication + ADMIN role
router.use(authenticate, authorize("ADMIN"));

// GET /api/users - List users with filters, sorting, pagination
router.get("/", getUsers);

// GET /api/users/:id - User detail (with store avg rating if STORE_OWNER)
router.get("/:id", getUserById);

// POST /api/users - Create user with any role
router.post("/", validateCreateUser, createUser);

module.exports = router;
