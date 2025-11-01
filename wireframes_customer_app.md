# Car Maintenance App - Customer Wireframes

## 1. Splash Screen
```
┌─────────────────────────┐
│                         │
│                         │
│         🔧 🚗          │
│                         │
│    AUTO CARE CENTER     │
│                         │
│   Your Car, Our Care    │
│                         │
│                         │
│      ⚪⚪⚪             │
│      Loading...         │
│                         │
└─────────────────────────┘
```

## 2. Welcome/Login Screen
```
┌─────────────────────────┐
│                         │
│         🔧 🚗          │
│    AUTO CARE CENTER     │
│                         │
│  ┌───────────────────┐  │
│  │ Email/Phone       │  │
│  └───────────────────┘  │
│                         │
│  ┌───────────────────┐  │
│  │ Password    👁️   │  │
│  └───────────────────┘  │
│                         │
│  [ Forgot Password? ]   │
│                         │
│  ┌───────────────────┐  │
│  │     LOGIN         │  │
│  └───────────────────┘  │
│                         │
│  ┌───────────────────┐  │
│  │  Sign up with     │  │
│  │  📧 Google  📱    │  │
│  └───────────────────┘  │
│                         │
│  Don't have an account? │
│     [ Sign Up ]         │
└─────────────────────────┘
```

## 3. Sign Up Screen
```
┌─────────────────────────┐
│  ← Create Account       │
│─────────────────────────│
│                         │
│  ┌───────────────────┐  │
│  │ Full Name         │  │
│  └───────────────────┘  │
│                         │
│  ┌───────────────────┐  │
│  │ Email Address     │  │
│  └───────────────────┘  │
│                         │
│  ┌───────────────────┐  │
│  │ Phone Number      │  │
│  └───────────────────┘  │
│                         │
│  ┌───────────────────┐  │
│  │ Password          │  │
│  └───────────────────┘  │
│                         │
│  ┌───────────────────┐  │
│  │ Confirm Password  │  │
│  └───────────────────┘  │
│                         │
│  ☐ I agree to Terms   │
│     and Privacy Policy  │
│                         │
│  ┌───────────────────┐  │
│  │   CREATE ACCOUNT  │  │
│  └───────────────────┘  │
└─────────────────────────┘
```

## 4. Home/Dashboard Screen
```
┌─────────────────────────┐
│  AUTO CARE   🔔(3)  👤  │
│─────────────────────────│
│                         │
│  Hello, John! 👋        │
│                         │
│ ┌─────────────────────┐ │
│ │ 🚗 Toyota Camry     │ │
│ │ ABC-1234       ▼    │ │
│ │ Next Service: 15 Nov│ │
│ └─────────────────────┘ │
│                         │
│  Quick Actions          │
│ ┌─────────┐ ┌─────────┐│
│ │  📅     │ │   🛠️   ││
│ │ Book    │ │ Services││
│ │Appoint. │ │         ││
│ └─────────┘ └─────────┘│
│ ┌─────────┐ ┌─────────┐│
│ │  📋     │ │   💰    ││
│ │History  │ │ Payments││
│ │         │ │         ││
│ └─────────┘ └─────────┘│
│                         │
│  Upcoming Appointments  │
│ ┌─────────────────────┐ │
│ │ 📅 Nov 10, 2:00 PM  │ │
│ │ Oil Change          │ │
│ │ Status: Confirmed   │ │
│ └─────────────────────┘ │
│ ┌─────────────────────┐ │
│ │ 📅 Nov 25, 10:00 AM │ │
│ │ Tire Rotation       │ │
│ │ Status: Pending     │ │
│ └─────────────────────┘ │
│                         │
│─────────────────────────│
│ 🏠  📅  🚗  💬  👤    │
└─────────────────────────┘
```

