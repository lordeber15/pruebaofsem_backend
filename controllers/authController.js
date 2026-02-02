const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { User, Role } = require('../models');

exports.login = async (req, res) => {
  const { email, password } = req.body;

  try {
    let user = await User.findOne({ 
        where: { email },
        include: [{ model: Role }] 
    });

    if (!user) {
      return res.status(400).json({ msg: 'Credenciales inválidas' });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);

    if (!isMatch) {
      return res.status(400).json({ msg: 'Credenciales inválidas' });
    }

    // Fallback if role is null (bad migration state) -> Responsible
    const roleName = user.Role ? user.Role.name : 'RESPONSIBLE';

    const payload = {
      user: {
        id: user.id,
        role: roleName // Keep backward compatibility for frontend checks
      }
    };

    jwt.sign(
      payload,
      process.env.JWT_SECRET,
      { expiresIn: '8h' },
      (err, token) => {
        if (err) throw err;
        res.json({ 
            token, 
            user: { 
                id: user.id, 
                full_name: user.full_name, 
                role: roleName,
                profile_picture: user.profile_picture,
                must_change_password: user.must_change_password
            } 
        });
      }
    );
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Error del Servidor');
  }
};

exports.getMe = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, { 
        attributes: { exclude: ['password_hash'] },
        include: [{ model: Role }]
    });
    // Transform to flat structure expected by frontend
    const userJson = user.toJSON();
    userJson.role = user.Role ? user.Role.name : 'RESPONSIBLE';
    
    res.json(userJson);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Error del Servidor');
  }
};

exports.getUsers = async (req, res) => {
    try {
        const users = await User.findAll({ 
            attributes: ['id', 'full_name', 'email', 'profile_picture'],
            include: [{ model: Role, attributes: ['name', 'id'] }]
        });
        
        // Map to format expected by frontend for now, or update frontend to read Role object
        const mappedUsers = users.map(u => ({
            id: u.id,
            full_name: u.full_name,
            email: u.email,
            profile_picture: u.profile_picture,
            role: u.Role ? u.Role.name : 'RESPONSIBLE' // Flatten
        }));

        res.json(mappedUsers);
    } catch (err) {
        console.error(err);
        res.status(500).send('Error del Servidor');
    }
};

exports.createUser = async (req, res) => {
    try {
        // Only Admin can create users
        if (req.user.role !== 'ADMIN') {
             return res.status(403).json({ msg: 'No autorizado' });
        }

        const { full_name, email, password, role_id } = req.body; // Expect role_id
        
        let user = await User.findOne({ where: { email } });
        if (user) {
            return res.status(400).json({ msg: 'El usuario ya existe' });
        }
        
        // Find Role by ID, Default to Responsible if not provided
        let targetRoleId = role_id;
        if (!targetRoleId) {
             const respRole = await Role.findOne({ where: { name: 'RESPONSIBLE' } });
             targetRoleId = respRole ? respRole.id : null;
        }

        const salt = await bcrypt.genSalt(10);
        const password_hash = await bcrypt.hash(password, salt);

        user = await User.create({
            full_name,
            email,
            password_hash,
            role_id: targetRoleId,
            must_change_password: true 
        });

        res.json({ msg: 'Usuario creado exitosamente', user: { id: user.id, email: user.email } });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

exports.updateProfile = async (req, res) => {
    try {
        const { full_name, password } = req.body;
        const userId = req.user.id;
        
        const user = await User.findByPk(userId);
        if (!user) return res.status(404).json({ msg: 'Usuario no encontrado' });

        if (full_name) user.full_name = full_name;
        
        if (password) {
            const salt = await bcrypt.genSalt(10);
            user.password_hash = await bcrypt.hash(password, salt);
            user.must_change_password = false; // Reset flag if they change password
        }

        if (req.file) {
            user.profile_picture = `/uploads/${req.file.filename}`;
        }

        await user.save();

        res.json({ 
            msg: 'Perfil actualizado', 
            user: { 
                id: user.id, 
                full_name: user.full_name, 
                role: user.role, 
                profile_picture: user.profile_picture 
            } 
        });

    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
};

exports.adminResetPassword = async (req, res) => {
    try {
        if (req.user.role !== 'ADMIN') {
            return res.status(403).json({ msg: 'No autorizado' });
        }

        const { userId, newPassword } = req.body;
        const user = await User.findByPk(userId);

        if (!user) return res.status(404).json({ msg: 'Usuario no encontrado' });

        const salt = await bcrypt.genSalt(10);
        user.password_hash = await bcrypt.hash(newPassword || '123456', salt); // Default if not provided
        user.must_change_password = true; // Force them to change it again

        await user.save();
        res.json({ msg: 'Contraseña reseteada exitosamente' });

    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
};

exports.changeInitialPassword = async (req, res) => {
    try {
        const { newPassword } = req.body;
        const userId = req.user.id;

        const user = await User.findByPk(userId);
        if (!user) return res.status(404).json({ msg: 'Usuario no encontrado' });

        const salt = await bcrypt.genSalt(10);
        user.password_hash = await bcrypt.hash(newPassword, salt);
        user.must_change_password = false;

        await user.save();
        res.json({ msg: 'Contraseña actualizada. Por favor inicie sesión nuevamente.' });

    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
};
