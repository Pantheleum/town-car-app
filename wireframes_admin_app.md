# Car Maintenance App - Admin/Staff Wireframes

## 1. Admin Login Screen
```
┌─────────────────────────┐
│                         │
│         🔧 🚗          │
│    AUTO CARE CENTER     │
│      Admin Portal       │
│                         │
│  ┌───────────────────┐  │
│  │ Employee ID/Email │  │
│  └───────────────────┘  │
│                         │
│  ┌───────────────────┐  │
│  │ Password    👁️   │  │
│  └───────────────────┘  │
│                         │
│  ☐ Remember me          │
│                         │
│  ┌───────────────────┐  │
│  │   ADMIN LOGIN     │  │
│  └───────────────────┘  │
│                         │
│  [ Forgot Password? ]   │
│                         │
│  🔒 Staff Access Only   │
└─────────────────────────┘
```

## 2. Admin Dashboard
```
┌─────────────────────────┐
│ ☰ Dashboard     🔔  👤  │
│─────────────────────────│
│                         │
│  Today's Overview       │
│  Nov 10, 2024           │
│                         │
│ ┌────┐┌────┐┌────┐┌────┐│
│ │ 12 ││ 8  ││$950││ 4  ││
│ │Appt││Work││Rev ││Wait││
│ └────┘└────┘└────┘└────┘│
│                         │
│  Quick Actions          │
│ ┌─────────┐ ┌─────────┐│
│ │  ➕     │ │   📋    ││
│ │  New   │ │  View   ││
│ │Booking │ │  All    ││
│ └─────────┘ └─────────┘│
│ ┌─────────┐ ┌─────────┐│
│ │  👥     │ │   📊    ││
│ │Customer│ │Reports  ││
│ │  List  │ │         ││
│ └─────────┘ └─────────┘│
│                         │
│  Today's Appointments   │
│ ┌─────────────────────┐ │
│ │ 9:00 AM | Bay 1     │ │
│ │ John Doe - Camry    │ │
│ │ Oil Change          │ │
│ │ Status: ⚙️ In Work  │ │
│ │ [View Details]      │ │
│ └─────────────────────┘ │
│ ┌─────────────────────┐ │
│ │ 10:00 AM | Bay 3    │ │
│ │ Jane Smith - Accord │ │
│ │ Tire Rotation       │ │
│ │ Status: ⏳ Waiting  │ │
│ │ [View Details]      │ │
│ └─────────────────────┘ │
│ ┌─────────────────────┐ │
│ │ 11:00 AM | -        │ │
│ │ Mike Brown - Civic  │ │
│ │ Full Service        │ │
│ │ Status: 📅 Scheduled│ │
│ │ [View Details]      │ │
│ └─────────────────────┘ │
│                         │
│─────────────────────────│
│ 🏠  📅  👥  📊  ⚙️    │
└─────────────────────────┘
```

## 3. Sidebar Menu (Expanded)
```
┌─────────────────────────┐
│ 🔧 AUTO CARE      [×]   │
│─────────────────────────│
│                         │
│  👤 Mike Johnson        │
│     Manager             │
│                         │
│─────────────────────────│
│                         │
│  🏠 Dashboard           │
│                         │
│  📅 Appointments        │
│     • Calendar View     │
│     • List View         │
│     • Add New           │
│                         │
│  👥 Customers           │
│     • All Customers     │
│     • Add New           │
│     • Vehicle Records   │
│                         │
│  🛠️ Services            │
│     • Service List      │
│     • Packages          │
│     • Pricing           │
│                         │
│  💰 Payments            │
│     • Transactions      │
│     • Pending           │
│     • Invoices          │
│                         │
│  📦 Inventory           │
│     • Parts             │
│     • Supplies          │
│     • Orders            │
│                         │
│  👔 Staff               │
│     • Employees         │
│     • Schedules         │
│     • Performance       │
│                         │
│  📊 Reports             │
│     • Revenue           │
│     • Services          │
│     • Customer Stats    │
│                         │
│  ⚙️ Settings            │
│                         │
│  🚪 Logout              │
│                         │
└─────────────────────────┘
```

