const mongoose = require('mongoose');

const slotSchema = new mongoose.Schema({
    start: { type: String, required: true }, // hora inicio HH:MM
    end: { type: String, required: true }    // hora fin HH:MM
});

const availabilitySchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    group: { type: mongoose.Schema.Types.ObjectId, ref: 'Group', required: true },
    date: { type: String, required: true }, // YYYY-MM-DD
    slots: [slotSchema]
});

module.exports = mongoose.model('Availability', availabilitySchema);
