# Town Car Admin App - Complete Implementation Guide

This guide provides step-by-step instructions for completing ALL remaining screens in the Admin App.

## Table of Contents
1. [Appointments Module - Complete](#1-appointments-module)
2. [Customers Module - Complete](#2-customers-module)
3. [Services Module - Complete](#3-services-module)
4. [Staff Module - Complete](#4-staff-module)
5. [Inventory Module - Complete](#5-inventory-module)
6. [Reports Module - Complete](#6-reports-module)
7. [Testing Guide](#7-testing-guide)

---

## 1. Appointments Module - Complete

### Status
- ✅ BLoC: Complete (events, states, bloc)
- ✅ Widgets: Complete (card, badge, dialogs)
- ⏳ Screens: Need implementation

### Step 1.1: Update Appointments List Screen

**File:** `lib/presentation/screens/appointments/appointments_screen.dart`

**Implementation:**
```dart
import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import '../../blocs/appointments/appointments_bloc.dart';
import '../../blocs/appointments/appointments_event.dart';
import '../../blocs/appointments/appointments_state.dart';
import '../../widgets/appointment_card.dart';
import '../../../core/config/routes.dart';

class AppointmentsScreen extends StatefulWidget {
  const AppointmentsScreen({super.key});

  @override
  State<AppointmentsScreen> createState() => _AppointmentsScreenState();
}

class _AppointmentsScreenState extends State<AppointmentsScreen> {
  String? _selectedStatus;
  final _searchController = TextEditingController();

  @override
  void initState() {
    super.initState();
    context.read<AppointmentsBloc>().add(const AppointmentsLoadRequested());
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Appointments'),
        actions: [
          IconButton(
            icon: const Icon(Icons.filter_list),
            onPressed: _showFilterDialog,
          ),
        ],
      ),
      body: Column(
        children: [
          _buildSearchBar(),
          _buildStatusFilter(),
          Expanded(child: _buildAppointmentsList()),
        ],
      ),
      floatingActionButton: FloatingActionButton(
        onPressed: () {
          // Navigate to create appointment
        },
        child: const Icon(Icons.add),
      ),
    );
  }

  Widget _buildSearchBar() {
    return Padding(
      padding: const EdgeInsets.all(16),
      child: TextField(
        controller: _searchController,
        decoration: InputDecoration(
          hintText: 'Search appointments...',
          prefixIcon: const Icon(Icons.search),
          border: OutlineInputBorder(
            borderRadius: BorderRadius.circular(12),
          ),
          suffixIcon: _searchController.text.isNotEmpty
              ? IconButton(
                  icon: const Icon(Icons.clear),
                  onPressed: () {
                    _searchController.clear();
                    context.read<AppointmentsBloc>().add(
                          const AppointmentsSearchRequested(''),
                        );
                  },
                )
              : null,
        ),
        onSubmitted: (query) {
          context.read<AppointmentsBloc>().add(
                AppointmentsSearchRequested(query),
              );
        },
      ),
    );
  }

  Widget _buildStatusFilter() {
    final statuses = ['All', 'PENDING', 'CONFIRMED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'];

    return SizedBox(
      height: 50,
      child: ListView.builder(
        scrollDirection: Axis.horizontal,
        padding: const EdgeInsets.symmetric(horizontal: 16),
        itemCount: statuses.length,
        itemBuilder: (context, index) {
          final status = statuses[index];
          final isSelected = status == 'All'
              ? _selectedStatus == null
              : _selectedStatus == status;

          return Padding(
            padding: const EdgeInsets.only(right: 8),
            child: FilterChip(
              label: Text(status),
              selected: isSelected,
              onSelected: (selected) {
                setState(() {
                  _selectedStatus = status == 'All' ? null : status;
                });
                context.read<AppointmentsBloc>().add(
                      AppointmentsFilterByStatus(_selectedStatus),
                    );
              },
            ),
          );
        },
      ),
    );
  }

  Widget _buildAppointmentsList() {
    return BlocConsumer<AppointmentsBloc, AppointmentsState>(
      listener: (context, state) {
        if (state is AppointmentsError) {
          ScaffoldMessenger.of(context).showSnackBar(
            SnackBar(content: Text(state.message)),
          );
        }
      },
      builder: (context, state) {
        if (state is AppointmentsLoading) {
          return const Center(child: CircularProgressIndicator());
        }

        if (state is AppointmentsLoaded) {
          if (state.appointments.isEmpty) {
            return const Center(
              child: Text('No appointments found'),
            );
          }

          return RefreshIndicator(
            onRefresh: () async {
              context.read<AppointmentsBloc>().add(
                    const AppointmentsRefreshRequested(),
                  );
            },
            child: ListView.builder(
              itemCount: state.appointments.length,
              itemBuilder: (context, index) {
                final appointment = state.appointments[index];
                return AppointmentCard(
                  appointment: appointment,
                  onTap: () {
                    Navigator.pushNamed(
                      context,
                      Routes.appointmentDetails,
                      arguments: {'appointmentId': appointment.id},
                    );
                  },
                );
              },
            ),
          );
        }

        return const Center(child: Text('Something went wrong'));
      },
    );
  }

  void _showFilterDialog() {
    // Implement filter dialog
  }
}
```

### Step 1.2: Update Appointment Detail Screen

**File:** `lib/presentation/screens/appointments/appointment_details_screen.dart`

**Key Features to Implement:**
- Display full appointment details
- Show service information
- Show vehicle information
- Show customer information
- Show assigned technician
- Action buttons:
  - Update Status
  - Assign Staff
  - Add Notes
  - Complete Appointment
  - Cancel Appointment

**Pattern to Follow:**
```dart
BlocProvider.value(
  value: context.read<AppointmentsBloc>()
    ..add(AppointmentLoadByIdRequested(appointmentId)),
  child: BlocConsumer<AppointmentsBloc, AppointmentsState>(
    listener: (context, state) {
      if (state is AppointmentUpdateSuccess) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text(state.message)),
        );
        // Reload appointment
        context.read<AppointmentsBloc>().add(
          AppointmentLoadByIdRequested(appointmentId),
        );
      }
    },
    builder: (context, state) {
      if (state is AppointmentDetailLoaded) {
        return _buildDetails(state.appointment);
      }
      return const Center(child: CircularProgressIndicator());
    },
  ),
);
```

---

## 2. Customers Module - Complete

### Step 2.1: Create Customers BLoC

**Files to Create:**
1. `lib/presentation/blocs/customers/customers_event.dart`
2. `lib/presentation/blocs/customers/customers_state.dart`
3. `lib/presentation/blocs/customers/customers_bloc.dart`

**Events to Include:**
```dart
- CustomersLoadRequested
- CustomerLoadByIdRequested
- CustomerSearchRequested
- CustomerUpdateStatusRequested
- CustomerActivateRequested
- CustomerSuspendRequested
- CustomerDeactivateRequested
- CustomersRefreshRequested
```

**States to Include:**
```dart
- CustomersInitial
- CustomersLoading
- CustomersLoaded (with list, pagination)
- CustomerDetailLoaded
- CustomerUpdating
- CustomerUpdateSuccess
- CustomersError
```

**Repository Methods Available:**
```dart
- getAllCustomers(search, page, limit)
- getCustomerById(id)
- getCustomerVehicles(customerId)
- getCustomerAppointments(customerId)
- getCustomerPayments(customerId)
- updateCustomerStatus(id, status, reason)
- activateCustomer(id)
- suspendCustomer(id, reason)
- deactivateCustomer(id, reason)
```

### Step 2.2: Create Customer Widgets

**File 1:** `lib/presentation/widgets/customer_card.dart`

**Display:**
- Customer name with avatar
- Email and phone
- Status badge
- Total appointments
- Total spent
- Last appointment date

**File 2:** `lib/presentation/widgets/customer_stats_card.dart`

**Display:**
- Total appointments
- Completed appointments
- Lifetime value
- Last visit
- Member since

### Step 2.3: Create Customers List Screen

**File:** `lib/presentation/screens/customers/customers_screen.dart`

**Features:**
- Search bar
- Customer cards in list
- Pull-to-refresh
- Pagination
- Status filtering
- Sort options

### Step 2.4: Update Customer Detail Screen

**File:** `lib/presentation/screens/customers/customer_details_screen.dart`

**Sections:**
1. Customer Info Card
2. Statistics Card
3. Vehicles List (using CustomerRepository.getCustomerVehicles)
4. Appointment History (using CustomerRepository.getCustomerAppointments)
5. Payment History (using CustomerRepository.getCustomerPayments)
6. Action Buttons:
   - Call Customer
   - Email Customer
   - Activate/Suspend/Deactivate

---

## 3. Services Module - Complete

### Step 3.1: Create Services BLoC

**Events:**
```dart
- ServicesLoadRequested
- ServiceLoadByIdRequested
- ServiceCreateRequested
- ServiceUpdateRequested
- ServiceDeleteRequested
- ServiceToggleStatusRequested
- ServicesFilterByCategoryRequested
- ServicesSearchRequested
```

**Repository Methods:**
```dart
- getAllServices(page, limit, category, search)
- getServiceById(id)
- createService(...)
- updateService(id, ...)
- deleteService(id)
- toggleServiceStatus(id, isActive)
```

### Step 3.2: Update Services Screens

**List Screen Features:**
- Category filter chips
- Active/Inactive toggle
- Service cards showing:
  - Name, Description
  - Category
  - Price
  - Duration
  - Active status
- Add button

**Form Screens:**
- Name (required)
- Description (required)
- Category dropdown (required)
- Price (required, numeric)
- Duration in minutes (required, numeric)
- Features (list)
- Image URL (optional)
- Is Active toggle

---

## 4. Staff Module - Complete

### Step 4.1: Create Staff BLoC

**Events:**
```dart
- StaffLoadRequested
- StaffMemberLoadByIdRequested
- StaffMemberCreateRequested
- StaffMemberUpdateRequested
- StaffMemberDeleteRequested
- StaffToggleActiveRequested
- StaffFilterByRoleRequested
```

**Note:** Create `staff_repository.dart` if not exists, based on API endpoints.

### Step 4.2: Create Staff Screens

**List Screen:**
- Role filter (Technician, Mechanic, Manager, Admin)
- Active/Inactive filter
- Staff cards showing:
  - Name, Email, Phone
  - Role and Specialization
  - Active status
  - Hourly rate

**Detail Screen:**
- Staff info
- Performance metrics (if available from API)
- Assigned appointments
- Schedule view

**Form Screen:**
- Name, Email, Phone (required)
- Role dropdown (required)
- Specialization (optional)
- Hourly rate (optional, numeric)
- Is Active toggle
- Notes (optional)

---

## 5. Inventory Module - Complete

### Step 5.1: Create/Verify Inventory Repository

**File:** `lib/data/repositories/inventory_repository.dart`

**Required Methods:**
```dart
- getAllInventory(page, limit, category, search)
- getInventoryById(id)
- createInventoryItem(...)
- updateInventoryItem(id, ...)
- deleteInventoryItem(id)
- updateStock(id, quantity)
- getlowStockItems()
```

**API Endpoints:** Verify these exist or use appropriate endpoints.

### Step 5.2: Create Inventory BLoC

**Events:**
```dart
- InventoryLoadRequested
- InventoryItemLoadByIdRequested
- InventoryItemCreateRequested
- InventoryItemUpdateRequested
- InventoryItemDeleteRequested
- InventoryUpdateStockRequested
- InventoryFilterByCategoryRequested
- InventoryFilterByStockLevelRequested
- InventorySearchRequested
```

### Step 5.3: Create Inventory Widgets

**File 1:** `lib/presentation/widgets/inventory_card.dart`
- Item name, SKU
- Category
- Quantity with stock level indicator
- Unit price and total value
- Last restocked date
- Low stock warning

**File 2:** `lib/presentation/widgets/stock_level_indicator.dart`
- Color-coded indicator:
  - Red: Out of stock
  - Orange: Low stock
  - Green: In stock

### Step 5.4: Update Inventory Screens

**List Screen:**
- Category filter
- Stock level filter (All, In Stock, Low Stock, Out of Stock)
- Search
- Inventory cards
- Add button

**Form Screen:**
- Name (required)
- Description (optional)
- Category (required)
- SKU (optional)
- Quantity (required, numeric)
- Min Quantity (required, numeric)
- Unit Price (required, numeric)
- Supplier (optional)
- Image URL (optional)

---

## 6. Reports Module - Complete

### Step 6.1: Create Reports BLoC

**Events:**
```dart
- RevenueReportLoadRequested(startDate, endDate, period)
- ServicesReportLoadRequested(startDate, endDate)
- AppointmentsReportLoadRequested(startDate, endDate)
- StaffPerformanceReportLoadRequested(startDate, endDate)
- ReportExportRequested(reportType, format)
```

**States:**
```dart
- ReportsInitial
- ReportLoading
- RevenueReportLoaded(data, charts)
- ServicesReportLoaded(data, charts)
- AppointmentsReportLoaded(data)
- StaffPerformanceReportLoaded(data)
- ReportExporting
- ReportExportSuccess(filePath)
- ReportsError
```

### Step 6.2: Create Report Widgets

**File 1:** `lib/presentation/widgets/report_chart.dart`

**Use fl_chart package:**
```yaml
dependencies:
  fl_chart: ^0.65.0
```

**Chart Types:**
- Line chart for revenue trends
- Bar chart for service comparisons
- Pie chart for category distribution

**File 2:** `lib/presentation/widgets/report_export_button.dart`

**Export Options:**
- PDF
- CSV
- Share

### Step 6.3: Update Reports Screens

**Main Reports Screen:**
```dart
lib/presentation/screens/reports/reports_screen.dart
```

**Features:**
- Report type cards:
  - Revenue Report
  - Services Report
  - Appointments Report
  - Staff Performance
- Date range picker
- Quick filters (Today, This Week, This Month, Custom)

**Revenue Report Screen:**
```dart
lib/presentation/screens/reports/revenue_report_screen.dart
```

**Display:**
- Total revenue card
- Revenue trend chart (line)
- Revenue by category (pie chart)
- Revenue by service (bar chart)
- Top services list
- Export button

**Services Report Screen:**
```dart
lib/presentation/screens/reports/services_report_screen.dart
```

**Display:**
- Most popular services
- Service revenue breakdown
- Service completion rates
- Average service duration
- Export button

### Step 6.4: Implement Export Functionality

**PDF Export:**
```yaml
dependencies:
  pdf: ^3.10.7
  printing: ^5.11.1
  path_provider: ^2.1.1
```

**CSV Export:**
```yaml
dependencies:
  csv: ^5.1.1
  share_plus: ^7.2.1
```

**Implementation:**
```dart
// Create export service
class ReportExportService {
  Future<void> exportToPdf(ReportData data) async {
    // Generate PDF
    // Save to file
    // Share or download
  }

  Future<void> exportToCsv(ReportData data) async {
    // Generate CSV
    // Save to file
    // Share or download
  }
}
```

---

## 7. Testing Guide

### Unit Testing

**Test Each BLoC:**
```dart
// Example: appointments_bloc_test.dart
void main() {
  group('AppointmentsBloc', () {
    late AppointmentsBloc bloc;
    late MockAppointmentAdminRepository repository;

    setUp(() {
      repository = MockAppointmentAdminRepository();
      bloc = AppointmentsBloc(repository);
    });

    test('initial state is AppointmentsInitial', () {
      expect(bloc.state, equals(const AppointmentsInitial()));
    });

    test('loads appointments successfully', () async {
      // Arrange
      when(() => repository.getAllAppointments())
          .thenAnswer((_) async => [mockAppointment]);

      // Act
      bloc.add(const AppointmentsLoadRequested());

      // Assert
      await expectLater(
        bloc.stream,
        emitsInOrder([
          const AppointmentsLoading(),
          isA<AppointmentsLoaded>(),
        ]),
      );
    });
  });
}
```

### Widget Testing

**Test Each Screen:**
```dart
void main() {
  testWidgets('AppointmentsScreen displays list', (tester) async {
    // Arrange
    final bloc = MockAppointmentsBloc();
    when(() => bloc.state).thenReturn(
      AppointmentsLoaded(appointments: [mockAppointment]),
    );

    // Act
    await tester.pumpWidget(
      MaterialApp(
        home: BlocProvider<AppointmentsBloc>.value(
          value: bloc,
          child: const AppointmentsScreen(),
        ),
      ),
    );

    // Assert
    expect(find.byType(AppointmentCard), findsOneWidget);
  });
}
```

### Integration Testing

**Test Complete Flows:**
1. Login → Dashboard → Appointments List → Detail → Update
2. Login → Customers → Search → Detail → View History
3. Login → Services → Add New Service → Save → Verify
4. Login → Reports → Generate Revenue Report → Export PDF

---

## Quick Start Checklist

### For Each Module:

1. **BLoC Layer**
   - [ ] Create event file
   - [ ] Create state file
   - [ ] Create bloc file
   - [ ] Implement all events
   - [ ] Implement all states
   - [ ] Add error handling

2. **Widget Layer**
   - [ ] Create card widget
   - [ ] Create dialog widgets
   - [ ] Create custom widgets
   - [ ] Add proper styling

3. **Screen Layer**
   - [ ] Update list screen
   - [ ] Update/create detail screen
   - [ ] Update/create form screen
   - [ ] Wire up BLoC
   - [ ] Add pull-to-refresh
   - [ ] Add search/filter
   - [ ] Add pagination
   - [ ] Add error states
   - [ ] Add loading states

4. **Navigation**
   - [ ] Update routes.dart
   - [ ] Test navigation flow

5. **Testing**
   - [ ] Write unit tests
   - [ ] Write widget tests
   - [ ] Manual testing

---

## Common Patterns

### BLoC Pattern
```dart
BlocConsumer<ModuleBloc, ModuleState>(
  listener: (context, state) {
    if (state is ModuleError) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(state.message)),
      );
    }
    if (state is ModuleUpdateSuccess) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(state.message)),
      );
    }
  },
  builder: (context, state) {
    if (state is ModuleLoading) {
      return const Center(child: CircularProgressIndicator());
    }
    if (state is ModuleLoaded) {
      return _buildContent(state.data);
    }
    return const Center(child: Text('Something went wrong'));
  },
);
```

### Pull-to-Refresh Pattern
```dart
RefreshIndicator(
  onRefresh: () async {
    context.read<ModuleBloc>().add(const ModuleRefreshRequested());
    await Future.delayed(const Duration(milliseconds: 500));
  },
  child: ListView.builder(...),
);
```

### Search Pattern
```dart
TextField(
  controller: _searchController,
  decoration: const InputDecoration(
    hintText: 'Search...',
    prefixIcon: Icon(Icons.search),
  ),
  onSubmitted: (query) {
    context.read<ModuleBloc>().add(
      ModuleSearchRequested(query),
    );
  },
);
```

### Filter Pattern
```dart
FilterChip(
  label: Text(filterLabel),
  selected: isSelected,
  onSelected: (selected) {
    setState(() {
      _selectedFilter = filter;
    });
    context.read<ModuleBloc>().add(
      ModuleFilterRequested(_selectedFilter),
    );
  },
);
```

---

## Conclusion

Follow this guide module by module. Each module follows the same pattern:
1. BLoC (if not exists)
2. Widgets
3. Screens
4. Navigation
5. Testing

**Estimated completion: 38-49 hours**

Start with Appointments (already 50% done), then move to Customers, Services, Staff, Inventory, and finally Reports.

Good luck! 🚀
