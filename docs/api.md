# 🔌 REST API Specification & Contract — Mission Gastrocare

**Institute of Gastroenterology & GI Surgery, Vadodara**  
_Document Version: 1.0.0 | Base Path: `/api/v1`_

---

## 1. Global Standards & Envelope Formats

### 1.1 Base URL

- **Local**: `http://localhost:5000/api/v1`
- **Production**: `https://gastrocare-api.onrender.com/api/v1`

### 1.2 Standard Success Response Envelope

```json
{
  "success": true,
  "data": {},
  "message": "Operation completed successfully",
  "timestamp": "2026-11-10T08:30:00.000Z"
}
```

### 1.3 Standard Error Response Envelope

```json
{
  "success": false,
  "error": {
    "code": "SLOT_ALREADY_BOOKED",
    "message": "The selected time slot (15:00) is no longer available. Please select another slot.",
    "details": []
  },
  "timestamp": "2026-11-10T08:30:00.000Z"
}
```

- **Standard Error Codes**: `VALIDATION_ERROR`, `INVALID_JSON`, `UNAUTHORIZED`, `FORBIDDEN`, `NOT_FOUND`, `SLOT_ALREADY_BOOKED`, `CONFLICT`, `PAYLOAD_TOO_LARGE`, `UNSUPPORTED_CHARSET`, `UNSUPPORTED_MEDIA_TYPE`, `INTERNAL_SERVER_ERROR`.
- **Rate Limits**: `generalLimiter` (100/15m), `authLimiter` (10/15m on `/auth/login`), `bookingLimiter` (10/1h on `/appointments/book`), `triageLimiter` (5/10m on `/ai/triage`), `reviewLimiter` (5/1h on `POST /reviews`).

---

## 2. API Endpoint Catalog

### 2.0 System Health & Public Doctor Directory

#### `GET /api/v1/health`

- **Description**: Liveness and database connectivity check (`{ "status": "ok", "database": "connected" }`).

#### `GET /api/v1/doctors`

- **Description**: Lists active doctors with `id`, `name`, `title`, `qualification`, `opdFee`, `availableSlots` (canonical 24h strings e.g. `"10:00"`, `"15:00"`), `clinicalPortal`, and `roomNumber`.

### 2.1 Authentication Endpoints

#### `POST /api/v1/auth/login`

- **Description**: Doctor / Admin Portal login.
- **Rate Limit**: Max 10 requests per 15 minutes per IP (`authLimiter`).
- **Request Body**:
  ```json
  {
    "email": "dr.mistry@missiongastrocare.com",
    "password": "SecurePassword123!"
  }
  ```
- **Response**: Sets `HttpOnly` secure cookie `mgc_jwt` and returns user profile.

#### `POST /api/v1/auth/logout`

- **Description**: Clears session cookie and invalidates token.

#### `GET /api/v1/auth/me`

- **Description**: Checks current logged-in doctor session.

---

### 2.2 OPD Appointment Endpoints

#### `POST /api/v1/appointments/book`

- **Description**: Creates a new patient OPD appointment slot.
- **Rate Limit**: Max 10 submissions per hour per IP.
- **Request Body**:
  ```json
  {
    "patientName": "Ramesh Patel",
    "phone": "+91 98250 12345",
    "email": "ramesh.patel@example.com",
    "doctorId": "doc-uuid-dr-mistry",
    "opdDate": "2026-11-15",
    "slotTime": "15:00",
    "consultType": "IN_PERSON",
    "paymentMode": "PAY_AT_CLINIC",
    "age": 48,
    "gender": "Male",
    "symptoms": "Acid reflux, upper abdominal burning for 2 weeks",
    "honeypot": ""
  }
  ```
- **Slot Format**: Canonical 24h strings (`"10:00"`, `"15:00"`) for `IN_PERSON`, or `"ONLINE_TBD"` for `ONLINE` teleconsultations. `paymentMode` accepts `"COUNTER"`, `"UPI"`, or `"CARD"`, and optional `source` accepts `"WEBSITE"` (default), `"WHATSAPP"`, `"WALK_IN"`, or `"PHONE"`.
- **Security Check**: If `honeypot` is filled, the request is silently dropped as bot spam.
- **Response**:
  ```json
  {
    "success": true,
    "data": {
      "bookingRef": "MGC-849201",
      "doctorName": "Dr. Jitendra Mistry",
      "opdDate": "2026-11-15",
      "slotTime": "10:00 AM",
      "status": "CONFIRMED",
      "consultationFee": "₹800.00"
    }
  }
  ```

