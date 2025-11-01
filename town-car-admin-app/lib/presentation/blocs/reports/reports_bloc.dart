import 'package:flutter_bloc/flutter_bloc.dart';
import '../../../data/repositories/report_repository.dart';
import 'reports_event.dart';
import 'reports_state.dart';

class ReportsBloc extends Bloc<ReportsEvent, ReportsState> {
  final ReportRepository _repository;

  ReportsBloc(this._repository) : super(const ReportsInitial()) {
    on<RevenueReportLoadRequested>(_onLoadRevenueReport);
    on<ServicesReportLoadRequested>(_onLoadServicesReport);
    on<CustomersReportLoadRequested>(_onLoadCustomersReport);
    on<AppointmentsReportLoadRequested>(_onLoadAppointmentsReport);
  }

  Future<void> _onLoadRevenueReport(RevenueReportLoadRequested event, Emitter<ReportsState> emit) async {
    try {
      emit(const ReportsLoading());
      final data = await _repository.getRevenueReport(startDate: event.startDate, endDate: event.endDate);
      emit(RevenueReportLoaded(data));
    } catch (e) {
      emit(ReportsError('Failed to load revenue report: ${e.toString()}'));
    }
  }

  Future<void> _onLoadServicesReport(ServicesReportLoadRequested event, Emitter<ReportsState> emit) async {
    try {
      emit(const ReportsLoading());
      final data = await _repository.getServiceStats(startDate: event.startDate, endDate: event.endDate);
      emit(ServicesReportLoaded(data));
    } catch (e) {
      emit(ReportsError('Failed to load services report: ${e.toString()}'));
    }
  }

  Future<void> _onLoadCustomersReport(CustomersReportLoadRequested event, Emitter<ReportsState> emit) async {
    try {
      emit(const ReportsLoading());
      final data = await _repository.getCustomerGrowthReport(startDate: event.startDate, endDate: event.endDate);
      emit(CustomersReportLoaded(data));
    } catch (e) {
      emit(ReportsError('Failed to load customers report: ${e.toString()}'));
    }
  }

  Future<void> _onLoadAppointmentsReport(AppointmentsReportLoadRequested event, Emitter<ReportsState> emit) async {
    try {
      emit(const ReportsLoading());
      final data = await _repository.getAppointmentStats(startDate: event.startDate, endDate: event.endDate);
      emit(AppointmentsReportLoaded(data));
    } catch (e) {
      emit(ReportsError('Failed to load appointments report: ${e.toString()}'));
    }
  }
}
