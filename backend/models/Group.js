const mongoose = require('mongoose');

const GroupSchema = new mongoose.Schema({
    name: String,
    members: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    meeting: { // horario aprobado por manager
        date: String,
        start: String,
        end: String
    },
    notifications: [{ // notificaciones a miembros
        userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        message: String,
        seen: { type: Boolean, default: false }
    }]
});

module.exports = mongoose.model('Group', GroupSchema);
