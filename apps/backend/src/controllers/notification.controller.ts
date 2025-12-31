import { Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { query } from '../database/connection';
import { AuthRequest } from '../middleware/auth';

// Send notification (utility function for internal use)
export const sendNotification = async (
  userId: string,
  appointmentId: string | null,
  title: string,
  message: string,
  type: string
) => {
  try {
    const notificationId = uuidv4();
    await query(
      `INSERT INTO notifications (id, user_id, appointment_id, title, message, type)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [notificationId, userId, appointmentId, title, message, type]
    );
    console.log(`✓ Notification sent to user ${userId}: ${title}`);
  } catch (error) {
    console.error('Error sending notification:', error);
    throw error;
  }
};

// Get user notifications
export const getNotifications = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    const { unreadOnly } = req.query;
    
    let sql = `
      SELECT n.*, a.appointment_date, a.status as appointment_status
      FROM notifications n
      LEFT JOIN appointments a ON n.appointment_id = a.id
      WHERE n.user_id = ?
    `;
    
    if (unreadOnly === 'true') {
      sql += ' AND n.is_read = FALSE';
    }
    
    sql += ' ORDER BY n.created_at DESC LIMIT 50';
    
    const notifications = await query<any[]>(sql, [userId]);
    
    res.json({
      success: true,
      data: notifications,
    });
  } catch (error) {
    console.error('Get notifications error:', error);
    res.status(500).json({ success: false, error: 'Failed to get notifications' });
  }
};

// Mark notification as read
export const markAsRead = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;
    
    await query(
      'UPDATE notifications SET is_read = TRUE WHERE id = ? AND user_id = ?',
      [id, userId]
    );
    
    res.json({
      success: true,
      message: 'Notification marked as read',
    });
  } catch (error) {
    console.error('Mark as read error:', error);
    res.status(500).json({ success: false, error: 'Failed to mark notification as read' });
  }
};

// Mark all notifications as read
export const markAllAsRead = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    
    await query(
      'UPDATE notifications SET is_read = TRUE WHERE user_id = ? AND is_read = FALSE',
      [userId]
    );
    
    res.json({
      success: true,
      message: 'All notifications marked as read',
    });
  } catch (error) {
    console.error('Mark all as read error:', error);
    res.status(500).json({ success: false, error: 'Failed to mark notifications as read' });
  }
};

// Delete notification
export const deleteNotification = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;
    
    await query(
      'DELETE FROM notifications WHERE id = ? AND user_id = ?',
      [id, userId]
    );
    
    res.json({
      success: true,
      message: 'Notification deleted',
    });
  } catch (error) {
    console.error('Delete notification error:', error);
    res.status(500).json({ success: false, error: 'Failed to delete notification' });
  }
};

// Get unread count
export const getUnreadCount = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    
    const result = await query<any[]>(
      'SELECT COUNT(*) as count FROM notifications WHERE user_id = ? AND is_read = FALSE',
      [userId]
    );
    
    res.json({
      success: true,
      data: {
        unreadCount: result[0]?.count || 0,
      },
    });
  } catch (error) {
    console.error('Get unread count error:', error);
    res.status(500).json({ success: false, error: 'Failed to get unread count' });
  }
};