## 5. Book Appointment Screen
```
┌─────────────────────────┐
│  ← Book Appointment     │
│─────────────────────────│
│                         │
│  Select Vehicle         │
│ ┌─────────────────────┐ │
│ │ 🚗 Toyota Camry  ▼ │ │
│ │ ABC-1234            │ │
│ └─────────────────────┘ │
│                         │
│  Select Service(s)      │
│ ┌─────────────────────┐ │
│ │ ☑ Oil Change   $50  │ │
│ │ ☐ Tire Rotation $30 │ │
│ │ ☐ Brake Check  $40  │ │
│ │ ☐ Full Service $200 │ │
│ │ ☐ AC Service   $80  │ │
│ │   [View All...]     │ │
│ └─────────────────────┘ │
│                         │
│  Select Date            │
│ ┌─────────────────────┐ │
│ │ 📅 Nov 10, 2024    │ │
│ └─────────────────────┘ │
│                         │
│  Available Time Slots   │
│ ┌────┐┌────┐┌────┐┌────│
│ │9AM ││10AM││11AM││2PM │
│ └────┘└────┘└────┘└────│
│ Selected: 2:00 PM       │
│                         │
│  Add Notes (Optional)   │
│ ┌─────────────────────┐ │
│ │                     │ │
│ └─────────────────────┘ │
│                         │
│ Total: $50              │
│ ┌───────────────────┐   │
│ │  CONFIRM BOOKING  │   │
│ └───────────────────┘   │
└─────────────────────────┘
```

## 6. Services Catalog Screen
```
┌─────────────────────────┐
│  ← Services       🔍     │
│─────────────────────────│
│                         │
│  🔧 All  🛢️ Oil  🔩    │
│  🛞 Tires  ❄️ AC  🔋   │
│                         │
│─────────────────────────│
│                         │
│ ┌─────────────────────┐ │
│ │ 🛢️ OIL CHANGE      │ │
│ │ Regular oil & filter│ │
│ │ 30 mins  |  $50     │ │
│ │          [BOOK NOW] │ │
│ └─────────────────────┘ │
│                         │
│ ┌─────────────────────┐ │
│ │ 🛞 TIRE ROTATION    │ │
│ │ All 4 tires rotated │ │
│ │ 45 mins  |  $30     │ │
│ │          [BOOK NOW] │ │
│ └─────────────────────┘ │
│                         │
│ ┌─────────────────────┐ │
│ │ 🔧 BRAKE SERVICE    │ │
│ │ Inspection & repair │ │
│ │ 1-2 hrs  |  From $80│ │
│ │          [BOOK NOW] │ │
│ └─────────────────────┘ │
│                         │
│ ┌─────────────────────┐ │
│ │ ⚡ FULL SERVICE     │ │
│ │ Complete checkup    │ │
│ │ 2-3 hrs  |  $200    │ │
│ │          [BOOK NOW] │ │
│ └─────────────────────┘ │
│                         │
│─────────────────────────│
│ 🏠  📅  🚗  💬  👤    │
└─────────────────────────┘
```

## 7. My Vehicles Screen
```
┌─────────────────────────┐
│  ← My Vehicles      ➕   │
│─────────────────────────│
│                         │
│ ┌─────────────────────┐ │
│ │      [Car Image]    │ │
│ │   Toyota Camry      │ │
│ │   ABC-1234          │ │
│ │   2020 Model        │ │
│ │                     │ │
│ │ Next Service:       │ │
│ │ Nov 15, 2024        │ │
│ │                     │ │
│ │ Last Service:       │ │
│ │ Oct 1, 2024         │ │
│ │                     │ │
│ │ [View History]      │ │
│ │ [Edit] [Remove]     │ │
│ └─────────────────────┘ │
│                         │
│ ┌─────────────────────┐ │
│ │      [Car Image]    │ │
│ │   Honda Accord      │ │
│ │   XYZ-5678          │ │
│ │   2018 Model        │ │
│ │                     │ │
│ │ Next Service:       │ │
│ │ Dec 1, 2024         │ │
│ │                     │ │
│ │ Last Service:       │ │
│ │ Sep 20, 2024        │ │
│ │                     │ │
│ │ [View History]      │ │
│ │ [Edit] [Remove]     │ │
│ └─────────────────────┘ │
│                         │
│─────────────────────────│
│ 🏠  📅  🚗  💬  👤    │
└─────────────────────────┘
```

