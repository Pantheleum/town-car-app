import 'package:flutter/material.dart';

/// Dialog for updating appointment status
class AppointmentUpdateDialog extends StatefulWidget {
  final String currentStatus;
  final Function(String status, String? notes) onUpdate;

  const AppointmentUpdateDialog({
    super.key,
    required this.currentStatus,
    required this.onUpdate,
  });

  @override
  State<AppointmentUpdateDialog> createState() =>
      _AppointmentUpdateDialogState();
}

class _AppointmentUpdateDialogState extends State<AppointmentUpdateDialog> {
  late String _selectedStatus;
  final _notesController = TextEditingController();

  final List<Map<String, dynamic>> _statuses = [
    {'value': 'PENDING', 'label': 'Pending', 'icon': Icons.schedule},
    {'value': 'CONFIRMED', 'label': 'Confirmed', 'icon': Icons.check_circle},
    {
      'value': 'IN_PROGRESS',
      'label': 'In Progress',
      'icon': Icons.hourglass_empty
    },
    {'value': 'COMPLETED', 'label': 'Completed', 'icon': Icons.done_all},
    {'value': 'CANCELLED', 'label': 'Cancelled', 'icon': Icons.cancel},
  ];

  @override
  void initState() {
    super.initState();
    _selectedStatus = widget.currentStatus;
  }

  @override
  void dispose() {
    _notesController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return AlertDialog(
      title: const Text('Update Appointment Status'),
      content: SingleChildScrollView(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              'Select Status:',
              style: TextStyle(
                fontSize: 14,
                fontWeight: FontWeight.w500,
              ),
            ),
            const SizedBox(height: 12),
            ..._statuses.map((status) {
              final isSelected = _selectedStatus == status['value'];
              return InkWell(
                onTap: () {
                  setState(() {
                    _selectedStatus = status['value'] as String;
                  });
                },
                child: Container(
                  margin: const EdgeInsets.only(bottom: 8),
                  padding: const EdgeInsets.symmetric(
                    horizontal: 12,
                    vertical: 12,
                  ),
                  decoration: BoxDecoration(
                    color: isSelected
                        ? Theme.of(context).primaryColor.withOpacity(0.1)
                        : Colors.grey[100],
                    borderRadius: BorderRadius.circular(8),
                    border: Border.all(
                      color: isSelected
                          ? Theme.of(context).primaryColor
                          : Colors.transparent,
                      width: 2,
                    ),
                  ),
                  child: Row(
                    children: [
                      Icon(
                        status['icon'] as IconData,
                        color: isSelected
                            ? Theme.of(context).primaryColor
                            : Colors.grey[600],
                        size: 20,
                      ),
                      const SizedBox(width: 12),
                      Text(
                        status['label'] as String,
                        style: TextStyle(
                          fontSize: 14,
                          fontWeight:
                              isSelected ? FontWeight.w600 : FontWeight.normal,
                          color: isSelected
                              ? Theme.of(context).primaryColor
                              : Colors.black87,
                        ),
                      ),
                      if (isSelected) ...[
                        const Spacer(),
                        Icon(
                          Icons.check,
                          color: Theme.of(context).primaryColor,
                          size: 20,
                        ),
                      ],
                    ],
                  ),
                ),
              );
            }),
            const SizedBox(height: 16),
            const Text(
              'Notes (Optional):',
              style: TextStyle(
                fontSize: 14,
                fontWeight: FontWeight.w500,
              ),
            ),
            const SizedBox(height: 8),
            TextField(
              controller: _notesController,
              decoration: InputDecoration(
                hintText: 'Add any notes or comments...',
                border: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(8),
                ),
                contentPadding: const EdgeInsets.all(12),
              ),
              maxLines: 3,
            ),
          ],
        ),
      ),
      actions: [
        TextButton(
          onPressed: () => Navigator.pop(context),
          child: const Text('Cancel'),
        ),
        ElevatedButton(
          onPressed: () {
            widget.onUpdate(
              _selectedStatus,
              _notesController.text.isNotEmpty ? _notesController.text : null,
            );
            Navigator.pop(context);
          },
          child: const Text('Update'),
        ),
      ],
    );
  }
}

/// Dialog for assigning staff to appointment
class AssignStaffDialog extends StatefulWidget {
  final List<Map<String, String>> staffList;
  final Function(String staffId) onAssign;
  final String? currentStaffId;

  const AssignStaffDialog({
    super.key,
    required this.staffList,
    required this.onAssign,
    this.currentStaffId,
  });

  @override
  State<AssignStaffDialog> createState() => _AssignStaffDialogState();
}

class _AssignStaffDialogState extends State<AssignStaffDialog> {
  String? _selectedStaffId;

  @override
  void initState() {
    super.initState();
    _selectedStaffId = widget.currentStaffId;
  }

