// routes/availability.js
const express = require('express');
const router = express.Router();
const Availability = require('../models/Availability');
const User = require('../models/User');

// Registrar disponibilidad
router.post('/set', async (req, res) => {
    try {
        const { userId, group, date, slots } = req.body;

        if(!userId || !group || !date || !slots) {
            return res.status(400).json({ error: 'Faltan datos' });
        }

        // Guardar disponibilidad 
        let entry = await Availability.findOne({ user: userId, group, date });
        if(!entry){
            entry = new Availability({ user: userId, group, date, slots });
        } else {
            entry.slots.push(...slots);
        }

        await entry.save();
        res.json({ message: 'Disponibilidad registrada correctamente' });
    } catch(err) {
        res.status(500).json({ error: err.message });
    }
});

// Obtener disponibilidad de un grupo
router.get('/group/:groupId', async (req, res) => {
    try {
        const { groupId } = req.params;
        const data = await Availability.find({ group: groupId }).populate('user', 'nombre username');
        res.json(data);
    } catch(err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