## 4. Appointments Calendar View
```
┌─────────────────────────┐
│ ← Appointments    ➕ 📊 │
│─────────────────────────│
│  📅 Calendar  📋 List   │
│─────────────────────────│
│                         │
│  ⟨  November 2024  ⟩    │
│                         │
│ Mon  Tue  Wed  Thu  Fri │
│  4    5    6    7    8  │
│  ┌─┐  ┌─┐              │
│  │3│  │4│              │
│  └─┘  └─┘              │
│                         │
│  11   12   13   14   15 │
│       ┌─┐  ┌─┐  ┌─┐    │
│       │2│  │3│  │5│    │
│       └─┘  └─┘  └─┘    │
│                         │
│  Today (Nov 10)         │
│─────────────────────────│
│                         │
│ 9:00  ┌───────────────┐ │
│       │John-OilChange │ │
│       │Bay 1 ⚙️       │ │
│       └───────────────┘ │
│10:00  ┌───────────────┐ │
│       │Jane-Tires     │ │
│       │Bay 3 ⏳       │ │
│       └───────────────┘ │
│11:00  ┌───────────────┐ │
│       │Mike-FullServ  │ │
│       │Bay 2 📅       │ │
│       └───────────────┘ │
│12:00  [Empty Slot]      │
│                         │
│ 1:00  [Empty Slot]      │
│                         │
│ 2:00  ┌───────────────┐ │
│       │Sarah-Brake    │ │
│       │Bay 1 📅       │ │
│       └───────────────┘ │
│                         │
│─────────────────────────│
│ 🏠  📅  👥  📊  ⚙️    │
└─────────────────────────┘
```

## 5. Appointment Details (Admin)
```
┌─────────────────────────┐
│ ← Appointment Details   │
│─────────────────────────│
│                         │
│  Status: ⚙️ In Progress │
│                         │
│─────────────────────────│
│                         │
│  Customer Information   │
│  👤 John Doe            │
│  📧 john@email.com      │
│  📱 (555) 123-4567      │
│  [View Customer]        │
│                         │
│─────────────────────────│
│                         │
│  Vehicle Information    │
│  🚗 Toyota Camry        │
│  📋 ABC-1234            │
│  📅 2020 Model          │
│  ⚙️ 45,000 km          │
│                         │
│─────────────────────────│
│                         │
│  Appointment Details    │
│  📅 Nov 10, 2024        │
│  ⏰ 9:00 AM - 9:30 AM   │
│  🏭 Bay: 1              │
│  👷 Tech: Mike Smith    │
│                         │
│─────────────────────────│
│                         │
│  Services:              │
│  ☑ Oil Change     $50   │
│  ☑ Air Filter     $15   │
│                         │
│  Additional Services:   │
│  ☐ Tire Rotation  $30   │
│  ☐ Brake Check    $40   │
│  [Add Service]          │
│                         │
│─────────────────────────│
│                         │
│  Notes:                 │
│  ┌─────────────────────┐│
│  │Customer requested   ││
│  │synthetic oil        ││
│  └─────────────────────┘│
│                         │
│  Total: $65             │
│  Payment: ⏳ Pending    │
│                         │
│─────────────────────────│
│                         │
│ Update Status:          │
│ ┌──────┐┌──────┐┌──────┐│
│ │Sched.││InWork││Ready ││
│ └──────┘└──────┘└──────┘│
│ ┌──────┐┌──────┐┌──────┐│
│ │Complt││Cancel││NoShow││
│ └──────┘└──────┘└──────┘│
│                         │
│ ┌───────────────────┐   │
│ │  SAVE CHANGES     │   │
│ └───────────────────┘   │
│ ┌───────────────────┐   │
│ │  GENERATE INVOICE │   │
│ └───────────────────┘   │
│                         │
└─────────────────────────┘
```