## 8. Add Vehicle Screen
```
┌─────────────────────────┐
│  ← Add Vehicle          │
│─────────────────────────│
│                         │
│  ┌───────────────────┐  │
│  │ 📸 Add Photo      │  │
│  │   [Upload Image]  │  │
│  └───────────────────┘  │
│                         │
│  Vehicle Make           │
│  ┌───────────────────┐  │
│  │ Toyota         ▼  │  │
│  └───────────────────┘  │
│                         │
│  Model                  │
│  ┌───────────────────┐  │
│  │ Camry          ▼  │  │
│  └───────────────────┘  │
│                         │
│  Year                   │
│  ┌───────────────────┐  │
│  │ 2020           ▼  │  │
│  └───────────────────┘  │
│                         │
│  License Plate          │
│  ┌───────────────────┐  │
│  │ ABC-1234          │  │
│  └───────────────────┘  │
│                         │
│  VIN (Optional)         │
│  ┌───────────────────┐  │
│  │                   │  │
│  └───────────────────┘  │
│                         │
│  Current Mileage        │
│  ┌───────────────────┐  │
│  │ 45000 km          │  │
│  └───────────────────┘  │
│                         │
│  ┌───────────────────┐  │
│  │   ADD VEHICLE     │  │
│  └───────────────────┘  │
└─────────────────────────┘
```

## 9. Appointments Screen
```
┌─────────────────────────┐
│  Appointments      📅➕  │
│─────────────────────────│
│                         │
│  📍 Upcoming  Past  All │
│─────────────────────────│
│                         │
│ ┌─────────────────────┐ │
│ │ Nov 10, 2024        │ │
│ │ 2:00 PM - 2:30 PM   │ │
│ │                     │ │
│ │ 🛢️ Oil Change       │ │
│ │ Toyota Camry        │ │
│ │                     │ │
│ │ ✅ Confirmed        │ │
│ │                     │ │
│ │ [Reschedule][Cancel]│ │
│ └─────────────────────┘ │
│                         │
│ ┌─────────────────────┐ │
│ │ Nov 25, 2024        │ │
│ │ 10:00 AM - 10:45 AM │ │
│ │                     │ │
│ │ 🛞 Tire Rotation    │ │
│ │ Honda Accord        │ │
│ │                     │ │
│ │ ⏳ Pending          │ │
│ │                     │ │
│ │ [Reschedule][Cancel]│ │
│ └─────────────────────┘ │
│                         │
│ ┌─────────────────────┐ │
│ │ Dec 5, 2024         │ │
│ │ 3:00 PM - 5:00 PM   │ │
│ │                     │ │
│ │ 🔧 Full Service     │ │
│ │ Toyota Camry        │ │
│ │                     │ │
│ │ ⏳ Pending          │ │
│ │                     │ │
│ │ [Reschedule][Cancel]│ │
│ └─────────────────────┘ │
│                         │
│─────────────────────────│
│ 🏠  📅  🚗  💬  👤    │
└─────────────────────────┘
```

