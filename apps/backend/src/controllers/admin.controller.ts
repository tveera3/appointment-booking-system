import { Response } from 'express';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import { query } from '../database/connection';
import { createBusinessSchema } from '@appointment/shared';
import { AuthRequest } from '../middleware/auth';

export const getBusinesses = async (req: AuthRequest, res: Response) => {
  try {
    const businesses = await query<any[]>(
      'SELECT * FROM businesses ORDER BY name'
    );
    
    res.json({ success: true, data: businesses });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to get businesses' });
  }
};

export const createBusiness = async (req: AuthRequest, res: Response) => {
  try {
    const validatedData = createBusinessSchema.parse(req.body);
    
    const id = uuidv4();
    await query(
      'INSERT INTO businesses (id, name, type, description) VALUES (?, ?, ?, ?)',
      [id, validatedData.name, validatedData.type, validatedData.description]
    );
    
    res.status(201).json({ success: true, data: { id, ...validatedData } });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to create business' });
  }
};

export const updateBusiness = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const validatedData = createBusinessSchema.parse(req.body);
    
    await query(
      'UPDATE businesses SET name = ?, type = ?, description = ? WHERE id = ?',
      [validatedData.name, validatedData.type, validatedData.description, id]
    );
    
    res.json({ success: true, message: 'Business updated successfully', data: { id, ...validatedData } });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to update business' });
  }
};

export const deleteBusiness = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    
    await query('DELETE FROM businesses WHERE id = ?', [id]);
    
    res.json({ success: true, message: 'Business deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to delete business' });
  }
};

export const getUsers = async (req: AuthRequest, res: Response) => {
  try {
    const { role } = req.query;
    
    let users;
    if (role) {
      users = await query<any[]>(
        `SELECT id, email, first_name, last_name, phone, role, specialty, business_id, location_id, 
         COALESCE(is_active, TRUE) as is_active, created_at
         FROM users WHERE role = ? ORDER BY last_name, first_name`,
        [role]
      );
    } else {
      users = await query<any[]>(
        `SELECT id, email, first_name, last_name, phone, role, specialty, business_id, location_id,
         COALESCE(is_active, TRUE) as is_active, created_at
         FROM users ORDER BY role, last_name, first_name`
      );
    }
    
    // Transform snake_case to camelCase for frontend compatibility
    const transformedUsers = users.map(user => ({
      id: user.id,
      email: user.email,
      firstName: user.first_name,
      lastName: user.last_name,
      phone: user.phone,
      role: user.role,
      specialty: user.specialty,
      businessId: user.business_id,
      locationId: user.location_id,
      isActive: user.is_active,
      createdAt: user.created_at,
    }));
    
    res.json({ success: true, data: transformedUsers });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to get users' });
  }
};

export const deleteUser = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    
    // Prevent deleting yourself
    if (id === req.user?.id) {
      return res.status(400).json({ success: false, error: 'Cannot delete your own account' });
    }
    
    // Managers cannot delete admin users
    if (req.user?.role === 'manager') {
      const userToDelete = await query<any[]>(
        'SELECT role FROM users WHERE id = ?',
        [id]
      );
      
      if (userToDelete.length > 0 && userToDelete[0].role === 'admin') {
        return res.status(403).json({
          success: false,
          error: 'Managers are not authorized to delete admin users',
        });
      }
    }
    
    await query('DELETE FROM users WHERE id = ?', [id]);
    
    res.json({ success: true, message: 'User deleted successfully' });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ success: false, error: 'Failed to delete user' });
  }
};

