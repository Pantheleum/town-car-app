# Screen Documentation

## Customer App Screens

### Authentication Flow

#### 1. Splash Screen (`splash_screen.dart`)
- **Purpose**: Initial loading screen, checks authentication status
- **Features**:
  - App logo and branding
  - Loading indicator
  - Auto-navigation to Login or Home based on auth status
- **Navigation**:
  - → Login (if not authenticated)
  - → Main Screen (if authenticated)

#### 2. Login Screen (`login_screen.dart`)
- **Purpose**: User authentication
- **Features**:
  - Email input field
  - Password input field (with visibility toggle)
  - "Forgot Password" link
  - "Sign Up" link
  - Form validation
  - Loading state during login
  - Error message display
- **Navigation**:
  - → Main Screen (on successful login)
  - → Register Screen
  - → Forgot Password Screen
- **BLoC**: AuthBloc
- **Events**: LoginRequested
- **States**: AuthLoading, Authenticated, AuthError

#### 3. Register Screen (`register_screen.dart`)
- **Purpose**: New user registration
- **Features**:
  - First name, last name fields
  - Email field
  - Phone number (optional)
  - Password field with strength indicator
  - Confirm password field
  - Form validation
  - Terms acceptance checkbox
- **Navigation**:
  - → Main Screen (on successful registration)
  - ← Login Screen
- **BLoC**: AuthBloc
- **Events**: RegisterRequested

#### 4. Forgot Password Screen (`forgot_password_screen.dart`)
- **Purpose**: Password reset
- **Features**:
  - Email input
  - Send reset link button
  - Success message display
- **Navigation**: ← Login Screen
- **BLoC**: AuthBloc
- **Events**: ForgotPasswordRequested

### Main Navigation

#### 5. Main Screen (`main_screen.dart`)
- **Purpose**: Bottom navigation container
- **Features**:
  - Bottom navigation bar with 4 tabs
  - Tab: Home, Appointments, Vehicles, Profile
  - Maintains state across tabs
- **Child Screens**: HomeScreen, AppointmentsScreen, VehiclesScreen, ProfileScreen

### Home Module

#### 6. Home Screen (`home_screen.dart`)
- **Purpose**: Dashboard and quick actions
- **Features**:
  - Welcome message
  - Vehicle selector card
  - Quick action grid:
    - Book Service
    - My Appointments
    - Service History
    - Support
  - Notifications icon
- **Navigation**:
  - → Services List
  - → Appointments
  - → Vehicles
  - → Support

### Booking Module

#### 7. Services List Screen (`services_list_screen.dart`)
- **Purpose**: Browse available services
- **Features**:
  - Service categories filter
  - Service cards with:
    - Service name
    - Description
    - Price
    - Duration
    - Image
  - Search functionality
  - Sort by price/duration
- **Navigation**: → Service Details
- **API**: GET /services

#### 8. Service Details Screen (`service_details_screen.dart`)
- **Purpose**: Detailed service information
- **Features**:
  - Service image gallery
  - Full description
  - Price breakdown
  - Estimated duration
  - Features list
  - Customer reviews
  - "Book Now" button
- **Navigation**: → Booking Screen
- **API**: GET /services/:id

#### 9. Booking Screen (`booking_screen.dart`)
- **Purpose**: Create service booking
- **Features**:
  - Vehicle selection
  - Date picker (calendar view)
  - Time slot selection
  - Add notes/special requests
  - Price summary
  - "Confirm Booking" button
- **Navigation**: → Booking Confirmation
- **API**: POST /bookings
- **Required Data**:
  - Service ID
  - Vehicle ID
  - Scheduled date/time
  - Notes (optional)

#### 10. Booking Confirmation Screen (`booking_confirmation_screen.dart`)
- **Purpose**: Booking success confirmation
- **Features**:
  - Success icon/animation
  - Booking details summary
  - Booking ID
  - Scheduled date/time
  - Service name
  - Actions:
    - View Appointment
    - Back to Home
- **Navigation**:
  - → Appointment Details
  - → Home Screen

### Vehicles Module

#### 11. Vehicles Screen (`vehicles_screen.dart`)
- **Purpose**: Manage user vehicles
- **Features**:
  - List of user vehicles
  - Vehicle cards showing:
    - Make, model, year
    - License plate
    - Color
  - Add vehicle button (FAB)
  - Edit/Delete options
  - Empty state for no vehicles