## 10. Service History Screen
```
┌─────────────────────────┐
│  ← Service History  🔍  │
│─────────────────────────│
│                         │
│  Filter by Vehicle      │
│ ┌─────────────────────┐ │
│ │ All Vehicles     ▼  │ │
│ └─────────────────────┘ │
│                         │
│ ┌─────────────────────┐ │
│ │ Oct 1, 2024         │ │
│ │ Toyota Camry        │ │
│ │                     │ │
│ │ 🛢️ Oil Change       │ │
│ │ 🔧 Air Filter       │ │
│ │                     │ │
│ │ Total: $75          │ │
│ │ Status: ✅ Completed│ │
│ │                     │ │
│ │ [View Invoice]      │ │
│ └─────────────────────┘ │
│                         │
│ ┌─────────────────────┐ │
│ │ Sep 20, 2024        │ │
│ │ Honda Accord        │ │
│ │                     │ │
│ │ 🛞 Tire Rotation    │ │
│ │ 🔋 Battery Check    │ │
│ │                     │ │
│ │ Total: $30          │ │
│ │ Status: ✅ Completed│ │
│ │                     │ │
│ │ [View Invoice]      │ │
│ └─────────────────────┘ │
│                         │
│ ┌─────────────────────┐ │
│ │ Aug 15, 2024        │ │
│ │ Toyota Camry        │ │
│ │                     │ │
│ │ ⚡ Full Service     │ │
│ │                     │ │
│ │ Total: $200         │ │
│ │ Status: ✅ Completed│ │
│ │                     │ │
│ │ [View Invoice]      │ │
│ └─────────────────────┘ │
│                         │
│─────────────────────────│
│ 🏠  📅  🚗  💬  👤    │
└─────────────────────────┘
```

## 11. Invoice/Receipt Screen
```
┌─────────────────────────┐
│  ← Invoice        📤     │
│─────────────────────────│
│                         │
│    AUTO CARE CENTER     │
│  123 Main St, City      │
│  Phone: (555) 123-4567  │
│                         │
│─────────────────────────│
│                         │
│  Invoice #: INV-001234  │
│  Date: Oct 1, 2024      │
│  Time: 2:30 PM          │
│                         │
│  Customer: John Doe     │
│  Vehicle: Toyota Camry  │
│  Plate: ABC-1234        │
│                         │
│─────────────────────────│
│                         │
│  Services:              │
│                         │
│  Oil Change       $50   │
│  Oil Filter       $15   │
│  Air Filter       $10   │
│                         │
│─────────────────────────│
│                         │
│  Subtotal:        $75   │
│  Tax (10%):       $7.50 │
│  Total:          $82.50 │
│                         │
│  Payment Method:        │
│  Credit Card ****1234   │
│  ✅ Paid                │
│                         │
│─────────────────────────│
│                         │
│  Technician: Mike Smith │
│  Warranty: 90 days      │
│                         │
│  Next Service Due:      │
│  Jan 1, 2025 or         │
│  50,000 km              │
│                         │
│  ┌───────────────────┐  │
│  │  DOWNLOAD PDF     │  │
│  └───────────────────┘  │
│  ┌───────────────────┐  │
│  │  EMAIL RECEIPT    │  │
│  └───────────────────┘  │
│                         │
└─────────────────────────┘
```

## 12. Real-time Service Tracking
```
┌─────────────────────────┐
│  ← Service Status       │
│─────────────────────────│
│                         │
│  Toyota Camry - ABC-1234│
│  Oil Change Service     │
│                         │
│  ⏱️ Estimated: 2:30 PM  │
│                         │
│─────────────────────────│
│                         │
│  ✅ Vehicle Checked In  │
│     2:00 PM             │
│                         │
│  ✅ Inspection Started  │
│     2:05 PM             │
│                         │
│  🔵 Service in Progress │
│     2:15 PM             │
│                         │
│  ⚪ Quality Check       │
│                         │
│  ⚪ Ready for Pickup    │
│                         │
│─────────────────────────│
│                         │
│  Technician: Mike Smith │
│  Bay #: 3               │
│                         │
│  📋 Notes:              │
│  Oil and filter changed.│
│  All systems normal.    │
│                         │
│  ┌───────────────────┐  │
│  │  💬 CHAT SUPPORT  │  │
│  └───────────────────┘  │
│                         │
│  🔔 Get notified when   │
│     ready               │
│                         │
└─────────────────────────┘
```

