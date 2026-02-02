const { Role } = require('../models');

exports.getRoles = async (req, res) => {
    try {
        const roles = await Role.findAll();
        res.json(roles);
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
};

exports.createRole = async (req, res) => {
    try {
        if (req.user.role !== 'ADMIN') {
            return res.status(403).json({ msg: 'No autorizado' });
        }
        
        const { name, description } = req.body;
        let role = await Role.findOne({ where: { name } });
        
        if (role) {
            return res.status(400).json({ msg: 'El rol ya existe' });
        }

        role = await Role.create({ name, description });
        res.json(role);

    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
};
