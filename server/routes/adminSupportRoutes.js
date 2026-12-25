const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middlewares/authMiddleware");

// Import controllers
const {
  getCategories,
  getCategory,
  createCategory,
  updateCategory,
  deleteCategory,
} = require("../controllers/supportCategoryController");

const {
  getServices,
  getService,
  createService,
  updateService,
  deleteService,
} = require("../controllers/supportServiceController");

const {
  getOrganizations,
  getOrganization,
  createOrganization,
  updateOrganization,
  deleteOrganization,
} = require("../controllers/supportOrganizationController");

const {
  getRequests,
  getRequest,
  updateRequestStatus,
  getRequestStats,
} = require("../controllers/supportRequestController");

// ==================== ADMIN CATEGORY ROUTES ====================
router.get("/categories", protect, authorize("Admin", "Super Admin"), getCategories);
router.post("/category", protect, authorize("Admin", "Super Admin"), createCategory);
router.get("/categories/:id", protect, authorize("Admin", "Super Admin"), getCategory);
router.patch("/categories/:id", protect, authorize("Admin", "Super Admin"), updateCategory);
router.delete("/categories/:id", protect, authorize("Admin", "Super Admin"), deleteCategory);

// ==================== ADMIN SERVICE ROUTES ====================
router.get("/services", protect, authorize("Admin", "Super Admin"), getServices);
router.post("/service", protect, authorize("Admin", "Super Admin"), createService);
router.get("/services/:id", protect, authorize("Admin", "Super Admin"), getService);
router.patch("/services/:id", protect, authorize("Admin", "Super Admin"), updateService);
router.delete("/services/:id", protect, authorize("Admin", "Super Admin"), deleteService);

// ==================== ADMIN ORGANIZATION ROUTES ====================
router.get("/organizations", protect, authorize("Admin", "Super Admin"), getOrganizations);
router.post("/organization", protect, authorize("Admin", "Super Admin"), createOrganization);
router.get("/organizations/:id", protect, authorize("Admin", "Super Admin"), getOrganization);
router.patch("/organizations/:id", protect, authorize("Admin", "Super Admin"), updateOrganization);
router.delete("/organizations/:id", protect, authorize("Admin", "Super Admin"), deleteOrganization);

// ==================== ADMIN REQUEST ROUTES ====================
router.get("/requests", protect, authorize("Admin", "Super Admin"), getRequests);
router.get("/requests/stats", protect, authorize("Admin", "Super Admin"), getRequestStats);
router.get("/requests/:id", protect, authorize("Admin", "Super Admin"), getRequest);
router.patch("/requests/:id/status", protect, authorize("Admin", "Super Admin"), updateRequestStatus);

module.exports = router;