## 13. Notifications Screen
```
┌─────────────────────────┐
│  ← Notifications        │
│─────────────────────────│
│                         │
│  Today                  │
│                         │
│ ┌─────────────────────┐ │
│ │ 🔔 Your vehicle is  │ │
│ │    ready for pickup │ │
│ │    10 mins ago      │ │
│ └─────────────────────┘ │
│                         │
│ ┌─────────────────────┐ │
│ │ ⏰ Reminder: Oil    │ │
│ │    change tomorrow  │ │
│ │    2 hours ago      │ │
│ └─────────────────────┘ │
│                         │
│  Yesterday              │
│                         │
│ ┌─────────────────────┐ │
│ │ ✅ Appointment      │ │
│ │    confirmed for    │ │
│ │    Nov 25           │ │
│ └─────────────────────┘ │
│                         │
│ ┌─────────────────────┐ │
│ │ 🎉 Special Offer!   │ │
│ │    20% off full     │ │
│ │    service          │ │
│ └─────────────────────┘ │
│                         │
│  Nov 8                  │
│                         │
│ ┌─────────────────────┐ │
│ │ 📧 Receipt sent to  │ │
│ │    your email       │ │
│ └─────────────────────┘ │
│                         │
│  [Mark All as Read]     │
│                         │
│─────────────────────────│
│ 🏠  📅  🚗  💬  👤    │
└─────────────────────────┘
```

## 14. Profile/Settings Screen
```
┌─────────────────────────┐
│  ← Profile              │
│─────────────────────────│
│                         │
│      [Profile Pic]      │
│      John Doe           │
│   john@email.com        │
│                         │
│─────────────────────────│
│                         │
│  Account Settings       │
│  👤 Edit Profile     >  │
│  🔐 Change Password  >  │
│  🚗 My Vehicles      >  │
│  💳 Payment Methods  >  │
│                         │
│─────────────────────────│
│                         │
│  Preferences            │
│  🔔 Notifications    >  │
│  🌐 Language         >  │
│  📍 Location         >  │
│                         │
│─────────────────────────│
│                         │
│  Support                │
│  💬 Chat Support     >  │
│  📞 Call Us          >  │
│  ❓ Help & FAQ       >  │
│  📄 Terms & Privacy  >  │
│                         │
│─────────────────────────│
│                         │
│  🏆 Loyalty Points      │
│     250 Points          │
│     [View Rewards]      │
│                         │
│  App Version 1.0.0      │
│                         │
│  ┌───────────────────┐  │
│  │    LOGOUT         │  │
│  └───────────────────┘  │
│                         │
│─────────────────────────│
│ 🏠  📅  🚗  💬  👤    │
└─────────────────────────┘
```

## 15. Chat/Support Screen
```
┌─────────────────────────┐
│  ← Support Chat    ⋮    │
│─────────────────────────│
│                         │
│  ┌──────────────────┐   │
│  │ Hi! How can we   │   │
│  │ help you today?  │   │
│  └──────────────────┘   │
│       👤 Support         │
│       9:00 AM            │
│                         │
│            ┌──────────┐ │
│            │ I need to│ │
│            │ reschedule│ │
│            │ my appt  │ │
│            └──────────┘ │
│                 You     │
│                 9:05 AM │
│                         │
│  ┌──────────────────┐   │
│  │ Sure! Let me help│   │
│  │ you with that... │   │
│  └──────────────────┘   │
│       👤 Support         │
│       9:06 AM            │
│                         │
│            ┌──────────┐ │
│            │ Thank you│ │
│            └──────────┘ │
│                 You     │
│                 9:10 AM │
│                         │
│                         │
│                         │
│─────────────────────────│
│ ┌─────────────────────┐ │
│ │ Type a message... 📎││
│ └─────────────────────┘ │
└─────────────────────────┘
```

