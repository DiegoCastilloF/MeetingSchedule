const express = require('express');
const router = express.Router();
const User = require('../models/User');
const bcrypt = require('bcrypt');

// Registro
router.post('/register', async (req,res) => {
    try {
        const { username, nombre, email, password, role } = req.body;
        const hashed = await bcrypt.hash(password, 10);
        const user = new User({ username, nombre, email, password: hashed, role });
        await user.save();
        res.json({ message: "Usuario registrado", user: { _id: user._id, nombre: user.nombre, username: user.username, role: user.role } });
    } catch(err) {
        res.status(500).json({ error: err.message });
    }
});

// Login
router.post('/login', async (req,res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });
        if(!user) return res.status(400).json({ error: "Usuario no encontrado" });

        const valid = await bcrypt.compare(password, user.password);
        if(!valid) return res.status(400).json({ error: "Contraseña incorrecta" });

        res.json({ message: "Login exitoso", user: { _id: user._id, nombre: user.nombre, username: user.username, role: user.role } });
    } catch(err) {
        res.status(500).json({ error: err.message });
    }
});

// Ruta de prueba
router.get('/test', (req, res) => {
    res.send('Auth funcionando');
});

module.exports = router;