#### `GET /api/v1/appointments/available-slots`

- **Description**: Returns open time slots for a doctor on a specific date.
- **Query Params**: `?doctorId=...&date=2026-11-15`
- **Response**:
  ```json
  {
    "success": true,
    "data": {
      "date": "2026-11-15",
      "availableSlots": ["11:30", "13:00", "15:00", "17:30"],
      "bookedSlots": ["10:00"]
    }
  }
  ```

#### `GET /api/v1/admin/appointments` (Auth Required)

- **Description**: Fetches queue of appointments for Doctor Admin Portal.
- **Allowed Roles**: `SUPER_ADMIN`, `DOCTOR`, `RECEPTIONIST`.
- **Authorization Scope**:
  - `SUPER_ADMIN` and `RECEPTIONIST`: Returns appointments across all doctors.
  - `DOCTOR`: Scoped strictly to `where: { doctorId: req.user.doctorId }` to prevent cross-doctor patient data disclosure.
- **Query Params**: `?status=PENDING&date=2026-11-15`

#### `PATCH /api/v1/admin/appointments/:id/status` (Auth Required)

- **Description**: Updates an appointment status (`PENDING`, `CONFIRMED`, `COMPLETED`, `CANCELLED`) with audit log tracking (`DOCTOR` scoped to own appointments).

#### `GET / POST / DELETE /api/v1/admin/leaves` (Auth Required)

- **Description**: Manages doctor leave date ranges (`DELETE /api/v1/admin/leaves/:id`) that block public OPD slot availability.

#### `GET / POST / PATCH / DELETE /api/v1/admin/doctors` (Auth Required)

- **Description**: `SUPER_ADMIN` management of doctor profiles, OPD fees, room numbers, and canonical slot arrays (`PATCH/DELETE /api/v1/admin/doctors/:id`).

#### `GET / POST / PATCH / DELETE /api/v1/admin/users` (Auth Required)

- **Description**: `SUPER_ADMIN` RBAC staff account management, activation toggling, and administrative password resets (`PATCH/DELETE /api/v1/admin/users/:id`).

---

### 2.3 AI Clinical Triage Endpoints

#### `POST /api/v1/ai/triage` `[PLANNED]`

- **Description**: Clinical symptom urgency classification via Gemini 1.5 Flash.
- **Rate Limit**: Max 5 requests per 10 minutes per IP.
- **Request Body**:
  ```json
  {
    "symptoms": "Severe pain in right upper abdomen after fatty meal, mild nausea",
    "duration": "2 days"
  }
  ```
- **Response**:
  ```json
  {
    "success": true,
    "data": {
      "urgencyLevel": "URGENT_OPD",
      "urgencyBadgeColor": "#D97706",
      "recommendedSpecialist": "Dr. Saurabh Dey (Consultant GI & HPB Surgeon)",
      "department": "Gallbladder & Hepato-Pancreato-Biliary",
      "triageSummary": "Symptoms suggest possible acute cholecystitis or biliary colic.",
      "firstAidGuidelines": [
        "Avoid heavy, fatty, or fried food immediately.",
        "Maintain plain water hydration.",
        "Proceed immediately to 24x7 ER if fever or yellowing of eyes (jaundice) develops."
      ],
      "disclaimer": "This is an automated preliminary guidance tool, not a definitive clinical diagnosis. Please consult a qualified gastroenterologist."
    }
  }
  ```

---

### 2.4 Health Advisories & Blog Endpoints

#### `GET /api/v1/articles`

- **Description**: Retrieves published articles with category filter and search.
- **Query Params**: `?category=Gastroenterology&search=gerd`

#### `POST /api/v1/admin/articles` (Auth Required) `[PLANNED]`

