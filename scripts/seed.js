const sequelize = require('../config/database');
const { User, InterventionAction, Activity, Subactivity, Task, syncDatabase } = require('../models');
const bcrypt = require('bcrypt');

const seed = async () => {
    await syncDatabase();

    // Create Admin
    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash('admin123', salt);

    const admin = await User.findOrCreate({
        where: { email: 'admin@ofsem.com' },
        defaults: {
            full_name: 'Admin Principal',
            password_hash: hash,
            role: 'ADMIN'
        }
    });

    const userHash = await bcrypt.hash('user123', salt);
    await User.findOrCreate({
        where: { email: 'usuario@ofsem.com' },
        defaults: {
            full_name: 'Usuario Responsable Prueba',
            password_hash: userHash,
            role: 'RESPONSIBLE'
        }
    });

    console.log('Seed completed: Admin & Test User created');
    
    process.exit();
};

seed();
