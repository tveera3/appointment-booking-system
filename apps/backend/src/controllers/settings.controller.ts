import { Response } from 'express';
import { query } from '../database/connection';
import { AuthRequest } from '../middleware/auth';
import { v4 as uuidv4 } from 'uuid';

// Get all system settings with optional filters
export const getSettings = async (req: AuthRequest, res: Response) => {
  try {
    const { businessId, locationId, serviceProviderId } = req.query;
    
    let sql = `
      SELECT 
        s.*,
        bo.name as business_owner_name,
        l.name as location_name,
        CONCAT(u.first_name, ' ', u.last_name) as provider_name
      FROM system_settings s
      LEFT JOIN businesses bo ON s.business_id = bo.id
      LEFT JOIN locations l ON s.location_id = l.id
      LEFT JOIN users u ON s.service_provider_id = u.id
      WHERE 1=1
    `;
    
    const params: any[] = [];
    
    if (businessId) {
      sql += ' AND (s.business_id = ? OR s.business_id IS NULL)';
      params.push(businessId);
    }
    
    if (locationId) {
      sql += ' AND (s.location_id = ? OR s.location_id IS NULL)';
      params.push(locationId);
    }
    
    if (serviceProviderId) {
      sql += ' AND (s.service_provider_id = ? OR s.service_provider_id IS NULL)';
      params.push(serviceProviderId);
    }
    
    sql += ' ORDER BY setting_key, business_id, location_id, service_provider_id';
    
    const settings = await query<any[]>(sql, params);
    
    res.json({ success: true, data: settings });
  } catch (error) {
    console.error('Get settings error:', error);
    res.status(500).json({ success: false, error: 'Failed to get settings' });
  }
};

// Get a specific setting with hierarchy resolution
export const getSetting = async (req: AuthRequest, res: Response) => {
  try {
    const { key } = req.params;
    const { businessId, locationId, serviceProviderId } = req.query;
    
    // Try to get the most specific setting first, then cascade to more general
    const setting = await getHierarchicalSetting(
      key,
      serviceProviderId as string,
      locationId as string,
      businessId as string
    );
    
    if (!setting) {
      return res.status(404).json({ success: false, error: 'Setting not found' });
    }
    
    res.json({ success: true, data: setting });
  } catch (error) {
    console.error('Get setting error:', error);
    res.status(500).json({ success: false, error: 'Failed to get setting' });
  }
};

