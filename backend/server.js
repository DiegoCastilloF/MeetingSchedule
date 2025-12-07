const express = require('express');
const mongoose = require('mongoose');
const bodyParser = require('body-parser');
const cors = require('cors');

const authRoutes = require('./routes/auth');
const groupRoutes = require('./routes/groups');
const availabilityRoutes = require('./routes/availability');

const app = express();
app.use(cors());
app.use(bodyParser.json());

mongoose.connect('mongodb://localhost:27017/reuniones')
    .then(() => console.log('Conectado a MongoDB'))
    .catch(err => console.log(err));

app.use('/api/auth', authRoutes);
app.use('/api/groups', groupRoutes);
app.use('/api/availability', availabilityRoutes);

app.listen(3000, () => console.log("Servidor corriendo en http://localhost:3000"));