  @override
  Widget build(BuildContext context) {
    return AlertDialog(
      title: const Text('Assign Staff'),
      content: SingleChildScrollView(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              'Select a staff member to assign:',
              style: TextStyle(fontSize: 14),
            ),
            const SizedBox(height: 16),
            if (widget.staffList.isEmpty)
              const Text(
                'No staff members available',
                style: TextStyle(
                  color: Colors.grey,
                  fontStyle: FontStyle.italic,
                ),
              )
            else
              ...widget.staffList.map((staff) {
                final isSelected = _selectedStaffId == staff['id'];
                return InkWell(
                  onTap: () {
                    setState(() {
                      _selectedStaffId = staff['id'];
                    });
                  },
                  child: Container(
                    margin: const EdgeInsets.only(bottom: 8),
                    padding: const EdgeInsets.all(12),
                    decoration: BoxDecoration(
                      color: isSelected
                          ? Theme.of(context).primaryColor.withOpacity(0.1)
                          : Colors.grey[100],
                      borderRadius: BorderRadius.circular(8),
                      border: Border.all(
                        color: isSelected
                            ? Theme.of(context).primaryColor
                            : Colors.transparent,
                        width: 2,
                      ),
                    ),
                    child: Row(
                      children: [
                        CircleAvatar(
                          backgroundColor: Theme.of(context).primaryColor,
                          child: Text(
                            staff['name']![0].toUpperCase(),
                            style: const TextStyle(color: Colors.white),
                          ),
                        ),
                        const SizedBox(width: 12),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                staff['name']!,
                                style: TextStyle(
                                  fontWeight: isSelected
                                      ? FontWeight.w600
                                      : FontWeight.normal,
                                ),
                              ),
                              if (staff['role'] != null)
                                Text(
                                  staff['role']!,
                                  style: TextStyle(
                                    fontSize: 12,
                                    color: Colors.grey[600],
                                  ),
                                ),
                            ],
                          ),
                        ),
                        if (isSelected)
                          Icon(
                            Icons.check_circle,
                            color: Theme.of(context).primaryColor,
                          ),
                      ],
                    ),
                  ),
                );
              }),
          ],
        ),
      ),
      actions: [
        TextButton(
          onPressed: () => Navigator.pop(context),
          child: const Text('Cancel'),
        ),
        ElevatedButton(
          onPressed: _selectedStaffId == null
              ? null
              : () {
                  widget.onAssign(_selectedStaffId!);
                  Navigator.pop(context);
                },
          child: const Text('Assign'),
        ),
      ],
    );
  }
}

/// Dialog for completing appointment
class CompleteAppointmentDialog extends StatefulWidget {
  final double estimatedCost;
  final Function(double actualCost, int mileage, String? notes) onComplete;

  const CompleteAppointmentDialog({
    super.key,
    required this.estimatedCost,
    required this.onComplete,
  });

  @override
  State<CompleteAppointmentDialog> createState() =>
      _CompleteAppointmentDialogState();
}

class _CompleteAppointmentDialogState extends State<CompleteAppointmentDialog> {
  final _formKey = GlobalKey<FormState>();
  final _costController = TextEditingController();
  final _mileageController = TextEditingController();
  final _notesController = TextEditingController();

  @override
  void initState() {
    super.initState();
    _costController.text = widget.estimatedCost.toString();
  }

  @override
  void dispose() {
    _costController.dispose();
    _mileageController.dispose();
    _notesController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return AlertDialog(
      title: const Text('Complete Appointment'),
      content: SingleChildScrollView(
        child: Form(
          key: _formKey,
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              TextFormField(
                controller: _costController,
                decoration: const InputDecoration(
                  labelText: 'Actual Cost',
                  prefixText: '\$ ',
                  border: OutlineInputBorder(),
                ),
                keyboardType: TextInputType.number,
                validator: (value) {
                  if (value == null || value.isEmpty) {
                    return 'Please enter actual cost';
                  }
                  if (double.tryParse(value) == null) {
                    return 'Please enter a valid number';
                  }
                  return null;
                },
              ),
              const SizedBox(height: 16),
              TextFormField(
                controller: _mileageController,
                decoration: const InputDecoration(
                  labelText: 'Mileage',
                  suffixText: 'miles',
                  border: OutlineInputBorder(),
                ),
                keyboardType: TextInputType.number,
                validator: (value) {
                  if (value == null || value.isEmpty) {
                    return 'Please enter mileage';
                  }
                  if (int.tryParse(value) == null) {
                    return 'Please enter a valid number';
                  }
                  return null;
                },
              ),
              const SizedBox(height: 16),
              TextFormField(
                controller: _notesController,
                decoration: const InputDecoration(
                  labelText: 'Notes (Optional)',
                  border: OutlineInputBorder(),
                  hintText: 'Add completion notes...',
                ),
                maxLines: 3,
              ),
            ],
          ),
        ),
      ),
      actions: [
        TextButton(
          onPressed: () => Navigator.pop(context),
          child: const Text('Cancel'),
        ),
        ElevatedButton(
          onPressed: () {
            if (_formKey.currentState!.validate()) {
              widget.onComplete(
                double.parse(_costController.text),
                int.parse(_mileageController.text),
                _notesController.text.isNotEmpty
                    ? _notesController.text
                    : null,
              );
              Navigator.pop(context);
            }
          },
          child: const Text('Complete'),
        ),
      ],
    );
  }
}
