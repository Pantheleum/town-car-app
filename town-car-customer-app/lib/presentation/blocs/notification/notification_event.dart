import 'package:equatable/equatable.dart';

abstract class NotificationEvent extends Equatable {
  const NotificationEvent();

  @override
  List<Object?> get props => [];
}

class LoadNotifications extends NotificationEvent {
  final bool? isRead;
  final int page;

  const LoadNotifications({this.isRead, this.page = 1});

  @override
  List<Object?> get props => [isRead, page];
}

class LoadUnreadCount extends NotificationEvent {
  const LoadUnreadCount();
}

class MarkNotificationAsRead extends NotificationEvent {
  final String id;

  const MarkNotificationAsRead(this.id);

  @override
  List<Object?> get props => [id];
}

class MarkAllAsRead extends NotificationEvent {
  const MarkAllAsRead();
}

class DeleteNotification extends NotificationEvent {
  final String id;

  const DeleteNotification(this.id);

  @override
  List<Object?> get props => [id];
}

class DeleteAllNotifications extends NotificationEvent {
  const DeleteAllNotifications();
}

class RefreshNotifications extends NotificationEvent {
  const RefreshNotifications();
}

class ResetNotificationState extends NotificationEvent {
  const ResetNotificationState();
}