## 6. Create New Appointment
```
┌─────────────────────────┐
│ ← New Appointment       │
│─────────────────────────│
│                         │
│  Select Customer        │
│ ┌─────────────────────┐ │
│ │ 🔍 Search customer  │ │
│ └─────────────────────┘ │
│                         │
│ Recent Customers:       │
│ • John Doe              │
│ • Jane Smith            │
│ • Mike Brown            │
│ [+ Add New Customer]    │
│                         │
│  Select Vehicle         │
│ ┌─────────────────────┐ │
│ │ Toyota Camry     ▼  │ │
│ │ ABC-1234            │ │
│ └─────────────────────┘ │
│                         │
│  Date & Time            │
│ ┌─────────┐┌──────────┐ │
│ │Nov 10 ▼││9:00 AM ▼ │ │
│ └─────────┘└──────────┘ │
│                         │
│  Duration               │
│ ┌─────────────────────┐ │
│ │ 30 minutes       ▼  │ │
│ └─────────────────────┘ │
│                         │
│  Assign Bay             │
│ ┌─────────────────────┐ │
│ │ Bay 1            ▼  │ │
│ └─────────────────────┘ │
│                         │
│  Assign Technician      │
│ ┌─────────────────────┐ │
│ │ Mike Smith       ▼  │ │
│ └─────────────────────┘ │
│                         │
│  Select Services        │
│ ☐ Oil Change      $50   │
│ ☐ Tire Rotation   $30   │
│ ☐ Brake Check     $40   │
│ ☐ Full Service    $200  │
│ [+ Add Custom Service]  │
│                         │
│  Notes                  │
│ ┌─────────────────────┐ │
│ │                     │ │
│ └─────────────────────┘ │
│                         │
│ ☑ Send confirmation SMS │
│ ☑ Send confirmation email│
│                         │
│ ┌───────────────────┐   │
│ │ CREATE APPOINTMENT│   │
│ └───────────────────┘   │
└─────────────────────────┘
```

## 7. Customer List
```
┌─────────────────────────┐
│ ← Customers       🔍  ➕ │
│─────────────────────────│
│                         │
│ ┌─────────────────────┐ │
│ │ Search customers... │ │
│ └─────────────────────┘ │
│                         │
│ Filter: All ▼  Sort: A-Z│
│                         │
│─────────────────────────│
│                         │
│ ┌─────────────────────┐ │
│ │ 👤 John Doe         │ │
│ │ john@email.com      │ │
│ │ (555) 123-4567      │ │
│ │                     │ │
│ │ Vehicles: 2         │ │
│ │ Last Visit: Nov 1   │ │
│ │ Total Spent: $850   │ │
│ │                     │ │
│ │ [View] [Book]       │ │
│ └─────────────────────┘ │
│                         │
│ ┌─────────────────────┐ │
│ │ 👤 Jane Smith       │ │
│ │ jane@email.com      │ │
│ │ (555) 234-5678      │ │
│ │                     │ │
│ │ Vehicles: 1         │ │
│ │ Last Visit: Oct 20  │ │
│ │ Total Spent: $430   │ │
│ │                     │ │
│ │ [View] [Book]       │ │
│ └─────────────────────┘ │
│                         │
│ ┌─────────────────────┐ │
│ │ 👤 Mike Brown       │ │
│ │ mike@email.com      │ │
│ │ (555) 345-6789      │ │
│ │                     │ │
│ │ Vehicles: 1         │ │
│ │ Last Visit: Sep 15  │ │
│ │ Total Spent: $620   │ │
│ │                     │ │
│ │ [View] [Book]       │ │
│ └─────────────────────┘ │
│                         │
│─────────────────────────│
│ 🏠  📅  👥  📊  ⚙️    │
└─────────────────────────┘
```

