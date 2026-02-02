const { Task, User, Subactivity, Activity, InterventionAction } = require('../models');

const { Op } = require('sequelize');

exports.getTasks = async (req, res) => {
    try {
        const { role, id } = req.user;
        let where = {};

        // If not Admin, restrict to assigned tasks (Any role)
        if (role !== 'ADMIN') {
            where[Op.or] = [
                { responsible_user_id: id },
                { coordinator_id: id },
                { task_responsible_id: id }
            ];
        }

        // Include hierarchy for display
        const tasks = await Task.findAll({
            where,
            include: [
                {
                    model: Subactivity,
                    include: [{
                        model: Activity,
                        include: [InterventionAction]
                    }]
                },
                { model: User, as: 'ResponsibleUser', attributes: ['id', 'full_name'] },
                { model: User, as: 'CoordinatorUser', attributes: ['id', 'full_name'] },
                { model: User, as: 'TaskResponsibleUser', attributes: ['id', 'full_name'] }
            ]
        });

        res.json(tasks);
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
};

exports.createTask = async (req, res) => {
    try {
        if (req.user.role !== 'ADMIN') {
            return res.status(403).json({ msg: 'Not authorized' });
        }
        
        // Input is 0-100 for progress? Or 0-1? 
        // Requirement 4.1: "Se ingresa como 0 a 100, Internamente se guarda como 0 a 1"
        // If creating from Admin Panel, assumed they send raw values. Controller should sanitize.
        let { progress } = req.body;
        if (progress !== undefined) {
             if (progress > 1) progress = progress / 100;
             req.body.progress = progress;
        }

        const task = await Task.create(req.body);
        res.json(task);
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
};

exports.updateTask = async (req, res) => {
    try {
        const { role, id: userId } = req.user;
        const taskId = req.params.id;
        
        const task = await Task.findByPk(taskId);
        if (!task) return res.status(404).json({ msg: 'Task not found' });

        // Permission Check
        if (role !== 'ADMIN') {
            // Allow if user is ANY of the associated roles
            const isAuthorized = 
                task.responsible_user_id === userId || 
                task.coordinator_id === userId ||
                task.task_responsible_id === userId;

            if (!isAuthorized) {
                return res.status(403).json({ msg: 'Not authorized' });
            }
            
            // Non-Admin can ONLY edit: progress, observations
            const allowedUpdates = ['progress', 'observations'];
            const updates = Object.keys(req.body);
            const isValidOperation = updates.every((update) => allowedUpdates.includes(update));

            if (!isValidOperation) {
                return res.status(403).json({ msg: 'You can only update progress and observations' });
            }
        }

        // Handle Progress Conversion (0-100 -> 0-1)
        if (req.body.progress !== undefined) {
            let p = parseFloat(req.body.progress);
            if (p > 1) p = p / 100;
            req.body.progress = p;
        }

        await task.update(req.body);
        
        // Return updated task with virtuals
        res.json(task);
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
};

exports.deleteTask = async (req, res) => {
    try {
        if (req.user.role !== 'ADMIN') return res.status(403).json({ msg: 'Not authorized' });
        await Task.destroy({ where: { id: req.params.id } });
        res.json({ msg: 'Task deleted' });
    } catch (err) {
        res.status(500).send('Server Error');
    }
};