- **Description**: Creates and publishes a new health advisory or press release.
- **Request Body**:
  ```json
  {
    "title": "Monsoon Acid Reflux & Hydration Guide",
    "summary": "Doctor's preventive tips on avoiding GERD during rainy season.",
    "content": "Full markdown content...",
    "category": "Gastroenterology",
    "readTime": "4 min read"
  }
  ```

---

### 2.5 Campus & Surgical Gallery Endpoints

#### `GET /api/v1/gallery` `[PLANNED]`

- **Description**: Fetches gallery images with category filter and live keyword search.
- **Query Params**: `?category=Surgery&search=enteroscopy`
- **Response**: Array of images with `isSensitive` flags for the Medical Discretion Blur Shield.

---

### 2.6 Patient Reviews & Verified Testimonials

#### `GET /api/v1/reviews`

- **Description**: Fetches clinic-verified (`isVerified: true`) patient testimonials with optional treatment filter.
- **Query Params**: `?specialty=ERCP`

#### `POST /api/v1/reviews`

- **Description**: Submits a new patient review (defaults to `isVerified: false` pending clinic moderation).
- **Rate Limit**: Max 5 submissions per hour per IP.
- **Request Body**: `{ "patientName": "...", "rating": 5, "specialty": "...", "comment": "..." }`

---

### 2.7 Careers & Dynamic Job Openings


#### `GET /api/v1/careers/openings`

- **Description**: Retrieves active hospital job openings dynamically for `/careers`.
- **Response**: Array of active vacancies (title, department, experience, jobType, description).

#### `GET /api/v1/admin/careers/openings` (Auth Required)

- **Description**: Lists all active and inactive job openings for the Admin Portal HR tab.

#### `POST /api/v1/admin/careers/openings` (Auth Required)

- **Description**: Hospital admin/HR creates and publishes a new job vacancy without developer involvement.

#### `PATCH /api/v1/admin/careers/openings/:id` (Auth Required)

- **Description**: Closes or modifies an existing vacancy (`isActive: false`).

#### `DELETE /api/v1/admin/careers/openings/:id` (Auth Required)

- **Description**: Permanently removes a job opening record.

#### `POST /api/v1/careers/apply` `[PLANNED]`

- **Description**: Accepts job applications with resume attachment upload (multipart/form-data, max 5MB).

---

### 2.8 Payments & Accounting Audit Endpoints

#### `POST /api/v1/payments/create-order` `[PLANNED]`

- **Description**: Creates a Razorpay payment order for OPD booking. **Server-Side Pricing Enforcement**: The server looks up `doctor.opdFee` directly from Supabase PostgreSQL using `bookingRef` / `doctorId` and never trusts a client-submitted `amount`.
- **Request Body**: `{ "bookingRef": "MGC-849201" }`
- **Response**: `{ "orderId": "order_EKf38dm9...", "amount": 80000, "currency": "INR", "keyId": "rzp_live_..." }`

#### `POST /api/v1/payments/verify` `[PLANNED]`

- **Description**: Cryptographically verifies payment signature (HMAC SHA-256) and generates `PaymentTransaction` with `transactionId`.
- **Response**: Returns confirmation ticket and PDF link.

#### `GET /api/v1/admin/accounting/export` (Auth Required) `[PLANNED]`

- **Description**: Streams a comprehensive CSV export of all transactions (Patient Name, Doctor, Date, Amount, Transaction ID, Invoice Number) for hospital CA tax audits and GST filing.

---

### 2.9 Inbound Lead & Website Traffic Analytics Endpoints

#### `POST /api/v1/analytics/lead-click` `[PLANNED]`

- **Description**: Lightweight tracking ping when user clicks WhatsApp booking or emergency telephone links.
- **Request Body**: `{ "channel": "WHATSAPP_BOOKING", "buttonLocation": "FLOATING_FAB", "pagePath": "/doctors" }`

#### `GET /api/v1/admin/analytics/overview` (Auth Required) `[PLANNED]`

- **Description**: Supplies executive dashboard metrics (Today's Visitors, WhatsApp clicks, Emergency Calls, Top Treatments) directly to the Admin Portal UI.
