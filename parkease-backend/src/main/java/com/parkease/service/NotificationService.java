package com.parkease.service;

import com.parkease.dto.NotificationDto;
import com.parkease.entity.NotificationType;
import com.parkease.entity.User;

import java.util.List;

public interface NotificationService {

    List<NotificationDto> getUserNotifications(String userEmail);

    long getUnreadCount(String userEmail);

    void markAsRead(Long notificationId, String userEmail);

    void markAllAsRead(String userEmail);

    void createNotification(User user, String title, String message, NotificationType type);
}
