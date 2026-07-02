/**
 * Validation helpers for request data.
 * All validation is enforced server-side.
 */

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_REGEX = /^(?=.*[A-Z])(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{8,16}$/;

/**
 * Validate an email address.
 */
const isValidEmail = (email) => {
  return EMAIL_REGEX.test(email);
};

/**
 * Validate a password: 8-16 chars, at least one uppercase, at least one special char.
 */
const isValidPassword = (password) => {
  return PASSWORD_REGEX.test(password);
};

/**
 * Validate a name: min 20 chars, max 60 chars.
 */
const isValidName = (name) => {
  return typeof name === "string" && name.length >= 20 && name.length <= 60;
};

/**
 * Validate an address: max 400 chars.
 */
const isValidAddress = (address) => {
  return typeof address === "string" && address.length <= 400;
};

/**
 * Validate signup request body.
 */
const validateSignup = (req, res, next) => {
  const { name, email, password, address } = req.body;
  const errors = [];

  if (!name) {
    errors.push("Name is required.");
  } else if (!isValidName(name)) {
    errors.push("Name must be between 20 and 60 characters.");
  }

  if (!email) {
    errors.push("Email is required.");
  } else if (!isValidEmail(email)) {
    errors.push("Invalid email format.");
  }

  if (!password) {
    errors.push("Password is required.");
  } else if (!isValidPassword(password)) {
    errors.push("Password must be 8-16 characters with at least one uppercase letter and one special character.");
  }

  if (!address) {
    errors.push("Address is required.");
  } else if (!isValidAddress(address)) {
    errors.push("Address must not exceed 400 characters.");
  }

  if (errors.length > 0) {
    return res.status(400).json({ message: "Validation failed.", errors });
  }

  next();
};

/**
 * Validate login request body.
 */
const validateLogin = (req, res, next) => {
  const { email, password } = req.body;
  const errors = [];

  if (!email) {
    errors.push("Email is required.");
  } else if (!isValidEmail(email)) {
    errors.push("Invalid email format.");
  }

  if (!password) {
    errors.push("Password is required.");
  }

  if (errors.length > 0) {
    return res.status(400).json({ message: "Validation failed.", errors });
  }

  next();
};

/**
 * Validate change password request body.
 */
const validateChangePassword = (req, res, next) => {
  const { oldPassword, newPassword } = req.body;
  const errors = [];

  if (!oldPassword) {
    errors.push("Old password is required.");
  }

  if (!newPassword) {
    errors.push("New password is required.");
  } else if (!isValidPassword(newPassword)) {
    errors.push("New password must be 8-16 characters with at least one uppercase letter and one special character.");
  }

  if (errors.length > 0) {
    return res.status(400).json({ message: "Validation failed.", errors });
  }

  next();
};

/**
 * Validate create user request body (admin creating user with any role).
 */
const validateCreateUser = (req, res, next) => {
  const { name, email, password, address, role } = req.body;
  const errors = [];
  const validRoles = ["ADMIN", "USER", "STORE_OWNER"];

  if (!name) {
    errors.push("Name is required.");
  } else if (!isValidName(name)) {
    errors.push("Name must be between 20 and 60 characters.");
  }

  if (!email) {
    errors.push("Email is required.");
  } else if (!isValidEmail(email)) {
    errors.push("Invalid email format.");
  }

  if (!password) {
    errors.push("Password is required.");
  } else if (!isValidPassword(password)) {
    errors.push("Password must be 8-16 characters with at least one uppercase letter and one special character.");
  }

  if (!address) {
    errors.push("Address is required.");
  } else if (!isValidAddress(address)) {
    errors.push("Address must not exceed 400 characters.");
  }

  if (role && !validRoles.includes(role)) {
    errors.push("Role must be one of: ADMIN, USER, STORE_OWNER.");
  }

  if (errors.length > 0) {
    return res.status(400).json({ message: "Validation failed.", errors });
  }

  next();
};

/**
 * Validate create store request body.
 */
const validateCreateStore = (req, res, next) => {
  const { name, email, address, ownerId } = req.body;
  const errors = [];

  if (!name) {
    errors.push("Store name is required.");
  } else if (!isValidName(name)) {
    errors.push("Store name must be between 20 and 60 characters.");
  }

  if (!email) {
    errors.push("Store email is required.");
  } else if (!isValidEmail(email)) {
    errors.push("Invalid email format.");
  }

  if (!address) {
    errors.push("Store address is required.");
  } else if (!isValidAddress(address)) {
    errors.push("Store address must not exceed 400 characters.");
  }

  if (!ownerId) {
    errors.push("Owner ID is required.");
  } else if (!Number.isInteger(Number(ownerId)) || Number(ownerId) <= 0) {
    errors.push("Owner ID must be a positive integer.");
  }

  if (errors.length > 0) {
    return res.status(400).json({ message: "Validation failed.", errors });
  }

  next();
};

/**
 * Validate rating submission request body.
 */
const validateRating = (req, res, next) => {
  const { storeId, ratingValue } = req.body;
  const errors = [];

  if (!storeId) {
    errors.push("Store ID is required.");
  } else if (!Number.isInteger(Number(storeId)) || Number(storeId) <= 0) {
    errors.push("Store ID must be a positive integer.");
  }

  if (ratingValue === undefined || ratingValue === null) {
    errors.push("Rating value is required.");
  } else {
    const val = Number(ratingValue);
    if (!Number.isInteger(val) || val < 1 || val > 5) {
      errors.push("Rating value must be an integer between 1 and 5.");
    }
  }

  if (errors.length > 0) {
    return res.status(400).json({ message: "Validation failed.", errors });
  }

  next();
};

/**
 * Validate rating update request body.
 */
const validateUpdateRating = (req, res, next) => {
  const { ratingValue } = req.body;
  const errors = [];

  if (ratingValue === undefined || ratingValue === null) {
    errors.push("Rating value is required.");
  } else {
    const val = Number(ratingValue);
    if (!Number.isInteger(val) || val < 1 || val > 5) {
      errors.push("Rating value must be an integer between 1 and 5.");
    }
  }

  if (errors.length > 0) {
    return res.status(400).json({ message: "Validation failed.", errors });
  }

  next();
};

module.exports = {
  validateSignup,
  validateLogin,
  validateChangePassword,
  validateCreateUser,
  validateCreateStore,
  validateRating,
  validateUpdateRating,
  isValidEmail,
  isValidPassword,
  isValidName,
  isValidAddress,
};