// Create any type of user (managers and admins)
export const createUser = async (req: AuthRequest, res: Response) => {
  try {
    const {
      email,
      firstName,
      lastName,
      phone,
      role,
      specialty,
      bio,
      businessId,
      locationId,
      password, // Optional: if provided, use it; otherwise generate
    } = req.body;
    
    // Validate required fields
    if (!email || !firstName || !lastName || !role) {
      return res.status(400).json({
        success: false,
        error: 'Email, first name, last name, and role are required',
      });
    }
    
    // Validate role
    const validRoles = ['customer', 'service_provider', 'manager', 'admin'];
    if (!validRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid role. Must be one of: customer, service_provider, manager, admin',
      });
    }
    
    // Managers cannot create admins
    if (req.user?.role === 'manager' && role === 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Managers are not authorized to create admin users',
      });
    }
    
    // Check if email already exists
    const existingUsers = await query<any[]>(
      'SELECT id FROM users WHERE email = ?',
      [email]
    );
    
    if (existingUsers.length > 0) {
      return res.status(400).json({
        success: false,
        error: 'Email already registered',
      });
    }
    
    // Use provided password or generate a secure one
    const userPassword = password || generateSecurePassword();
    const hashedPassword = await bcrypt.hash(userPassword, 10);
    
    // Create user ID
    const userId = uuidv4();
    
    // Insert new user
    await query(
      `INSERT INTO users 
       (id, email, password, first_name, last_name, phone, role, specialty, bio, business_id, location_id, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        userId,
        email,
        hashedPassword,
        firstName,
        lastName,
        phone || null,
        role,
        specialty || null,
        bio || null,
        businessId || null,
        locationId || null,
        true, // New users are active by default
      ]
    );
    
    res.status(201).json({
      success: true,
      message: `${role.replace('_', ' ').replace(/\b\w/g, (l: string) => l.toUpperCase())} created successfully`,
      data: {
        id: userId,
        email,
        firstName,
        lastName,
        phone,
        role,
        specialty,
        bio,
        businessId,
        locationId,
        // Return the password if it was generated (for admin to share)
        temporaryPassword: password ? undefined : userPassword,
      },
    });
  } catch (error) {
    console.error('Create user error:', error);
    res.status(500).json({ success: false, error: 'Failed to create user' });
  }
};

// Update user status (activate/deactivate)
export const updateUserStatus = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    // Accept both camelCase (isActive) and snake_case (is_active) for flexibility
    const isActive = req.body.isActive !== undefined ? req.body.isActive : req.body.is_active;
    
    if (typeof isActive !== 'boolean') {
      return res.status(400).json({
        success: false,
        error: 'isActive must be a boolean',
      });
    }
    
    // Prevent deactivating yourself
    if (id === req.user?.id) {
      return res.status(400).json({
        success: false,
        error: 'Cannot deactivate your own account',
      });
    }
    
    // Managers cannot activate/deactivate admin users
    if (req.user?.role === 'manager') {
      const userToUpdate = await query<any[]>(
        'SELECT role FROM users WHERE id = ?',
        [id]
      );
      
      if (userToUpdate.length > 0 && userToUpdate[0].role === 'admin') {
        return res.status(403).json({
          success: false,
          error: 'Managers are not authorized to change admin user status',
        });
      }
    }
    
    await query(
      'UPDATE users SET is_active = ? WHERE id = ?',
      [isActive, id]
    );
    
    res.json({
      success: true,
      message: `User ${isActive ? 'activated' : 'deactivated'} successfully`,
    });
  } catch (error) {
    console.error('Update user status error:', error);
    res.status(500).json({ success: false, error: 'Failed to update user status' });
  }
};

// Change user role
export const changeUserRole = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { role } = req.body;
    
    const validRoles = ['customer', 'service_provider', 'manager', 'admin'];
    if (!validRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid role',
      });
    }
    
    // Prevent changing your own role
    if (id === req.user?.id) {
      return res.status(400).json({
        success: false,
        error: 'Cannot change your own role',
      });
    }
    
    await query(
      'UPDATE users SET role = ? WHERE id = ?',
      [role, id]
    );
    
    res.json({
      success: true,
      message: 'User role changed successfully',
    });
  } catch (error) {
    console.error('Change user role error:', error);
    res.status(500).json({ success: false, error: 'Failed to change user role' });
  }
};

// Helper function to generate secure password
function generateSecurePassword(): string {
  const length = 12;
  const charset = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*';
  let password = '';
  
  // Ensure at least one of each type
  password += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[Math.floor(Math.random() * 26)];
  password += 'abcdefghijklmnopqrstuvwxyz'[Math.floor(Math.random() * 26)];
  password += '0123456789'[Math.floor(Math.random() * 10)];
  password += '!@#$%^&*'[Math.floor(Math.random() * 8)];
  
  // Fill the rest randomly
  for (let i = password.length; i < length; i++) {
    password += charset[Math.floor(Math.random() * charset.length)];
  }
  
  // Shuffle the password
  return password.split('').sort(() => Math.random() - 0.5).join('');
}