## 8. Customer Details
```
┌─────────────────────────┐
│ ← Customer Details  ✏️  │
│─────────────────────────│
│                         │
│      [Profile Pic]      │
│       John Doe          │
│  ⭐⭐⭐⭐⭐ VIP       │
│                         │
│─────────────────────────│
│                         │
│  Contact Information    │
│  📧 john@email.com      │
│  📱 (555) 123-4567      │
│  📍 123 Main St, City   │
│                         │
│─────────────────────────│
│                         │
│  Vehicles (2)           │
│  🚗 Toyota Camry        │
│     ABC-1234 | 2020     │
│  🚗 Honda Accord        │
│     XYZ-5678 | 2018     │
│  [+ Add Vehicle]        │
│                         │
│─────────────────────────│
│                         │
│  Statistics             │
│  Total Visits: 24       │
│  Total Spent: $850      │
│  Loyalty Points: 250    │
│  Member Since: Jan 2023 │
│                         │
│─────────────────────────│
│                         │
│  Recent Service History │
│ ┌─────────────────────┐ │
│ │ Nov 1 - Oil Change  │ │
│ │ Camry | $75 | ✅    │ │
│ └─────────────────────┘ │
│ ┌─────────────────────┐ │
│ │ Oct 1 - Tire Rotate │ │
│ │ Accord | $30 | ✅   │ │
│ └─────────────────────┘ │
│  [View All History]     │
│                         │
│─────────────────────────│
│                         │
│  Notes                  │
│ ┌─────────────────────┐ │
│ │ Prefers synthetic   │ │
│ │ oil. Always on time.│ │
│ └─────────────────────┘ │
│  [Edit Notes]           │
│                         │
│  ┌───────────────────┐  │
│  │ BOOK APPOINTMENT  │  │
│  └───────────────────┘  │
│  ┌───────────────────┐  │
│  │ SEND MESSAGE      │  │
│  └───────────────────┘  │
│                         │
└─────────────────────────┘
```

## 9. Services Management
```
┌─────────────────────────┐
│ ← Services        🔍  ➕ │
│─────────────────────────│
│                         │
│  Active Services (12)   │
│                         │
│ ┌─────────────────────┐ │
│ │ 🛢️ OIL CHANGE       │ │
│ │                     │ │
│ │ Duration: 30 min    │ │
│ │ Price: $50          │ │
│ │ Category: Routine   │ │
│ │                     │ │
│ │ ☑ Active            │ │
│ │                     │ │
│ │ [Edit] [Deactivate] │ │
│ └─────────────────────┘ │
│                         │
│ ┌─────────────────────┐ │
│ │ 🛞 TIRE ROTATION    │ │
│ │                     │ │
│ │ Duration: 45 min    │ │
│ │ Price: $30          │ │
│ │ Category: Routine   │ │
│ │                     │ │
│ │ ☑ Active            │ │
│ │                     │ │
│ │ [Edit] [Deactivate] │ │
│ └─────────────────────┘ │
│                         │
│ ┌─────────────────────┐ │
│ │ 🔧 BRAKE SERVICE    │ │
│ │                     │ │
│ │ Duration: 90 min    │ │
│ │ Price: From $80     │ │
│ │ Category: Repair    │ │
│ │                     │ │
│ │ ☑ Active            │ │
│ │                     │ │
│ │ [Edit] [Deactivate] │ │
│ └─────────────────────┘ │
│                         │
│  Service Packages (3)   │
│  [View Packages]        │
│                         │
│─────────────────────────│
│ 🏠  📅  👥  📊  ⚙️    │
└─────────────────────────┘
```

## 10. Edit Service
```
┌─────────────────────────┐
│ ← Edit Service          │
│─────────────────────────│
│                         │
│  Service Name           │
│  ┌───────────────────┐  │
│  │ Oil Change        │  │
│  └───────────────────┘  │
│                         │
│  Description            │
│  ┌───────────────────┐  │
│  │ Complete oil and  │  │
│  │ filter change with│  │
│  │ inspection        │  │
│  └───────────────────┘  │
│                         │
│  Category               │
│  ┌───────────────────┐  │
│  │ Routine Maint. ▼  │  │
│  └───────────────────┘  │
│                         │
│  Duration               │
│  ┌───────────────────┐  │
│  │ 30 minutes     ▼  │  │
│  └───────────────────┘  │
│                         │
│  Pricing                │
│  ┌───────────────────┐  │
│  │ Base Price: $50   │  │
│  └───────────────────┘  │
│                         │
│  ☐ Variable pricing     │
│  ☑ Show in app          │
│  ☑ Available for booking│
│                         │
│  Required Parts         │
│  • Oil (5 quarts)       │
│  • Oil Filter           │
│  [+ Add Part]           │
│                         │
│  Icon/Image             │
│  ┌───────────────────┐  │
│  │  [🛢️ Oil Change]  │  │
│  │  [Upload Image]   │  │
│  └───────────────────┘  │
│                         │
│  ┌───────────────────┐  │
│  │  SAVE CHANGES     │  │
│  └───────────────────┘  │
│  ┌───────────────────┐  │
│  │  DELETE SERVICE   │  │
│  └───────────────────┘  │
│                         │
└─────────────────────────┘
```

