import 'package:equatable/equatable.dart';

abstract class ReportsState extends Equatable {
  const ReportsState();
  @override
  List<Object?> get props => [];
}

class ReportsInitial extends ReportsState {
  const ReportsInitial();
}

class ReportsLoading extends ReportsState {
  const ReportsLoading();
}

class RevenueReportLoaded extends ReportsState {
  final Map<String, dynamic> data;
  const RevenueReportLoaded(this.data);
  @override
  List<Object?> get props => [data];
}

class ServicesReportLoaded extends ReportsState {
  final Map<String, dynamic> data;
  const ServicesReportLoaded(this.data);
  @override
  List<Object?> get props => [data];
}

class CustomersReportLoaded extends ReportsState {
  final Map<String, dynamic> data;
  const CustomersReportLoaded(this.data);
  @override
  List<Object?> get props => [data];
}

class AppointmentsReportLoaded extends ReportsState {
  final Map<String, dynamic> data;
  const AppointmentsReportLoaded(this.data);
  @override
  List<Object?> get props => [data];
}

class ReportsError extends ReportsState {
  final String message;
  const ReportsError(this.message);
  @override
  List<Object?> get props => [message];
}