- **Navigation**: → Add Vehicle Screen
- **API**: GET /vehicles

#### 12. Add Vehicle Screen (`add_vehicle_screen.dart`)
- **Purpose**: Add new vehicle
- **Features**:
  - Form fields:
    - Make (dropdown)
    - Model
    - Year (picker)
    - Color
    - License Plate
    - VIN
    - Mileage
    - Notes
  - Form validation
  - "Save Vehicle" button
- **Navigation**: ← Vehicles Screen
- **API**: POST /vehicles

### Appointments Module

#### 13. Appointments Screen (`appointments_screen.dart`)
- **Purpose**: View all appointments
- **Features**:
  - Tab view:
    - Upcoming
    - Past
    - Cancelled
  - Appointment cards showing:
    - Service name
    - Date/time
    - Vehicle
    - Status badge
  - Filter and search
  - Calendar view toggle
- **Navigation**: → Appointment Details
- **API**: GET /appointments

#### 14. Appointment Details Screen (`appointment_details_screen.dart`)
- **Purpose**: Detailed appointment view
- **Features**:
  - Service information
  - Vehicle details
  - Scheduled date/time
  - Status timeline
  - Assigned technician
  - Price breakdown
  - Actions based on status:
    - Cancel (if pending)
    - Reschedule (if pending/confirmed)
    - Make Payment (if completed)
    - Leave Review (if completed)
- **Navigation**:
  - → Payment Screen
  - ← Appointments Screen
- **API**: GET /appointments/:id

### Payments Module

#### 15. Payment Screen (`payment_screen.dart`)
- **Purpose**: Process payment
- **Features**:
  - Payment amount
  - Service details
  - Payment method selection:
    - Credit/Debit Card
    - Apple Pay
    - Google Pay
  - Card input form
  - "Pay Now" button
  - Payment processing indicator
- **Navigation**: → Payment Success / Appointments
- **Integration**: Stripe

#### 16. Payment Methods Screen (`payment_methods_screen.dart`)
- **Purpose**: Manage saved payment methods
- **Features**:
  - List of saved cards
  - Card details (masked)
  - Set default card
  - Add new card
  - Delete card
- **API**: GET /payment-methods

### Profile Module

#### 17. Profile Screen (`profile_screen.dart`)
- **Purpose**: User profile and app settings
- **Features**:
  - Profile picture
  - User name and email
  - Menu items:
    - Edit Profile
    - Settings
    - Payment Methods
    - Help & Support
    - About
    - Logout
- **Navigation**:
  - → Edit Profile
  - → Settings
  - → Payment Methods
  - → Login (on logout)

#### 18. Edit Profile Screen (`edit_profile_screen.dart`)
- **Purpose**: Update user information
- **Features**:
  - Profile picture upload
  - Edit fields:
    - First name
    - Last name
    - Phone number
    - Address
    - City, State, Zip
  - "Save Changes" button
- **API**: PUT /profile

#### 19. Settings Screen (`settings_screen.dart`)
- **Purpose**: App preferences
- **Features**:
  - Dark mode toggle
  - Push notifications toggle
  - Language selection
  - Links:
    - Privacy Policy
    - Terms of Service
  - App version display
- **Storage**: SharedPreferences

## Screen State Management

### Loading States
All screens with async operations show:
- Loading indicator (spinner)
- Disabled buttons during loading
- Optional loading message

### Error States
- Error icon
- Error message
- "Try Again" button
- Option to go back

### Empty States
- Relevant icon
- "No items" message
- Call-to-action button

## Common UI Patterns

### App Bar
- Title
- Back button (automatic)
- Action buttons (context-specific)

### Bottom Navigation
- Icons with labels
- Active state indicator
- Badge for notifications

### Forms
- Label above field
- Validation on blur
- Error message below field
- Submit button at bottom

### Cards
- Elevation: 2
- Border radius: 12
- Padding: 16
- Shadow for depth

### Buttons
- Primary: Filled with primary color
- Secondary: Outlined
- Text: No background
- Disabled: Grayed out

## Responsive Design

All screens adapt to:
- Different screen sizes
- Tablet layouts (where applicable)
- Landscape orientation
- System font size settings

## Accessibility

- Semantic labels for screen readers
- Sufficient color contrast
- Touch target size ≥ 44×44
- Keyboard navigation support
