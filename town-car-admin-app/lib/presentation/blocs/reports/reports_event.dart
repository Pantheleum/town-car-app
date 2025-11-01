import 'package:equatable/equatable.dart';

abstract class ReportsEvent extends Equatable {
  const ReportsEvent();
  @override
  List<Object?> get props => [];
}

class RevenueReportLoadRequested extends ReportsEvent {
  final DateTime startDate;
  final DateTime endDate;
  const RevenueReportLoadRequested({required this.startDate, required this.endDate});
  @override
  List<Object?> get props => [startDate, endDate];
}

class ServicesReportLoadRequested extends ReportsEvent {
  final DateTime? startDate;
  final DateTime? endDate;
  const ServicesReportLoadRequested({this.startDate, this.endDate});
  @override
  List<Object?> get props => [startDate, endDate];
}

class CustomersReportLoadRequested extends ReportsEvent {
  final DateTime? startDate;
  final DateTime? endDate;
  const CustomersReportLoadRequested({this.startDate, this.endDate});
  @override
  List<Object?> get props => [startDate, endDate];
}

class AppointmentsReportLoadRequested extends ReportsEvent {
  final DateTime? startDate;
  final DateTime? endDate;
  const AppointmentsReportLoadRequested({this.startDate, this.endDate});
  @override
  List<Object?> get props => [startDate, endDate];
}
