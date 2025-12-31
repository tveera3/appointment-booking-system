import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { query } from '../database/connection';
import { loginSchema, registerUserSchema } from '@appointment/shared';
import { AuthRequest } from '../middleware/auth';

export const register = async (req: Request, res: Response) => {
  try {
    const validatedData = registerUserSchema.parse(req.body);
    
    // Check if user exists
    const existingUsers = await query<any[]>(
      'SELECT id FROM users WHERE email = ?',
      [validatedData.email]
    );
    
    if (existingUsers.length > 0) {
      return res.status(400).json({ success: false, error: 'Email already registered' });
    }
    
    // Hash password
    const hashedPassword = await bcrypt.hash(validatedData.password, 10);
    
    // Create user
    const userId = uuidv4();
    await query(
      `INSERT INTO users (id, email, password, first_name, last_name, phone, role) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [userId, validatedData.email, hashedPassword, validatedData.firstName, 
       validatedData.lastName, validatedData.phone, validatedData.role]
    );
    
    // Generate token
    const token = jwt.sign(
      { id: userId, email: validatedData.email, role: validatedData.role },
      process.env.JWT_SECRET!,
      { expiresIn: '7d' }
    );
    
    res.status(201).json({
      success: true,
      data: {
        token,
        user: {
          id: userId,
          email: validatedData.email,
          firstName: validatedData.firstName,
          lastName: validatedData.lastName,
          phone: validatedData.phone,
          role: validatedData.role,
        },
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Registration failed' });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const validatedData = loginSchema.parse(req.body);
    
    // Find user
    const users = await query<any[]>(
      'SELECT * FROM users WHERE email = ?',
      [validatedData.email]
    );
    
    if (users.length === 0) {
      return res.status(401).json({ success: false, error: 'Invalid credentials' });
    }
    
    const user = users[0];
    
    // Verify password
    const isValidPassword = await bcrypt.compare(validatedData.password, user.password);
    
    if (!isValidPassword) {
      return res.status(401).json({ success: false, error: 'Invalid credentials' });
    }
    
    // Generate token
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET!,
      { expiresIn: '7d' }
    );
    
    res.json({
      success: true,
      data: {
        token,
        user: {
          id: user.id,
          email: user.email,
          firstName: user.first_name,
          lastName: user.last_name,
          phone: user.phone,
          role: user.role,
        },
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Login failed' });
  }
};

export const getProfile = async (req: AuthRequest, res: Response) => {
  try {
    const users = await query<any[]>(
      'SELECT id, email, first_name, last_name, phone, role, specialty, bio FROM users WHERE id = ?',
      [req.user?.id]
    );
    
    if (users.length === 0) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }
    
    const user = users[0];
    
    res.json({
      success: true,
      data: {
        id: user.id,
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name,
        phone: user.phone,
        role: user.role,
        specialty: user.specialty,
        bio: user.bio,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to get profile' });
  }
};

