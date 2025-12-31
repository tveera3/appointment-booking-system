import { Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { query } from '../database/connection';
import { createLocationSchema } from '@appointment/shared';
import { AuthRequest } from '../middleware/auth';

export const getLocations = async (req: Request, res: Response) => {
  try {
    const { search, businessId } = req.query;
    
    let sql = `
      SELECT DISTINCT l.*,
        GROUP_CONCAT(DISTINCT b.id) as business_ids,
        GROUP_CONCAT(DISTINCT b.name) as business_names
      FROM locations l
      LEFT JOIN business_locations bl ON l.id = bl.location_id
      LEFT JOIN businesses b ON bl.business_id = b.id
      WHERE 1=1
    `;
    
    const params: any[] = [];
    
    if (search) {
      sql += ` AND (l.name LIKE ? OR l.city LIKE ? OR l.state LIKE ?)`;
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }
    
    if (businessId) {
      sql += ` AND bl.business_id = ?`;
      params.push(businessId);
    }
    
    sql += ` GROUP BY l.id ORDER BY l.name`;
    
    const locations = await query<any[]>(sql, params);
    
    // Transform the comma-separated IDs/names into arrays
    const transformedLocations = locations.map(loc => ({
      ...loc,
      business_ids: loc.business_ids ? loc.business_ids.split(',') : [],
      business_names: loc.business_names ? loc.business_names.split(',') : [],
    }));
    
    res.json({ success: true, data: transformedLocations });
  } catch (error) {
    console.error('Get locations error:', error);
    res.status(500).json({ success: false, error: 'Failed to get locations' });
  }
};

export const getLocation = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    // Get location details
    const locations = await query<any[]>(
      'SELECT * FROM locations WHERE id = ?',
      [id]
    );
    
    if (locations.length === 0) {
      return res.status(404).json({ success: false, error: 'Location not found' });
    }
    
    // Get associated businesses
    const businesses = await query<any[]>(
      `SELECT b.id, b.name, b.type, b.description
       FROM businesses b
       JOIN business_locations bl ON b.id = bl.business_id
       WHERE bl.location_id = ?`,
      [id]
    );
    
    res.json({ 
      success: true, 
      data: {
        ...locations[0],
        businesses
      }
    });
  } catch (error) {
    console.error('Get location error:', error);
    res.status(500).json({ success: false, error: 'Failed to get location' });
  }
};

export const createLocation = async (req: AuthRequest, res: Response) => {
  try {
    const validatedData = createLocationSchema.parse(req.body);
    
    const locationId = uuidv4();
    
    // Create location
    await query(
      `INSERT INTO locations (id, name, address, city, state, zip_code, phone) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        locationId,
        validatedData.name,
        validatedData.address,
        validatedData.city, 
        validatedData.state,
        validatedData.zipCode,
        validatedData.phone || null
      ]
    );
    
    // Create business-location associations
    if (validatedData.businessIds && validatedData.businessIds.length > 0) {
      for (const businessId of validatedData.businessIds) {
        await query(
          'INSERT INTO business_locations (id, business_id, location_id) VALUES (?, ?, ?)',
          [uuidv4(), businessId, locationId]
        );
      }
    }
    
    res.status(201).json({ 
      success: true, 
      message: 'Location created successfully',
      data: { id: locationId, ...validatedData } 
    });
  } catch (error) {
    console.error('Create location error:', error);
    res.status(500).json({ success: false, error: 'Failed to create location' });
  }
};

export const updateLocation = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const validatedData = createLocationSchema.parse(req.body);
    
    // Update location details
    await query(
      `UPDATE locations 
       SET name = ?, address = ?, city = ?, state = ?, zip_code = ?, phone = ?
       WHERE id = ?`,
      [
        validatedData.name,
        validatedData.address,
        validatedData.city, 
        validatedData.state,
        validatedData.zipCode,
        validatedData.phone || null,
        id
      ]
    );
    
    // Update business associations
    if (validatedData.businessIds) {
      // Remove existing associations
      await query('DELETE FROM business_locations WHERE location_id = ?', [id]);
      
      // Add new associations
      for (const businessId of validatedData.businessIds) {
        await query(
          'INSERT INTO business_locations (id, business_id, location_id) VALUES (?, ?, ?)',
          [uuidv4(), businessId, id]
        );
      }
    }
    
    res.json({ 
      success: true, 
      message: 'Location updated successfully', 
      data: { id, ...validatedData } 
    });
  } catch (error) {
    console.error('Update location error:', error);
    res.status(500).json({ success: false, error: 'Failed to update location' });
  }
};

export const deleteLocation = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    
    // Delete location (cascade will handle business_locations)
    await query('DELETE FROM locations WHERE id = ?', [id]);
    
    res.json({ success: true, message: 'Location deleted successfully' });
  } catch (error) {
    console.error('Delete location error:', error);
    res.status(500).json({ success: false, error: 'Failed to delete location' });
  }
};

export const getProvidersByLocation = async (req: Request, res: Response) => {
  try {
    const { locationId } = req.params;
    const { search } = req.query;
    
    // Get providers assigned to this location (using many-to-many relationship)
    let sql = `
      SELECT u.id, u.first_name, u.last_name, u.specialty, u.bio,
        MAX(pbl.is_primary) as is_primary,
        GROUP_CONCAT(DISTINCT b.name) as business_names
      FROM users u
      JOIN provider_business_locations pbl ON u.id = pbl.provider_id
      JOIN businesses b ON pbl.business_id = b.id
      WHERE pbl.location_id = ? AND u.role = 'service_provider'
    `;
    
    const params: any[] = [locationId];
    
    if (search) {
      sql += ` AND (u.first_name LIKE ? OR u.last_name LIKE ? OR u.specialty LIKE ?)`;
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }
    
    sql += ` GROUP BY u.id, u.first_name, u.last_name, u.specialty, u.bio ORDER BY u.last_name, u.first_name`;
    
    const providers = await query<any[]>(sql, params);
    
    res.json({ success: true, data: providers });
  } catch (error) {
    console.error('Get providers by location error:', error);
    res.status(500).json({ success: false, error: 'Failed to get providers' });
  }
};
