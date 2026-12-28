import {
  createNotification,
  deleteNotification,
  getUserNotifications,
  markAllNotificationsAsRead,
  markNotificationAsRead,
} from '../services/notificationService.js';
import { ApiResponse } from '../utils/ApiResponse.js';

export async function handleCreateNotification(req, res) {
  const notification = await createNotification(req.user.id, req.body);
  res
    .status(201)
    .json(new ApiResponse(201, 'Notification created.', { notification }));
}

export async function handleGetNotifications(req, res) {
  const query = req.validated?.query || {};
  const result = await getUserNotifications(req.user.id, query);
  res.status(200).json(new ApiResponse(200, 'Notifications retrieved.', result));
}

export async function handleMarkAsRead(req, res) {
  const { id } = req.validated.params;
  const notification = await markNotificationAsRead(req.user.id, id);
  res
    .status(200)
    .json(new ApiResponse(200, 'Notification marked as read.', { notification }));
}

export async function handleMarkAllAsRead(req, res) {
  const result = await markAllNotificationsAsRead(req.user.id);
  res
    .status(200)
    .json(new ApiResponse(200, 'All notifications marked as read.', result));
}

export async function handleDeleteNotification(req, res) {
  const { id } = req.validated.params;
  const result = await deleteNotification(req.user.id, id);
  res.status(200).json(new ApiResponse(200, 'Notification deleted.', result));
}
