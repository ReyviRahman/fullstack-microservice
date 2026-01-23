const db = require('../config/db');
const bcrypt = require('bcrypt'); 

exports.getAllProducts = async (req, res) => {
    try {
        res.json({ message: "Get Producssd"});
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.postProduct = async (req, res) => {
    try {
        res.json({ message: "Post Producssd"});
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.putProduct = async (req, res) => {
    try {
        res.json({ message: "Post Producssd"});
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.deleteProduct = async (req, res) => {
    try {
        res.json({ message: "Post Producssd"});
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};