// Create or update a setting for a specific hierarchy level
export const upsertSetting = async (req: AuthRequest, res: Response) => {
  try {
    const { key } = req.params;
    const { value, businessId, locationId, serviceProviderId } = req.body;
    const userId = req.user?.id;
    
    if (value === undefined || value === null) {
      return res.status(400).json({
        success: false,
        error: 'Setting value is required',
      });
    }
    
    // Validate the value based on the setting key
    if (key === 'max_booking_days_ahead' || key === 'min_booking_hours_ahead' || 
        key === 'auto_confirm_hours' || key === 'reminder_hours') {
      const numValue = parseInt(value);
      if (isNaN(numValue) || numValue < 0) {
        return res.status(400).json({
          success: false,
          error: 'Value must be a positive number',
        });
      }
      
      if (key === 'max_booking_days_ahead' && numValue > 365) {
        return res.status(400).json({
          success: false,
          error: 'Maximum booking days cannot exceed 365',
        });
      }
      
      if (key === 'min_booking_hours_ahead' && numValue > 168) {
        return res.status(400).json({
          success: false,
          error: 'Minimum booking hours cannot exceed 168 (7 days)',
        });
      }
    }
    
    // Validate hierarchy constraints
    if (locationId && !businessId) {
      return res.status(400).json({
        success: false,
        error: 'Business owner must be specified when setting location-specific settings',
      });
    }
    
    if (serviceProviderId && (!locationId || !businessId)) {
      return res.status(400).json({
        success: false,
        error: 'Business owner and location must be specified when setting provider-specific settings',
      });
    }
    
    // Check if setting exists
    const existingSettings = await query<any[]>(
      `SELECT id, description FROM system_settings 
       WHERE setting_key = ? 
       AND (business_id <=> ?) 
       AND (location_id <=> ?) 
       AND (service_provider_id <=> ?)`,
      [key, businessId || null, locationId || null, serviceProviderId || null]
    );
    
    if (existingSettings.length > 0) {
      // Update existing setting
      await query(
        `UPDATE system_settings 
         SET setting_value = ?, updated_by = ?, updated_at = NOW() 
         WHERE id = ?`,
        [value.toString(), userId, existingSettings[0].id]
      );
      
      res.json({
        success: true,
        message: 'Setting updated successfully',
        data: { 
          key, 
          value: value.toString(),
          businessId: businessId || null,
          locationId: locationId || null,
          serviceProviderId: serviceProviderId || null,
        },
      });
    } else {
      // Get description from global default
      const defaultSettings = await query<any[]>(
        'SELECT description FROM system_settings WHERE setting_key = ? AND business_id IS NULL LIMIT 1',
        [key]
      );
      
      if (defaultSettings.length === 0) {
        return res.status(400).json({
          success: false,
          error: 'Invalid setting key. Must create global default first.',
        });
      }
      
      // Insert new setting
      const settingId = uuidv4();
      await query(
        `INSERT INTO system_settings 
         (id, setting_key, setting_value, description, business_id, location_id, service_provider_id, updated_by) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          settingId,
          key,
          value.toString(),
          defaultSettings[0].description,
          businessId || null,
          locationId || null,
          serviceProviderId || null,
          userId,
        ]
      );
      
      res.json({
        success: true,
        message: 'Setting created successfully',
        data: { 
          key, 
          value: value.toString(),
          businessId: businessId || null,
          locationId: locationId || null,
          serviceProviderId: serviceProviderId || null,
        },
      });
    }
  } catch (error) {
    console.error('Upsert setting error:', error);
    res.status(500).json({ success: false, error: 'Failed to save setting' });
  }
};

// Delete a specific hierarchical setting (revert to parent level)
export const deleteSetting = async (req: AuthRequest, res: Response) => {
  try {
    const { key } = req.params;
    const { businessId, locationId, serviceProviderId } = req.query;
    
    // Cannot delete global defaults
    if (!businessId && !locationId && !serviceProviderId) {
      return res.status(400).json({
        success: false,
        error: 'Cannot delete global default settings',
      });
    }
    
    const result = await query(
      `DELETE FROM system_settings 
       WHERE setting_key = ? 
       AND (business_id <=> ?) 
       AND (location_id <=> ?) 
       AND (service_provider_id <=> ?)`,
      [key, businessId || null, locationId || null, serviceProviderId || null]
    );
    
    if ((result as any).affectedRows === 0) {
      return res.status(404).json({
        success: false,
        error: 'Setting not found at this hierarchy level',
      });
    }
    
    res.json({
      success: true,
      message: 'Setting deleted successfully. Will inherit from parent level.',
    });
  } catch (error) {
    console.error('Delete setting error:', error);
    res.status(500).json({ success: false, error: 'Failed to delete setting' });
  }
};

// Get booking constraints with hierarchy resolution
export const getBookingConstraints = async (req: AuthRequest, res: Response) => {
  try {
    const { businessId, locationId, serviceProviderId } = req.query;
    
    // Get hierarchical settings
    const maxDaysSetting = await getHierarchicalSetting(
      'max_booking_days_ahead',
      serviceProviderId as string,
      locationId as string,
      businessId as string
    );
    
    const minHoursSetting = await getHierarchicalSetting(
      'min_booking_hours_ahead',
      serviceProviderId as string,
      locationId as string,
      businessId as string
    );
    
    const maxBookingDaysAhead = maxDaysSetting ? parseInt(maxDaysSetting.setting_value) : 90;
    const minBookingHoursAhead = minHoursSetting ? parseInt(minHoursSetting.setting_value) : 1;
    
    // Calculate max date
    const maxDate = new Date();
    maxDate.setDate(maxDate.getDate() + maxBookingDaysAhead);
    
    // Calculate min date/time
    const minDate = new Date();
    minDate.setHours(minDate.getHours() + minBookingHoursAhead);
    
    res.json({
      success: true,
      data: {
        maxBookingDaysAhead,
        minBookingHoursAhead,
        maxDate: maxDate.toISOString().split('T')[0],
        minDateTime: minDate.toISOString(),
        appliedLevel: maxDaysSetting?.level || 'global',
      },
    });
  } catch (error) {
    console.error('Get booking constraints error:', error);
    res.status(500).json({ success: false, error: 'Failed to get booking constraints' });
  }
};

// Helper function to get hierarchical setting with cascade logic
async function getHierarchicalSetting(
  key: string,
  serviceProviderId?: string,
  locationId?: string,
  businessId?: string
): Promise<any | null> {
  // Priority: Provider > Location > Business Owner > Global
  
  // 1. Try provider-specific
  if (serviceProviderId) {
    const providerSettings = await query<any[]>(
      `SELECT *, 'provider' as level FROM system_settings 
       WHERE setting_key = ? AND service_provider_id = ?`,
      [key, serviceProviderId]
    );
    if (providerSettings.length > 0) {
      return providerSettings[0];
    }
  }
  
  // 2. Try location-specific
  if (locationId) {
    const locationSettings = await query<any[]>(
      `SELECT *, 'location' as level FROM system_settings 
       WHERE setting_key = ? AND location_id = ? AND service_provider_id IS NULL`,
      [key, locationId]
    );
    if (locationSettings.length > 0) {
      return locationSettings[0];
    }
  }
  
  // 3. Try business owner-specific
  if (businessId) {
    const businessSettings = await query<any[]>(
      `SELECT *, 'business_owner' as level FROM system_settings 
       WHERE setting_key = ? AND business_id = ? AND location_id IS NULL AND service_provider_id IS NULL`,
      [key, businessId]
    );
    if (businessSettings.length > 0) {
      return businessSettings[0];
    }
  }
  
  // 4. Fallback to global default
  const globalSettings = await query<any[]>(
    `SELECT *, 'global' as level FROM system_settings 
     WHERE setting_key = ? AND business_id IS NULL AND location_id IS NULL AND service_provider_id IS NULL`,
    [key]
  );
  
  return globalSettings.length > 0 ? globalSettings[0] : null;
}

// Export helper for use in other controllers
export { getHierarchicalSetting };
