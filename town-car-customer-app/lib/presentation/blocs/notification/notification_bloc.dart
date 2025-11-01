import 'package:flutter_bloc/flutter_bloc.dart';
import '../../../data/repositories/notification_repository.dart';
import '../../../core/errors/error_handler.dart';
import 'notification_event.dart';
import 'notification_state.dart';

class NotificationBloc extends Bloc<NotificationEvent, NotificationState> {
  final NotificationRepository _repository;

  NotificationBloc({required NotificationRepository repository})
      : _repository = repository,
        super(const NotificationInitial()) {
    on<LoadNotifications>(_onLoadNotifications);
    on<LoadUnreadCount>(_onLoadUnreadCount);
    on<MarkNotificationAsRead>(_onMarkNotificationAsRead);
    on<MarkAllAsRead>(_onMarkAllAsRead);
    on<DeleteNotification>(_onDeleteNotification);
    on<DeleteAllNotifications>(_onDeleteAllNotifications);
    on<RefreshNotifications>(_onRefreshNotifications);
    on<ResetNotificationState>(_onResetNotificationState);
  }

  Future<void> _onLoadNotifications(
    LoadNotifications event,
    Emitter<NotificationState> emit,
  ) async {
    emit(const NotificationLoading());
    try {
      final notifications = await _repository.getMyNotifications(
        isRead: event.isRead,
        page: event.page,
      );

      emit(NotificationsLoaded(
        notifications: notifications,
        hasMore: notifications.length >= 20,
        currentPage: event.page,
      ));
    } catch (e) {
      emit(NotificationError(ErrorHandler.getErrorMessage(e)));
    }
  }

  Future<void> _onLoadUnreadCount(
    LoadUnreadCount event,
    Emitter<NotificationState> emit,
  ) async {
    try {
      final count = await _repository.getUnreadCount();
      emit(UnreadCountLoaded(count));
    } catch (e) {
      emit(NotificationError(ErrorHandler.getErrorMessage(e)));
    }
  }

  Future<void> _onMarkNotificationAsRead(
    MarkNotificationAsRead event,
    Emitter<NotificationState> emit,
  ) async {
    try {
      await _repository.markAsRead(event.id);
      emit(NotificationMarkedAsRead(event.id));
    } catch (e) {
      emit(NotificationError(ErrorHandler.getErrorMessage(e)));
    }
  }

  Future<void> _onMarkAllAsRead(
    MarkAllAsRead event,
    Emitter<NotificationState> emit,
  ) async {
    try {
      await _repository.markAllAsRead();
      emit(const AllNotificationsMarkedAsRead());
    } catch (e) {
      emit(NotificationError(ErrorHandler.getErrorMessage(e)));
    }
  }

  Future<void> _onDeleteNotification(
    DeleteNotification event,
    Emitter<NotificationState> emit,
  ) async {
    try {
      await _repository.deleteNotification(event.id);
      emit(NotificationDeleted(event.id));
    } catch (e) {
      emit(NotificationError(ErrorHandler.getErrorMessage(e)));
    }
  }

  Future<void> _onDeleteAllNotifications(
    DeleteAllNotifications event,
    Emitter<NotificationState> emit,
  ) async {
    try {
      await _repository.deleteAllNotifications();
      emit(const AllNotificationsDeleted());
    } catch (e) {
      emit(NotificationError(ErrorHandler.getErrorMessage(e)));
    }
  }

  Future<void> _onRefreshNotifications(
    RefreshNotifications event,
    Emitter<NotificationState> emit,
  ) async {
    try {
      final notifications = await _repository.getMyNotifications(page: 1);
      emit(NotificationsLoaded(
        notifications: notifications,
        hasMore: notifications.length >= 20,
        currentPage: 1,
      ));
    } catch (e) {
      emit(NotificationError(ErrorHandler.getErrorMessage(e)));
    }
  }

  Future<void> _onResetNotificationState(
    ResetNotificationState event,
    Emitter<NotificationState> emit,
  ) async {
    emit(const NotificationInitial());
  }
}
