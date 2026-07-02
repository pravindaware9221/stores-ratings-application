const bcrypt = require("bcryptjs");
const prisma = require("../config/db");

/**
 * GET /api/users
 * List users with optional filters (name, email, address, role),
 * sorting (sortBy, sortOrder), and pagination (page, limit).
 * Admin only.
 */
const getUsers = async (req, res) => {
  try {
    const {
      name,
      email,
      address,
      role,
      sortBy = "id",
      sortOrder = "asc",
      page = 1,
      limit = 10,
    } = req.query;

    // Build filter conditions
    const where = {};

    if (name) {
      where.name = { contains: name };
    }
    if (email) {
      where.email = { contains: email };
    }
    if (address) {
      where.address = { contains: address };
    }
    if (role) {
      where.role = role;
    }

    // Validate sort field
    const allowedSortFields = ["id", "name", "email", "role", "createdAt"];
    const orderField = allowedSortFields.includes(sortBy) ? sortBy : "id";
    const orderDirection = sortOrder.toLowerCase() === "desc" ? "desc" : "asc";

    // Pagination
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
    const skip = (pageNum - 1) * limitNum;

    // Execute queries
    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        select: {
          id: true,
          name: true,
          email: true,
          address: true,
          role: true,
          createdAt: true,
          updatedAt: true,
          store: {
            select: {
              ratings: {
                select: {
                  ratingValue: true,
                },
              },
            },
          },
        },
        orderBy: { [orderField]: orderDirection },
        skip,
        take: limitNum,
      }),
      prisma.user.count({ where }),
    ]);

    const usersWithRatings = users.map((u) => {
      let storeRating = null;
      if (u.role === "STORE_OWNER" && u.store) {
        const ratings = u.store.ratings;
        storeRating = ratings.length > 0
          ? ratings.reduce((sum, r) => sum + r.ratingValue, 0) / ratings.length
          : 0;
      }
      return {
        id: u.id,
        name: u.name,
        email: u.email,
        address: u.address,
        role: u.role,
        storeRating: storeRating !== null ? parseFloat(storeRating.toFixed(2)) : null,
        createdAt: u.createdAt,
        updatedAt: u.updatedAt,
      };
    });

    return res.status(200).json({
      message: "Users fetched successfully.",
      data: usersWithRatings,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    console.error("Get users error:", error);
    return res.status(500).json({ message: "Internal server error." });
  }
};

/**
 * GET /api/users/:id
 * Get user detail. If STORE_OWNER, include their store's average rating.
 * Admin only.
 */
const getUserById = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = parseInt(id, 10);

    if (isNaN(userId)) {
      return res.status(400).json({ message: "Invalid user ID." });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        address: true,
        role: true,
        createdAt: true,
        updatedAt: true,
        store: {
          select: {
            id: true,
            name: true,
            email: true,
            address: true,
            ratings: {
              select: {
                ratingValue: true,
              },
            },
          },
        },
      },
    });

    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    // Build response
    const response = {
      id: user.id,
      name: user.name,
      email: user.email,
      address: user.address,
      role: user.role,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };

    // If STORE_OWNER with a store, include average rating
    if (user.role === "STORE_OWNER" && user.store) {
      const ratings = user.store.ratings;
      const averageRating =
        ratings.length > 0
          ? ratings.reduce((sum, r) => sum + r.ratingValue, 0) / ratings.length
          : 0;

      response.store = {
        id: user.store.id,
        name: user.store.name,
        email: user.store.email,
        address: user.store.address,
        averageRating: parseFloat(averageRating.toFixed(2)),
        totalRatings: ratings.length,
      };
    }

    return res.status(200).json({
      message: "User fetched successfully.",
      data: response,
    });
  } catch (error) {
    console.error("Get user by ID error:", error);
    return res.status(500).json({ message: "Internal server error." });
  }
};

/**
 * POST /api/users
 * Create user with any role (admin can create ADMIN, USER, STORE_OWNER).
 * Admin only.
 */
const createUser = async (req, res) => {
  try {
    const { name, email, password, address, role = "USER" } = req.body;

    // Check if email already exists
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(409).json({ message: "Email already registered." });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        address,
        role,
      },
      select: {
        id: true,
        name: true,
        email: true,
        address: true,
        role: true,
        createdAt: true,
      },
    });

    return res.status(201).json({
      message: "User created successfully.",
      data: user,
    });
  } catch (error) {
    console.error("Create user error:", error);
    return res.status(500).json({ message: "Internal server error." });
  }
};

module.exports = { getUsers, getUserById, createUser };
