const express = require("express");
const router = express.Router();
const { signup, login, changePassword } = require("../controllers/auth.controller");
const { authenticate } = require("../middleware/auth");
const { validateSignup, validateLogin, validateChangePassword } = require("../middleware/validate");

// POST /api/auth/signup - Normal user registration
router.post("/signup", validateSignup, signup);

// POST /api/auth/login - Login and get JWT token
router.post("/login", validateLogin, login);

// PUT /api/auth/change-password - Change password (requires auth)
router.put("/change-password", authenticate, validateChangePassword, changePassword);

module.exports = router;
