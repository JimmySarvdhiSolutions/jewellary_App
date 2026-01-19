const pool = require("../config/db");

// PLACE ORDER 
exports.placeOrder = async(req, res) => {
    const client = await pool.connect();

    try {
        const userId = req.user.id;
        await client.query("BEGIN");

        const cartItems = await client.query(
            `SELECT c.product_id, c.quantity, p.price
       FROM cart c
       JOIN products p ON p.id = c.product_id
       WHERE c.user_id = $1`, [userId]
        );

        if (cartItems.rows.length === 0) {
            return res.status(400).json({ message: "Cart is empty" });
        }

        const totalAmount = cartItems.rows.reduce(
            (sum, item) => sum + item.price * item.quantity,
            0
        );

        const orderResult = await client.query(
            `INSERT INTO orders (user_id, total_amount)
       VALUES ($1, $2)
       RETURNING id`, [userId, totalAmount]
        );

        const orderId = orderResult.rows[0].id;

        for (const item of cartItems.rows) {
            await client.query(
                `INSERT INTO order_items (order_id, product_id, quantity, price)
         VALUES ($1, $2, $3, $4)`, [orderId, item.product_id, item.quantity, item.price]
            );
        }

        await client.query("DELETE FROM cart WHERE user_id = $1", [userId]);
        await client.query("COMMIT");

        res.status(201).json({ message: "Order placed successfully", orderId });
    } catch (error) {
        await client.query("ROLLBACK");
        res.status(500).json({ error: error.message });
    } finally {
        client.release();
    }
};
// GET USER ORDERS 
exports.getMyOrders = async(req, res) => {
    try {
        const userId = req.user.id;

        const result = await pool.query(
            `SELECT * FROM orders
       WHERE user_id = $1
       ORDER BY created_at DESC`, [userId]
        );

        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
// ADMIN: GET ALL ORDERS 
exports.getAllOrders = async(req, res) => {
    try {
        const result = await pool.query(
            `SELECT o.id, o.total_amount, o.status, o.created_at,
              u.id AS user_id, u.name, u.email
       FROM orders o
       JOIN users u ON o.user_id = u.id
       ORDER BY o.created_at DESC`
        );

        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};