## 11. Payments/Transactions
```
┌─────────────────────────┐
│ ← Payments        🔍  💰 │
│─────────────────────────│
│                         │
│  Today's Revenue: $850  │
│                         │
│  Filter: Today ▼        │
│  Status: All ▼          │
│                         │
│─────────────────────────│
│                         │
│ ┌─────────────────────┐ │
│ │ INV-001234          │ │
│ │ John Doe            │ │
│ │ Oil Change          │ │
│ │                     │ │
│ │ $82.50              │ │
│ │ ✅ Paid             │ │
│ │ 💳 Card ****1234    │ │
│ │                     │ │
│ │ 10:30 AM            │ │
│ │ [View] [Print]      │ │
│ └─────────────────────┘ │
│                         │
│ ┌─────────────────────┐ │
│ │ INV-001235          │ │
│ │ Jane Smith          │ │
│ │ Tire Rotation       │ │
│ │                     │ │
│ │ $33.00              │ │
│ │ ⏳ Pending          │ │
│ │ 💵 Cash             │ │
│ │                     │ │
│ │ 11:45 AM            │ │
│ │ [View] [Collect]    │ │
│ └─────────────────────┘ │
│                         │
│ ┌─────────────────────┐ │
│ │ INV-001236          │ │
│ │ Mike Brown          │ │
│ │ Full Service        │ │
│ │                     │ │
│ │ $220.00             │ │
│ │ ✅ Paid             │ │
│ │ 💳 Card ****5678    │ │
│ │                     │ │
│ │ 2:15 PM             │ │
│ │ [View] [Print]      │ │
│ └─────────────────────┘ │
│                         │
│─────────────────────────│
│ 🏠  📅  👥  📊  ⚙️    │
└─────────────────────────┘
```

## 12. Invoice Generation
```
┌─────────────────────────┐
│ ← Create Invoice        │
│─────────────────────────│
│                         │
│  Customer: John Doe     │
│  Vehicle: Camry ABC-1234│
│  Date: Nov 10, 2024     │
│                         │
│─────────────────────────│
│                         │
│  Services Rendered:     │
│                         │
│ ┌─────────────────────┐ │
│ │ Oil Change    $50.00│ │
│ │ [×]                 │ │
│ └─────────────────────┘ │
│ ┌─────────────────────┐ │
│ │ Air Filter    $15.00│ │
│ │ [×]                 │ │
│ └─────────────────────┘ │
│                         │
│  [+ Add Service/Part]   │
│                         │
│─────────────────────────│
│                         │
│  Parts Used:            │
│ • Oil (5qt) - $25.00    │
│ • Oil Filter - $8.00    │
│ • Air Filter - $10.00   │
│                         │
│  Labor: $45.00          │
│                         │
│─────────────────────────│
│                         │
│  Subtotal:       $65.00 │
│  Tax (10%):       $6.50 │
│  Discount:        $0.00 │
│                         │
│  Total:          $71.50 │
│                         │
│─────────────────────────│
│                         │
│  Payment Method         │
│  ⦿ Cash                 │
│  ○ Credit Card          │
│  ○ Debit Card           │
│  ○ Other                │
│                         │
│  ☑ Send email to customer│
│  ☑ Send SMS receipt     │
│                         │
│  Notes (Optional)       │
│ ┌─────────────────────┐ │
│ │                     │ │
│ └─────────────────────┘ │
│                         │
│ ┌──────────┐┌─────────┐ │
│ │ PREVIEW  ││  SAVE   │ │
│ └──────────┘└─────────┘ │
│                         │
└─────────────────────────┘
```

