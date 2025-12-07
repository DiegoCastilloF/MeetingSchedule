// models/User.js
const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
    username: { type: String, required: true },
    nombre: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },

    role: { 
        type: String, 
        enum: ['manager', 'miembro'], 
        required: true 
    },

    group: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'Group', 
        default: null 
    },

    availability: [
        {
            date: String,
            slots: [{ start: String, end: String }]
        }
    ]
});

module.exports = mongoose.model('User', UserSchema);