## 16. Payment Screen
```
┌─────────────────────────┐
│  ← Payment              │
│─────────────────────────│
│                         │
│  Order Summary          │
│                         │
│  Oil Change       $50   │
│  Tax (10%)        $5    │
│                         │
│  Total:          $55    │
│                         │
│─────────────────────────│
│                         │
│  Payment Method         │
│                         │
│  ⦿ Credit/Debit Card    │
│  ○ PayPal               │
│  ○ Apple Pay            │
│  ○ Google Pay           │
│  ○ Pay at Center        │
│                         │
│─────────────────────────│
│                         │
│  Card Details           │
│                         │
│  ┌───────────────────┐  │
│  │ Card Number       │  │
│  │ 1234 5678 9012 34│  │
│  └───────────────────┘  │
│                         │
│  ┌─────────┐┌────────┐  │
│  │MM/YY    ││  CVV   │  │
│  │12/25    ││  123   │  │
│  └─────────┘└────────┘  │
│                         │
│  ┌───────────────────┐  │
│  │ Cardholder Name   │  │
│  │ John Doe          │  │
│  └───────────────────┘  │
│                         │
│  ☑ Save card for future │
│                         │
│  ┌───────────────────┐  │
│  │   PAY $55         │  │
│  └───────────────────┘  │
│                         │
│  🔒 Secure Payment      │
└─────────────────────────┘
```

## 17. Saved Payment Methods
```
┌─────────────────────────┐
│  ← Payment Methods  ➕   │
│─────────────────────────│
│                         │
│ ┌─────────────────────┐ │
│ │ 💳 Visa ****1234    │ │
│ │ Expires: 12/25      │ │
│ │ [Edit]  [Remove]    │ │
│ └─────────────────────┘ │
│                         │
│ ┌─────────────────────┐ │
│ │ 💳 MasterCard ***56│ │
│ │ Expires: 08/26      │ │
│ │ [Edit]  [Remove]    │ │
│ └─────────────────────┘ │
│                         │
│ ┌─────────────────────┐ │
│ │ 💰 PayPal           │ │
│ │ john@email.com      │ │
│ │ [Edit]  [Remove]    │ │
│ └─────────────────────┘ │
│                         │
│                         │
│  ┌───────────────────┐  │
│  │ ADD NEW METHOD    │  │
│  └───────────────────┘  │
│                         │
└─────────────────────────┘
```

## 18. Loyalty/Rewards Screen
```
┌─────────────────────────┐
│  ← Rewards Program      │
│─────────────────────────│
│                         │
│       🏆                │
│   Your Points           │
│       250               │
│                         │
│  ═════════════ 25%      │
│  1000 points for Gold   │
│                         │
│─────────────────────────│
│                         │
│  Available Rewards      │
│                         │
│ ┌─────────────────────┐ │
│ │ 🎁 $10 OFF          │ │
│ │ Any service over $50│ │
│ │                     │ │
│ │ 100 points          │ │
│ │ [REDEEM]            │ │
│ └─────────────────────┘ │
│                         │
│ ┌─────────────────────┐ │
│ │ 🎁 FREE Oil Change  │ │
│ │ Next visit          │ │
│ │                     │ │
│ │ 500 points   🔒     │ │
│ │ (Need 250 more)     │ │
│ └─────────────────────┘ │
│                         │
│ ┌─────────────────────┐ │
│ │ 🎁 VIP Service      │ │
│ │ Priority booking    │ │
│ │                     │ │
│ │ 1000 points  🔒     │ │
│ │ (Need 750 more)     │ │
│ └─────────────────────┘ │
│                         │
│  Earn More Points       │
│  • Book appointment: 50 │
│  • Complete service: 100│
│  • Refer a friend: 200  │
│                         │
│─────────────────────────│
│ 🏠  📅  🚗  💬  👤    │
└─────────────────────────┘
```
