const express = require('express');
const router = express.Router();
const Group = require('../models/Group');
const User = require('../models/User');

/*  MIDDLEWARE SOLO MANAGER */
async function onlyManager(req, res, next) {
    try {
        const { userId } = req.body;
        const user = await User.findById(userId);
        if (!user || user.role !== 'manager') {
            return res.status(403).json({ error: 'Acción permitida solo para managers' });
        }
        req.user = user;
        next();
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
}

/*CREAR GRUPO */
router.post('/create', onlyManager, async (req, res) => {
    try {
        const { name, members } = req.body;

        const group = new Group({
            name,
            members,
            meeting: null,
            notifications: []
        });

        await group.save();

        if (members && members.length > 0) {
            await User.updateMany(
                { _id: { $in: members } },
                { $set: { group: group._id } }
            );
        }

        res.json({ message: "Grupo creado", group });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

/*AGREGAR MIEMBRO*/
router.post('/:id/add-member', onlyManager, async (req, res) => {
    try {
        const groupId = req.params.id;
        const { userIdToAdd } = req.body;

        const group = await Group.findById(groupId);
        if (!group) return res.status(404).json({ error: "Grupo no encontrado" });

        if (!group.members.includes(userIdToAdd)) {
            group.members.push(userIdToAdd);
            await group.save();
        }

        await User.findByIdAndUpdate(userIdToAdd, { group: groupId });

        res.json({ message: "Miembro agregado", group });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

/* LISTAR GRUPOS */
router.get('/', async (req, res) => {
    try {
        const groups = await Group.find()
            .populate('members', 'username nombre role _id availability');
        res.json(groups);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

/*ELIMINAR GRUPO*/
router.delete('/:id', onlyManager, async (req, res) => {
    try {
        const groupId = req.params.id;

        await User.updateMany(
            { group: groupId },
            { $set: { group: null } }
        );

        await Group.findByIdAndDelete(groupId);

        res.json({ message: 'Grupo eliminado' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


router.post('/:id/meeting', onlyManager, async (req, res) => {
    try {
        const groupId = req.params.id;
        const { date } = req.body; // solo la fecha

        const group = await Group.findById(groupId).populate('members');
        if (!group) return res.status(404).json({ message: 'Grupo no encontrado' });

        // Filtrar SOLO MIEMBROS (se excluye manager)
        const miembros = group.members.filter(m => m.role !== 'manager');

        if (miembros.length === 0) {
            return res.status(400).json({ message: 'No hay miembros en el grupo' });
        }

        // Obtener disponibilidad de miembros para esa fecha
        const disponibilidad = miembros.map(m => {
            const dia = m.availability?.find(a => a.date === date);
            return {
                user: m._id,
                slots: dia ? dia.slots : []
            };
        });

        // Algún miembro sin disponibilidad
        if (disponibilidad.some(d => d.slots.length === 0)) {
            return res.status(400).json({
                message: 'Un miembro no tiene disponibilidad registrada para esa fecha'
            });
        }

        // Tomar primer intervalo de cada miembro
        const intervalos = disponibilidad.map(d => d.slots[0]); 

        // Calcular máxima hora de inicio y mínima hora de fin
        let maxStart = intervalos[0].start;
        let minEnd = intervalos[0].end;

        intervalos.forEach(s => {
            if (s.start > maxStart) maxStart = s.start;
            if (s.end < minEnd) minEnd = s.end;
        });

        if (maxStart >= minEnd) {
            return res.status(400).json({
                message: 'No existe un horario común entre todos los miembros'
            });
        }

        // Guardar horario común
        group.meeting = {
            date,
            start: maxStart,
            end: minEnd
        };

        // Notificaciones
        group.notifications = group.members.map(m => ({
            userId: m._id,
            message: `El manager aprobó la reunión para ${date} de ${maxStart} a ${minEnd}`,
            seen: false
        }));

        await group.save();

        res.json({
            message: 'Reunión aprobada correctamente',
            meeting: group.meeting
        });

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

/* NOTIFICACIONES */
router.get('/:id/notifications/:userId', async (req, res) => {
    try {
        const { id: groupId, userId } = req.params;

        const group = await Group.findById(groupId);
        if (!group) return res.status(404).json({ message: 'Grupo no encontrado' });

        const userNotifications = group.notifications
            .filter(n => n.userId.toString() === userId && !n.seen);

        res.json(userNotifications);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

router.post('/:id/notifications/:userId/seen', async (req, res) => {
    try {
        const { id: groupId, userId } = req.params;

        const group = await Group.findById(groupId);
        if (!group) return res.status(404).json({ message: 'Grupo no encontrado' });

        group.notifications.forEach(n => {
            if (n.userId.toString() === userId) n.seen = true;
        });

        await group.save();

        res.json({ message: 'Notificaciones marcadas como vistas' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

/*  DISPONIBILIDAD  */
router.post('/availability/set', async (req, res) => {
    try {
        const { userId, group: groupId, date, slots } = req.body;

        if (!userId || !groupId || !date || !slots) {
            return res.status(400).json({ message: 'Faltan datos' });
        }

        const user = await User.findById(userId);
        if (!user) return res.status(404).json({ message: 'Usuario no encontrado' });

        if (!user.availability) user.availability = [];

        user.availability = user.availability.filter(a => a.date !== date);
        user.availability.push({ date, slots });

        await user.save();

        res.json({ message: 'Disponibilidad guardada', availability: user.availability });

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

router.get('/availability/group/:groupId', async (req, res) => {
    try {
        const group = await Group.findById(req.params.groupId)
            .populate('members', 'username nombre _id availability');

        if (!group) return res.status(404).json({ message: 'Grupo no encontrado' });

        const data = group.members.map(m => ({
            user: m,
            slots: m.availability || []
        }));

        res.json(data);

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
