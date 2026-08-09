const express = require("express");
const cors = require("cors");
const { createOrder, getOrderById, getAllOrders } = require("./db");

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

// Basic health check — handy for confirming the server is alive (and later, for load balancers)
app.get("/api/health", (req, res) => {
  res.json({ version: "1.0.1" });
});

// Create a new order
app.post("/api/orders", async (req, res) => {
  try {
    const { items, total } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: "Order must include at least one item." });
    }
    if (typeof total !== "number" || total <= 0) {
      return res.status(400).json({ error: "Order total must be a positive number." });
    }

    const { id } = await createOrder(items, total);
    res.status(201).json({
      orderId: id,
      status: "confirmed",
      message: `Order #${id} confirmed.`,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Something went wrong saving your order." });
  }
});

// Look up a single order
app.get("/api/orders/:id", async (req, res) => {
  try {
    const order = await getOrderById(req.params.id);
    if (!order) {
      return res.status(404).json({ error: "Order not found." });
    }
    res.json(order);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Something went wrong fetching the order." });
  }
});

// List all orders (simple admin view)
app.get("/api/orders", async (req, res) => {
  try {
    const orders = await getAllOrders();
    res.json(orders);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Something went wrong fetching orders." });
  }
});

app.listen(PORT, () => {
  console.log(`Musafir Cafe API running on port ${PORT}`);
});
