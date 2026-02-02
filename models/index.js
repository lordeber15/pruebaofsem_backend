const sequelize = require('../config/database');
const User = require('./User');
const Role = require('./Role');
const InterventionAction = require('./InterventionAction');
const Activity = require('./Activity');
const Subactivity = require('./Subactivity');
const Task = require('./Task');

// Associations

// Role -> User
Role.hasMany(User, { foreignKey: 'role_id' });
User.belongsTo(Role, { foreignKey: 'role_id' });

// Action -> Activity
InterventionAction.hasMany(Activity, { foreignKey: 'action_id' });
Activity.belongsTo(InterventionAction, { foreignKey: 'action_id' });

// Activity -> Subactivity
Activity.hasMany(Subactivity, { foreignKey: 'activity_id' });
Subactivity.belongsTo(Activity, { foreignKey: 'activity_id' });

// Subactivity -> Task
Subactivity.hasMany(Task, { foreignKey: 'subactivity_id' });
Task.belongsTo(Subactivity, { foreignKey: 'subactivity_id' });

// User Roles in Task
User.hasMany(Task, { as: 'ResponsibleTasks', foreignKey: 'responsible_user_id' });
Task.belongsTo(User, { as: 'ResponsibleUser', foreignKey: 'responsible_user_id' });

User.hasMany(Task, { as: 'CoordinatedTasks', foreignKey: 'coordinator_id' });
Task.belongsTo(User, { as: 'CoordinatorUser', foreignKey: 'coordinator_id' });

User.hasMany(Task, { as: 'TaskTasks', foreignKey: 'task_responsible_id' });
Task.belongsTo(User, { as: 'TaskResponsibleUser', foreignKey: 'task_responsible_id' });

// Sync Function
const syncDatabase = async () => {
    try {
        await sequelize.sync({ alter: true });
        console.log('Database synced successfully.');
        
        // Seed default roles
        const adminRole = await Role.findOne({ where: { name: 'ADMIN' } });
        if (!adminRole) await Role.create({ name: 'ADMIN', description: 'Administrador del sistema' });
        
        const respRole = await Role.findOne({ where: { name: 'RESPONSIBLE' } });
        if (!respRole) await Role.create({ name: 'RESPONSIBLE', description: 'Responsable de tareas' });

    } catch (error) {
        console.error('Error syncing database:', error);
    }
};

module.exports = {
    User,
    Role,
    InterventionAction,
    Activity,
    Subactivity,
    Task,
    syncDatabase
};
