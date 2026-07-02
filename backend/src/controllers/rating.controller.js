const prisma = require("../config/db");

/**
 * POST /api/ratings
 * Submit or update a rating (authenticated USER only).
 * Uses upsert to handle both create and update.
 */
const submitRating = async (req, res) => {
  try {
    const { storeId, ratingValue } = req.body;
    const userId = req.user.id;
    const storeIdNum = parseInt(storeId, 10);
    const ratingVal = parseInt(ratingValue, 10);

    // Verify store exists
    const store = await prisma.store.findUnique({
      where: { id: storeIdNum },
    });
    if (!store) {
      return res.status(404).json({ message: "Store not found." });
    }

    // Prevent store owners from rating their own store
    if (store.ownerId === userId) {
      return res.status(403).json({ message: "You cannot rate your own store." });
    }

    // Upsert rating (create if not exists, update if exists)
    const rating = await prisma.rating.upsert({
      where: {
        userId_storeId: {
          userId,
          storeId: storeIdNum,
        },
      },
      update: {
        ratingValue: ratingVal,
      },
      create: {
        userId,
        storeId: storeIdNum,
        ratingValue: ratingVal,
      },
      select: {
        id: true,
        userId: true,
        storeId: true,
        ratingValue: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return res.status(200).json({
      message: "Rating submitted successfully.",
      data: rating,
    });
  } catch (error) {
    console.error("Submit rating error:", error);
    return res.status(500).json({ message: "Internal server error." });
  }
};

/**
 * PUT /api/ratings/:id
 * Update an existing rating (owner of rating only).
 */
const updateRating = async (req, res) => {
  try {
    const { id } = req.params;
    const ratingId = parseInt(id, 10);
    const { ratingValue } = req.body;
    const ratingVal = parseInt(ratingValue, 10);
    const userId = req.user.id;

    if (isNaN(ratingId)) {
      return res.status(400).json({ message: "Invalid rating ID." });
    }

    // Find the existing rating
    const existingRating = await prisma.rating.findUnique({
      where: { id: ratingId },
    });

    if (!existingRating) {
      return res.status(404).json({ message: "Rating not found." });
    }

    // Check ownership
    if (existingRating.userId !== userId) {
      return res.status(403).json({ message: "You can only update your own ratings." });
    }

    // Update rating
    const updatedRating = await prisma.rating.update({
      where: { id: ratingId },
      data: { ratingValue: ratingVal },
      select: {
        id: true,
        userId: true,
        storeId: true,
        ratingValue: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return res.status(200).json({
      message: "Rating updated successfully.",
      data: updatedRating,
    });
  } catch (error) {
    console.error("Update rating error:", error);
    return res.status(500).json({ message: "Internal server error." });
  }
};

/**
 * GET /api/ratings/store/:storeId
 * Get all ratings for a store (for store owner dashboard).
 * Include user name and rating value.
 */
const getStoreRatings = async (req, res) => {
  try {
    const { storeId } = req.params;
    const storeIdNum = parseInt(storeId, 10);

    if (isNaN(storeIdNum)) {
      return res.status(400).json({ message: "Invalid store ID." });
    }

    // Verify store exists
    const store = await prisma.store.findUnique({
      where: { id: storeIdNum },
      select: { id: true, name: true },
    });

    if (!store) {
      return res.status(404).json({ message: "Store not found." });
    }

    // Fetch all ratings for the store
    const ratings = await prisma.rating.findMany({
      where: { storeId: storeIdNum },
      select: {
        id: true,
        ratingValue: true,
        createdAt: true,
        updatedAt: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    // Compute average
    const averageRating =
      ratings.length > 0
        ? ratings.reduce((sum, r) => sum + r.ratingValue, 0) / ratings.length
        : 0;

    return res.status(200).json({
      message: "Store ratings fetched successfully.",
      data: {
        store,
        averageRating: parseFloat(averageRating.toFixed(2)),
        totalRatings: ratings.length,
        ratings: ratings.map((r) => ({
          id: r.id,
          userName: r.user.name,
          userEmail: r.user.email,
          userId: r.user.id,
          ratingValue: r.ratingValue,
          createdAt: r.createdAt,
          updatedAt: r.updatedAt,
        })),
      },
    });
  } catch (error) {
    console.error("Get store ratings error:", error);
    return res.status(500).json({ message: "Internal server error." });
  }
};

module.exports = { submitRating, updateRating, getStoreRatings };