## 13. Inventory Management
```
┌─────────────────────────┐
│ ← Inventory       🔍  ➕ │
│─────────────────────────│
│                         │
│  📊 Overview            │
│  Total Items: 156       │
│  Low Stock: 8 ⚠️       │
│  Out of Stock: 2 🔴     │
│                         │
│  Category: All ▼        │
│  Sort: A-Z ▼            │
│                         │
│─────────────────────────│
│                         │
│ ┌─────────────────────┐ │
│ │ 🛢️ Motor Oil 5W-30  │ │
│ │                     │ │
│ │ Stock: 45 units     │ │
│ │ Min Level: 20       │ │
│ │ Unit Price: $5.00   │ │
│ │                     │ │
│ │ Status: ✅ In Stock │ │
│ │ [Edit] [Order]      │ │
│ └─────────────────────┘ │
│                         │
│ ┌─────────────────────┐ │
│ │ 🔩 Oil Filter       │ │
│ │                     │ │
│ │ Stock: 12 units ⚠️  │ │
│ │ Min Level: 15       │ │
│ │ Unit Price: $8.00   │ │
│ │                     │ │
│ │ Status: ⚠️ Low Stock│ │
│ │ [Edit] [Order]      │ │
│ └─────────────────────┘ │
│                         │
│ ┌─────────────────────┐ │
│ │ 🔋 Car Battery      │ │
│ │                     │ │
│ │ Stock: 0 units 🔴   │ │
│ │ Min Level: 5        │ │
│ │ Unit Price: $120.00 │ │
│ │                     │ │
│ │ Status: 🔴 Out      │ │
│ │ [Edit] [Order Now]  │ │
│ └─────────────────────┘ │
│                         │
│  Pending Orders (3)     │
│  [View Orders]          │
│                         │
│─────────────────────────│
│ 🏠  📅  👥  📊  ⚙️    │
└─────────────────────────┘
```

## 14. Staff Management
```
┌─────────────────────────┐
│ ← Staff           🔍  ➕ │
│─────────────────────────│
│                         │
│  Active Staff: 8        │
│  On Duty: 5             │
│  Off Today: 3           │
│                         │
│─────────────────────────│
│                         │
│ ┌─────────────────────┐ │
│ │ 👤 Mike Smith       │ │
│ │ Senior Technician   │ │
│ │                     │ │
│ │ 🟢 On Duty          │ │
│ │ Bay: 1 | Task: Oil  │ │
│ │                     │ │
│ │ Today: 3 jobs done  │ │
│ │ Rating: ⭐⭐⭐⭐⭐ │ │
│ │                     │ │
│ │ [View] [Schedule]   │ │
│ └─────────────────────┘ │
│                         │
│ ┌─────────────────────┐ │
│ │ 👤 Sarah Johnson    │ │
│ │ Technician          │ │
│ │                     │ │
│ │ 🟢 On Duty          │ │
│ │ Bay: 3 | Task: Tire │ │
│ │                     │ │
│ │ Today: 2 jobs done  │ │
│ │ Rating: ⭐⭐⭐⭐   │ │
│ │                     │ │
│ │ [View] [Schedule]   │ │
│ └─────────────────────┘ │
│                         │
│ ┌─────────────────────┐ │
│ │ 👤 Tom Davis        │ │
│ │ Technician          │ │
│ │                     │ │
│ │ 🔴 Off Duty         │ │
│ │ Day Off             │ │
│ │                     │ │
│ │ This Week: 12 jobs  │ │
│ │ Rating: ⭐⭐⭐⭐   │ │
│ │                     │ │
│ │ [View] [Schedule]   │ │
│ └─────────────────────┘ │
│                         │
│─────────────────────────│
│ 🏠  📅  👥  📊  ⚙️    │
└─────────────────────────┘
```

