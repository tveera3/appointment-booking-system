import { Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { query } from '../database/connection';
import { updateAvailabilitySchema } from '@appointment/shared';
import { AuthRequest } from '../middleware/auth';

export const getNotifications = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    const { unreadOnly } = req.query;
    
    let notifications;
    if (unreadOnly === 'true') {
      notifications = await query<any[]>(
        'SELECT * FROM notifications WHERE user_id = ? AND is_read = false ORDER BY created_at DESC',
        [userId]
      );
    } else {
      notifications = await query<any[]>(
        'SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC',
        [userId]
      );
    }
    
    res.json({ success: true, data: notifications });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to get notifications' });
  }
};

export const markNotificationAsRead = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;
    
    await query(
      'UPDATE notifications SET is_read = true WHERE id = ? AND user_id = ?',
      [id, userId]
    );
    
    res.json({ success: true, message: 'Notification marked as read' });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to mark notification as read' });
  }
};

export const updateProviderAvailability = async (req: AuthRequest, res: Response) => {
  try {
    const providerId = req.user?.id;
    const validatedData = updateAvailabilitySchema.parse(req.body);
    
    // Check if availability record exists
    const existing = await query<any[]>(
      'SELECT id FROM provider_availability WHERE service_provider_id = ? AND location_id = ?',
      [providerId, validatedData.locationId]
    );
    
    if (existing.length > 0) {
      // Update existing
      await query(
        'UPDATE provider_availability SET status = ? WHERE id = ?',
        [validatedData.status, existing[0].id]
      );
    } else {
      // Insert new
      const id = uuidv4();
      await query(
        'INSERT INTO provider_availability (id, service_provider_id, location_id, status) VALUES (?, ?, ?, ?)',
        [id, providerId, validatedData.locationId, validatedData.status]
      );
    }
    
    res.json({ success: true, message: 'Availability updated successfully' });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to update availability' });
  }
};

export const getProviderAvailability = async (req: AuthRequest, res: Response) => {
  try {
    const { providerId } = req.params;
    
    const availability = await query<any[]>(
      `SELECT pa.*, l.name as location_name 
       FROM provider_availability pa
       JOIN locations l ON pa.location_id = l.id
       WHERE pa.service_provider_id = ?`,
      [providerId]
    );
    
    res.json({ success: true, data: availability });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to get availability' });
  }
};

export const searchProviders = async (req: AuthRequest, res: Response) => {
  try {
    const { name, specialty, locationId } = req.query;
    
    let queryStr = `
      SELECT u.id, u.first_name, u.last_name, u.specialty, u.bio, 
             l.name as location_name, l.city, l.state,
             pa.status as availability_status
      FROM users u
      LEFT JOIN locations l ON u.location_id = l.id
      LEFT JOIN provider_availability pa ON u.id = pa.service_provider_id AND u.location_id = pa.location_id
      WHERE u.role = 'service_provider'
    `;
    
    const params: any[] = [];
    
    if (name) {
      queryStr += ' AND (u.first_name LIKE ? OR u.last_name LIKE ?)';
      params.push(`%${name}%`, `%${name}%`);
    }
    
    if (specialty) {
      queryStr += ' AND u.specialty LIKE ?';
      params.push(`%${specialty}%`);
    }
    
    if (locationId) {
      queryStr += ' AND u.location_id = ?';
      params.push(locationId);
    }
    
    queryStr += ' ORDER BY u.last_name, u.first_name';
    
    const providers = await query<any[]>(queryStr, params);
    
    res.json({ success: true, data: providers });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to search providers' });
  }
};

