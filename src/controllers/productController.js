const pool = require("../config/db");

//  CREATE PRODUCT 
exports.createProduct = async(req, res) => {
    try {
        const { name, type, color, weight, price, clarity, carat, stock } = req.body;

        const result = await pool.query(
            `INSERT INTO products 
      (name, type, color, weight, price, clarity, carat, stock)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
      RETURNING *`, [name, type, color, weight, price, clarity, carat, stock]
        );

        res.status(201).json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// GET ALL PRODUCTS (PAGINATION + SEARCH) 
exports.getAllProducts = async(req, res) => {
    try {
        const { page = 1, limit = 10, search = "" } = req.query;
        const offset = (page - 1) * limit;

        const result = await pool.query(
            `SELECT * FROM products
       WHERE name ILIKE $1 OR type ILIKE $1
       ORDER BY created_at DESC
       LIMIT $2 OFFSET $3`, [`%${search}%`, limit, offset]
        );

        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// GET SINGLE PRODUCT 
exports.getProductById = async(req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            "SELECT * FROM products WHERE id = $1", [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: "Product not found" });
        }

        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

//  UPDATE PRODUCT 
exports.updateProduct = async(req, res) => {
    try {
        const { id } = req.params;
        const { name, price, stock } = req.body;

        const result = await pool.query(
            `UPDATE products
       SET name=$1, price=$2, stock=$3
       WHERE id=$4
       RETURNING *`, [name, price, stock, id]
        );

        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// DELETE PRODUCT 
exports.deleteProduct = async(req, res) => {
    try {
        const { id } = req.params;

        await pool.query("DELETE FROM products WHERE id=$1", [id]);

        res.json({ message: "Product deleted successfully" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};