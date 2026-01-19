const pool = require("../config/db");

//  ADD TO CART
exports.addToCart = async(req, res) => {
    try {
        const userId = req.user.id;
        const { product_id, quantity } = req.body;

        await pool.query(
            `INSERT INTO cart (user_id, product_id, quantity)
       VALUES ($1, $2, $3)
       ON CONFLICT (user_id, product_id)
       DO UPDATE SET quantity = cart.quantity + $3`, [userId, product_id, quantity]
        );

        res.json({ message: "Product added to cart" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// GET CART 
exports.getCart = async(req, res) => {
    try {
        const userId = req.user.id;

        const result = await pool.query(
            `SELECT c.id, p.name, p.price, c.quantity
       FROM cart c
       JOIN products p ON p.id = c.product_id
       WHERE c.user_id = $1`, [userId]
        );

        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// REMOVE FROM CART 
exports.removeFromCart = async(req, res) => {
    try {
        const { id } = req.params;

        await pool.query("DELETE FROM cart WHERE id=$1", [id]);

        res.json({ message: "Item removed from cart" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};