## 15. Reports Dashboard
```
┌─────────────────────────┐
│ ← Reports          📊    │
│─────────────────────────│
│                         │
│  Period: This Month ▼   │
│                         │
│─────────────────────────│
│                         │
│  Revenue Analytics      │
│                         │
│  Total Revenue: $25,400 │
│  Avg per Day: $850      │
│  Growth: +15% ↗️        │
│                         │
│  ┌───────────────────┐  │
│  │  [Revenue Chart]  │  │
│  │     📈           │  │
│  │                   │  │
│  └───────────────────┘  │
│                         │
│─────────────────────────│
│                         │
│  Popular Services       │
│  1. Oil Change (45)     │
│  2. Tire Rotation (32)  │
│  3. Brake Service (18)  │
│  4. Full Service (12)   │
│  5. AC Service (9)      │
│                         │
│─────────────────────────│
│                         │
│  Customer Stats         │
│  New Customers: 12      │
│  Returning: 45          │
│  Retention: 78%         │
│                         │
│─────────────────────────│
│                         │
│  Staff Performance      │
│  Top Performer:         │
│  Mike Smith (35 jobs)   │
│  Avg Rating: 4.8/5      │
│                         │
│─────────────────────────│
│                         │
│  ┌───────────────────┐  │
│  │ EXPORT REPORT     │  │
│  │ 📄 PDF  📊 Excel  │  │
│  └───────────────────┘  │
│                         │
│─────────────────────────│
│ 🏠  📅  👥  📊  ⚙️    │
└─────────────────────────┘
```

## 16. Settings
```
┌─────────────────────────┐
│ ← Settings              │
│─────────────────────────│
│                         │
│  Business Settings      │
│  🏢 Business Info    >  │
│  ⏰ Operating Hours  >  │
│  🏭 Service Bays     >  │
│  💰 Tax & Pricing    >  │
│                         │
│─────────────────────────│
│                         │
│  App Settings           │
│  📱 Customer App     >  │
│  🔔 Notifications    >  │
│  📧 Email Templates  >  │
│  💬 SMS Templates    >  │
│                         │
│─────────────────────────│
│                         │
│  System Settings        │
│  👥 User Roles       >  │
│  🔐 Security         >  │
│  🔄 Backups          >  │
│  🔗 Integrations     >  │
│                         │
│─────────────────────────│
│                         │
│  Preferences            │
│  🌐 Language: English   │
│  🕐 Timezone: EST       │
│  💵 Currency: USD       │
│  📅 Date Format: MM/DD  │
│                         │
│─────────────────────────│
│                         │
│  Support & Help         │
│  ❓ Help Center      >  │
│  📞 Contact Support  >  │
│  📖 Documentation    >  │
│                         │
│  Version 1.0.0          │
│                         │
│─────────────────────────│
│ 🏠  📅  👥  📊  ⚙️    │
└─────────────────────────┘
```

## 17. Notifications Center
```
┌─────────────────────────┐
│ ← Notifications         │
│─────────────────────────│
│                         │
│  Today                  │
│                         │
│ ┌─────────────────────┐ │
│ │ 🔔 New appointment  │ │
│ │    booked           │ │
│ │ Jane Smith - Tire   │ │
│ │ Nov 25, 10:00 AM    │ │
│ │ 5 mins ago          │ │
│ └─────────────────────┘ │
│                         │
│ ┌─────────────────────┐ │
│ │ ⚠️ Low stock alert  │ │
│ │ Oil Filter running  │ │
│ │ low (12 units left) │ │
│ │ 1 hour ago          │ │
│ └─────────────────────┘ │
│                         │
│ ┌─────────────────────┐ │
│ │ ✅ Payment received │ │
│ │ John Doe - $82.50   │ │
│ │ INV-001234          │ │
│ │ 2 hours ago         │ │
│ └─────────────────────┘ │
│                         │
│ ┌─────────────────────┐ │
│ │ 📅 Upcoming appt    │ │
│ │ Mike Brown at 2PM   │ │
│ │ Full Service        │ │
│ │ 3 hours ago         │ │
│ └─────────────────────┘ │
│                         │
│  Yesterday              │
│                         │
│ ┌─────────────────────┐ │
│ │ 🔴 Out of stock     │ │
│ │ Car Battery (0)     │ │
│ └─────────────────────┘ │
│                         │
│  [Mark All as Read]     │
│  [Clear All]            │
│                         │
└─────────────────────────┘
```
