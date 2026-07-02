const prisma = require("../config/db");

/**
 * GET /api/stores
 * List all stores with computed average rating.
 * If authenticated user, include their submitted rating for each store.
 * Supports search by name/address and sorting.
 */
const getStores = async (req, res) => {
  try {
    const {
      name,
      address,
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
    if (address) {
      where.address = { contains: address };
    }

    // Validate sort field
    const allowedSortFields = ["id", "name", "email", "createdAt"];
    const orderField = allowedSortFields.includes(sortBy) ? sortBy : "id";
    const orderDirection = sortOrder.toLowerCase() === "desc" ? "desc" : "asc";

    // Pagination
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
    const skip = (pageNum - 1) * limitNum;

    // Remove unused ratingInclude

    const [stores, total] = await Promise.all([
      prisma.store.findMany({
        where,
        select: {
          id: true,
          name: true,
          email: true,
          address: true,
          ownerId: true,
          createdAt: true,
          updatedAt: true,
          owner: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
          ratings: {
            select: {
              id: true,
              userId: true,
              ratingValue: true,
            },
          },
        },
        orderBy: { [orderField]: orderDirection },
        skip,
        take: limitNum,
      }),
      prisma.store.count({ where }),
    ]);

    // Compute average rating and user's rating for each store
    const userId = req.user?.id;

    const storesWithRatings = stores.map((store) => {
      const ratings = store.ratings;
      const averageRating =
        ratings.length > 0
          ? ratings.reduce((sum, r) => sum + r.ratingValue, 0) / ratings.length
          : 0;

      const result = {
        id: store.id,
        name: store.name,
        email: store.email,
        address: store.address,
        ownerId: store.ownerId,
        owner: store.owner,
        averageRating: parseFloat(averageRating.toFixed(2)),
        totalRatings: ratings.length,
        createdAt: store.createdAt,
        updatedAt: store.updatedAt,
      };

      // Include user's own rating if authenticated
      if (userId) {
        const userRating = ratings.find((r) => r.userId === userId);
        result.userRating = userRating
          ? { id: userRating.id, ratingValue: userRating.ratingValue }
          : null;
      }

      return result;
    });

    return res.status(200).json({
      message: "Stores fetched successfully.",
      data: storesWithRatings,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    console.error("Get stores error:", error);
    return res.status(500).json({ message: "Internal server error." });
  }
};

/**
 * GET /api/stores/:id
 * Store detail with average rating.
 */
const getStoreById = async (req, res) => {
  try {
    const { id } = req.params;
    const storeId = parseInt(id, 10);

    if (isNaN(storeId)) {
      return res.status(400).json({ message: "Invalid store ID." });
    }

    const store = await prisma.store.findUnique({
      where: { id: storeId },
      select: {
        id: true,
        name: true,
        email: true,
        address: true,
        ownerId: true,
        createdAt: true,
        updatedAt: true,
        owner: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        ratings: {
          select: {
            id: true,
            userId: true,
            ratingValue: true,
            user: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
    });

    if (!store) {
      return res.status(404).json({ message: "Store not found." });
    }

    const ratings = store.ratings;
    const averageRating =
      ratings.length > 0
        ? ratings.reduce((sum, r) => sum + r.ratingValue, 0) / ratings.length
        : 0;

    const response = {
      id: store.id,
      name: store.name,
      email: store.email,
      address: store.address,
      ownerId: store.ownerId,
      owner: store.owner,
      averageRating: parseFloat(averageRating.toFixed(2)),
      totalRatings: ratings.length,
      ratings: ratings.map((r) => ({
        id: r.id,
        userId: r.userId,
        userName: r.user.name,
        ratingValue: r.ratingValue,
      })),
      createdAt: store.createdAt,
      updatedAt: store.updatedAt,
    };

    // Include user's own rating if authenticated
    if (req.user?.id) {
      const userRating = ratings.find((r) => r.userId === req.user.id);
      response.userRating = userRating
        ? { id: userRating.id, ratingValue: userRating.ratingValue }
        : null;
    }

    return res.status(200).json({
      message: "Store fetched successfully.",
      data: response,
    });
  } catch (error) {
    console.error("Get store by ID error:", error);
    return res.status(500).json({ message: "Internal server error." });
  }
};

/**
 * POST /api/stores
 * Create store (admin only). Fields: name, email, address, ownerId.
 */
const createStore = async (req, res) => {
  try {
    const { name, email, address, ownerId } = req.body;
    const ownerIdNum = parseInt(ownerId, 10);

    // Verify owner exists and is a STORE_OWNER
    const owner = await prisma.user.findUnique({ where: { id: ownerIdNum } });
    if (!owner) {
      return res.status(404).json({ message: "Owner user not found." });
    }
    if (owner.role !== "STORE_OWNER") {
      return res.status(400).json({ message: "Owner must have STORE_OWNER role." });
    }

    // Check if owner already has a store
    const existingOwnerStore = await prisma.store.findUnique({
      where: { ownerId: ownerIdNum },
    });
    if (existingOwnerStore) {
      return res.status(409).json({ message: "This owner already has a store." });
    }

    // Check if store email already exists
    const existingStore = await prisma.store.findUnique({ where: { email } });
    if (existingStore) {
      return res.status(409).json({ message: "Store email already registered." });
    }

    // Create the store
    const store = await prisma.store.create({
      data: {
        name,
        email,
        address,
        ownerId: ownerIdNum,
      },
      select: {
        id: true,
        name: true,
        email: true,
        address: true,
        ownerId: true,
        createdAt: true,
        owner: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    return res.status(201).json({
      message: "Store created successfully.",
      data: store,
    });
  } catch (error) {
    console.error("Create store error:", error);
    if (error.code === "P2002") {
      return res.status(409).json({ message: "Store with this email already exists." });
    }
    return res.status(500).json({ message: "Internal server error." });
  }
};

module.exports = { getStores, getStoreById, createStore };
