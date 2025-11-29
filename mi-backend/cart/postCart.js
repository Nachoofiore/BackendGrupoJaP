const express = require("express");
const router = express.Router();
const db = require("../db.js");

router.post("/", (req, res) => {
  const { user_id, items, total } = req.body;

  if (!items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: "El carrito está vacío o es inválido" });
  }

  const sqlOrder = "INSERT INTO ordenes (usuario_id, total) VALUES (?, ?)";

  db.query(sqlOrder, [user_id, total], (err, result) => {
    if (err) {
      console.error("Error al guardar orden:", err);
      return res.status(500).json({ error: "No se pudo guardar la orden" });
    }

    const orderId = result.insertId;

    const sqlItem =
      "INSERT INTO orden_items (orden_id, producto_id, cantidad, precio_unitario) VALUES (?, ?, ?, ?)";

    items.forEach(item => {
      db.query(sqlItem, [orderId, item.id, item.cantidad, item.precio], err2 => {
        if (err2) console.error("Error guardando item:", err2);
      });
    });

    res.json({
      message: "Carrito guardado correctamente en MySQL",
      order_id: orderId
    });
  });
});

module.exports = router;
