const express = require("express");
const {
  getAllProducts,
  getProductById,
  filterByCategory,
  addProduct,
} = require("../data/productsStore");

const router = express.Router();

/**
 * Validate incoming product payload for POST /products.
 * Keeps validation intentionally minimal for the test.
 * @param {any} body
 * @returns {{valid: boolean, errors: string[]}}
 */
function validateProductPayload(body) {
  const errors = [];
  const title = typeof body.title === "string" && body.title.trim().length > 0;
  const description =
    typeof body.description === "string" && body.description.trim().length > 0;
  const priceIsNumber =
    body.price !== undefined && !Number.isNaN(Number(body.price));
  const pricePositive = priceIsNumber && Number(body.price) >= 0;

  if (!title) errors.push("title is required");
  if (!description) errors.push("description is required");
  if (!priceIsNumber) errors.push("price must be a number");
  else if (!pricePositive) errors.push("price must be >= 0");

  return { valid: errors.length === 0, errors };
}

/**
 * GET /products
 * Optional: filter by category via query param (?category=Apparel)
 */
router.get("/products", async (req, res) => {
  try {
    const { category } = req.query || {};
    const products = category
      ? await filterByCategory(category)
      : await getAllProducts();
    res.status(200).json({ success: true, products });
  } catch (err) {
    res
      .status(500)
      .json({ success: false, message: "Failed to fetch products" });
  }
});

/**
 * GET /products/:id
 * Return a single product by id.
 */
router.get("/products/:id", async (req, res) => {
  try {
    const product = await getProductById(req.params.id);
    if (!product) {
      return res
        .status(404)
        .json({ success: false, message: "Product not found" });
    }
    res.status(200).json({ success: true, product });
  } catch (err) {
    res
      .status(500)
      .json({ success: false, message: "Failed to fetch product" });
  }
});

/**
 * POST /products
 * Create a new product backed by the JSON data store.
 */
router.post("/products", async (req, res) => {
  try {
    const { valid, errors } = validateProductPayload(req.body || {});
    if (!valid) {
      return res.status(400).json({ success: false, errors });
    }
    const created = await addProduct(req.body);
    res.status(201).json({ success: true, product: created });
  } catch (err) {
    res
      .status(500)
      .json({ success: false, message: "Failed to create product" });
  }
});

module.exports = router;
