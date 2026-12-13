# 🗄️ Database Architecture & Schema Specification — Mission Gastrocare

**Super-Specialty Institute of Gastroenterology, GI & HPB Surgery, Vadodara**  
*Document Version: 2.0.0 | Single Source of Truth for Database Architecture*

---

## 1. Database Overview & Technology Stack

- **Database Engine**: PostgreSQL (v15+)
- **Cloud Hosting**: **Supabase** (Managed PostgreSQL + Built-in S3-compatible Resume Storage) / Render PostgreSQL
- **ORM & Data Layer**: Prisma ORM (`@prisma/client`) with strict TypeScript type generation
- **Connection Mode**: TLS 1.3 SSL Enforced (`sslmode=require`)
- **Connection Pooling**: Supported via Supabase PgBouncer on port `6543` (`?pgbouncer=true`)
- **File Storage**: Supabase Storage private bucket (`resumes/`) for candidate PDF uploads

---

## 2. Visual Entity-Relationship Diagram (ERD)

```mermaid
erDiagram
    users ||--o| doctors : "has clinical profile"
    users ||--o{ articles : "authors"
    users ||--o{ audit_logs : "triggers"
    doctors ||--o{ appointments : "conducts"
    doctors ||--o{ doctor_leaves : "has scheduled leaves"
    appointments ||--o| payment_transactions : "generates invoice"
    job_openings ||--o{ job_applications : "receives"

    users {
        uuid id PK
        string email UK
        string passwordHash
        string name
        enum role
        boolean isActive
        datetime createdAt
    }

    doctors {
        uuid id PK
        uuid userId FK
        string title
        string qualification
        decimal opdFee
        jsonb availableSlots
        string clinicalPortal
        string roomNumber
    }

    doctor_leaves {
        uuid id PK
        uuid doctorId FK
        date startDate
        date endDate
        string reason
    }

    appointments {
        uuid id PK
        string bookingRef UK
        string patientName
        string phone
        string email
        uuid doctorId FK
        date opdDate
        string slotTime
        enum consultType
        enum status
        decimal feePaid
        string source
    }

    payment_transactions {
        uuid id PK
        string transactionId UK
        uuid appointmentId FK
        decimal amount
        string gateway
        string paymentMethod
        string status
        string invoiceNumber UK
    }

    job_openings {
        uuid id PK
        string title
        string department
        string experience
        string jobType
        boolean isActive
    }

    job_applications {
        uuid id PK
        uuid jobOpeningId FK
        string fullName
        string phone
        string email
        string position
        string experience
        string resumeUrl
        string status
    }

    patient_reviews {
        uuid id PK
        string patientName
        int rating
        string specialty
        string comment
        boolean isVerified
    }

    articles {
        uuid id PK
        string slug UK
        string title
        string category
        uuid authorId FK
        boolean publishedToFB
        int views
        boolean isPublished
    }

    gallery_images {
        uuid id PK
        string title
        enum category
        string imageUrl
        string[] tags
        boolean isSensitive
    }

    inbound_lead_events {
        uuid id PK
        string channel
        string buttonLocation
        string pagePath
        string ipHash
        datetime createdAt
    }

    audit_logs {
        uuid id PK
        uuid userId FK
        string action
        string entity
        string entityId
        jsonb metadata
        datetime createdAt
    }
```

---

## 3. Complete Prisma Schema Definition (`prisma/schema.prisma`)

```prisma
datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL")
  directUrl = env("DIRECT_URL")
}

generator client {
  provider = "prisma-client-js"
}

enum Role {
  SUPER_ADMIN
  DOCTOR
  RECEPTIONIST
}

enum AppointmentStatus {
  PENDING
  CONFIRMED
  COMPLETED
  CANCELLED
}

enum ConsultType {
  IN_PERSON
  ONLINE
}

enum PaymentMode {
  PAY_AT_CLINIC
  ONLINE_UPI_RAZORPAY
}

enum GalleryCategory {
  Infrastructure
  Surgery
  Academic
  News
}

// ==========================================
// 1. Staff & Doctor Administrative Accounts
// ==========================================
model User {
  id           String    @id @default(uuid())
  email        String    @unique
  passwordHash String
  name         String
  role         Role      @default(DOCTOR)
  isActive     Boolean   @default(true)
  createdAt    DateTime  @default(now())
  updatedAt    DateTime  @updatedAt

  doctorProfile Doctor?
  articles      Article[]
  auditLogs     AuditLog[]

  @@map("users")
}

// ==========================================
// 2. Doctor Profiles & Clinical Schedules
// ==========================================
model Doctor {
  id             String    @id @default(uuid())
  userId         String    @unique
  user           User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  name           String?   // Display name override if different from user.name
  title          String    // e.g. "Senior Consultant GI Surgeon"
  qualification  String    // e.g. "MBBS, MS, DNB, FAIS"
  opdFee         Decimal   @db.Decimal(10, 2) @default(800.00)
  availableSlots Json      // Array of canonical 24h slots e.g. ["10:00", "11:30", "16:00"]
  clinicalPortal String?   // https://drjitendramistry.com/
  roomNumber     String    @default("OPD-1")
  createdAt      DateTime  @default(now())
  updatedAt      DateTime  @updatedAt

  appointments   Appointment[]
  leaves         DoctorLeave[]

  @@map("doctors")
}

// ==========================================
// 3. Doctor Roster & Leave Overrides
// ==========================================
model DoctorLeave {
  id        String   @id @default(uuid())
  doctorId  String
  doctor    Doctor   @relation(fields: [doctorId], references: [id], onDelete: Cascade)
  startDate DateTime @db.Date
  endDate   DateTime @db.Date
  reason    String?
  createdAt DateTime @default(now())

  @@index([doctorId, startDate, endDate])
  @@map("doctor_leaves")
}

// ==========================================
// 4. Patient OPD Appointments & Booking Queue
// ==========================================
model Appointment {
  id           String            @id @default(uuid())
  bookingRef   String            @unique // e.g. "MGC-849201"
  patientName  String
  phone        String
  email        String?
  age          Int?
  gender       String?           // "Male" | "Female" | "Other"
  doctorId     String
  doctor       Doctor            @relation(fields: [doctorId], references: [id])
  doctorName   String?           // Snapshot of doctor display name at booking time
  opdDate      DateTime          @db.Date
  slotTime     String            // Canonical 24h format e.g. "10:00", "11:30", "16:00", or "ONLINE_TBD"
  consultType  ConsultType       @default(IN_PERSON)
  paymentMode  PaymentMode       @default(PAY_AT_CLINIC)
  status       AppointmentStatus @default(PENDING)
  symptoms     String?           @db.Text
  feePaid      Decimal           @db.Decimal(10, 2) @default(0.00)
  source       String            @default("WEBSITE") // "WEBSITE", "WALK_IN", "PHONE", "WHATSAPP"
  createdAt    DateTime          @default(dbgenerated("(now() AT TIME ZONE 'UTC')"))
  createdAtIst String?           // Human-readable IST timestamp e.g. "2026-12-07 14:30:00 IST"
  updatedAt    DateTime          @updatedAt

  paymentTransactions PaymentTransaction[]

  // Partial unique index added in SQL migration so cancelled slots reopen and ONLINE_TBD allows concurrent teleconsultations:
  // CREATE UNIQUE INDEX "unique_active_slot_booking" ON "appointments" ("doctorId", "opdDate", "slotTime") WHERE "status" != 'CANCELLED' AND "consultType" = 'IN_PERSON';
  @@index([doctorId, opdDate, slotTime])
  @@index([opdDate, status])
  @@index([phone])
  @@map("appointments")
}

// ==========================================
// 5. Payment Transactions & Accounting Ledger
// ==========================================
model PaymentTransaction {
  id            String      @id @default(uuid())
  transactionId String      @unique // Gateway Transaction ID / UTR / Razorpay ID (e.g. "pay_29Xdh82kd")
  appointmentId String
  appointment   Appointment @relation(fields: [appointmentId], references: [id], onDelete: Restrict)
  amount        Decimal     @db.Decimal(10, 2)
  currency      String      @default("INR")
  gateway       String      @default("RAZORPAY") // "RAZORPAY", "OFFLINE_CASH", "UPI_COUNTER"
  orderId       String?
  paymentMethod String      // "UPI", "CREDIT_CARD", "DEBIT_CARD", "NET_BANKING", "HOSPITAL_COUNTER"
  status        String      @default("SUCCESS") // "SUCCESS", "FAILED", "REFUNDED"
  invoiceNumber String      @unique // e.g. "INV-MGC-2026-0048"
  createdAt     DateTime    @default(now())
  updatedAt     DateTime    @updatedAt

  // Partial unique index added in SQL migration allowing retries after FAILED attempts while preventing double SUCCESS:
  // CREATE UNIQUE INDEX "unique_successful_payment_per_appointment" ON "payment_transactions" ("appointmentId") WHERE "status" = 'SUCCESS';
  @@index([appointmentId])
  @@index([createdAt])
  @@map("payment_transactions")
}

// ==========================================
// 6. Dynamic Hospital Job Openings
// ==========================================
model JobOpening {
  id          String           @id @default(uuid())
  title       String           // e.g. "Staff Nurse - ICU", "Endoscopy Technician"
  department  String           // e.g. "Nursing", "Surgery", "Diagnostics", "Administration"
  experience  String           // e.g. "2-4 Years"
  jobType     String           @default("Full Time") // "Full Time", "Part Time", "Rotational Shift"
  description String           @db.Text
  isActive    Boolean          @default(true) // Toggle to show/hide on public /careers page
  createdAt   DateTime         @default(now())
  updatedAt   DateTime         @updatedAt

  applications JobApplication[]

  @@map("job_openings")
}

// ==========================================
// 7. Careers & Job Applications
// ==========================================
model JobApplication {
  id           String      @id @default(uuid())
  jobOpeningId String?
  jobOpening   JobOpening? @relation(fields: [jobOpeningId], references: [id])
  fullName     String
  email        String
  phone        String
  position     String      // e.g. "Staff Nurse - ICU"
  experience   String      // e.g. "3+ Years"
  resumeUrl    String?     // Secure Supabase Storage private bucket path
  status       String      @default("NEW") // "NEW", "SHORTLISTED", "INTERVIEWED", "REJECTED"
  hrNotes      String?     @db.Text
  createdAt    DateTime    @default(now())

  @@index([position, status])
  @@map("job_applications")
}

// ==========================================
// 8. Patient Feedback & Verified Testimonials
// ==========================================
model PatientReview {
  id          String    @id @default(uuid())
  patientName String
  rating      Int       @default(5) // 1 to 5
  specialty   String    // e.g. "ERCP Gallbladder Surgery"
  comment     String    @db.Text
  isVerified  Boolean   @default(false) // Requires clinic verification before display
  createdAt   DateTime  @default(now())

  @@map("patient_reviews")
}

// ==========================================
// 9. Clinical Health Advisories & Blog Posts
// ==========================================
model Article {
  id            String    @id @default(uuid())
  slug          String    @unique
  title         String
  summary       String    @db.Text
  content       String    @db.Text // Markdown formatting
  category      String    // e.g. "Gastroenterology", "Surgical Innovation", "Hepatology"
  readTime      String    @default("4 min read")
  authorId      String
  author        User      @relation(fields: [authorId], references: [id])
  publishedToFB Boolean   @default(false)
  views         Int       @default(0)
  isPublished   Boolean   @default(true)
  publishedAt   DateTime  @default(now())
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt

  @@index([category, isPublished])
  @@map("articles")
}

// ==========================================
// 10. Hospital Photo Gallery & Blur Shield
// ==========================================
model GalleryImage {
  id          String          @id @default(uuid())
  title       String
  category    GalleryCategory @default(Infrastructure)
  description String          @db.Text
  imageUrl    String
  tags        String[]        // ["enteroscopy", "surgery", "ot", "icu"]
  isSensitive Boolean         @default(false) // Triggers Medical Discretion Blur Shield
  sortOrder   Int             @default(0)
  createdAt   DateTime        @default(now())
  updatedAt   DateTime        @updatedAt

  @@index([category, isSensitive])
  @@map("gallery_images")
}

// ==========================================
// 11. Website Inbound Lead & Click Tracking
// ==========================================
model InboundLeadEvent {
  id             String   @id @default(uuid())
  channel        String   // "WHATSAPP_BOOKING", "EMERGENCY_CALL", "CLINICAL_PORTAL"
  buttonLocation String   // "FLOATING_FAB", "NAVBAR", "DOCTOR_CARD", "CONTACT_PAGE"
  pagePath       String   // e.g. "/doctors", "/media"
  ipHash         String?  // Pseudonymized HMAC-SHA256 digest (keyed with server secret) for DPDP compliance
  createdAt      DateTime @default(now())

  @@index([channel, createdAt])
  @@map("inbound_lead_events")
}

// ==========================================
// 12. Clinical Security Audit Log (NABH Trail)
// ==========================================
model AuditLog {
  id        String   @id @default(uuid())
  userId    String
  user      User     @relation(fields: [userId], references: [id])
  action    String   // e.g. "APPOINTMENT_CANCELLED", "PASSWORD_RESET", "REVIEW_VERIFIED"
  entity    String   // e.g. "APPOINTMENT", "USER", "PAYMENT"
  entityId  String
  metadata     Json?    // Snapshot of previous vs new state
  createdAt    DateTime @default(dbgenerated("(now() AT TIME ZONE 'UTC')"))
  createdAtIst String?  // Human-readable IST timestamp

  @@index([entity, entityId])
  @@index([userId, createdAt])
  @@map("audit_logs")
}
```

---

## 4. Comprehensive Table-by-Table Reference Guide

### Table 1: `users`
- **Purpose**: Controls access to the Executive Doctor Admin Portal (`/admin`).
- **Real-World Clinic Use**: Dr. Mistry and reception staff log in with role-based privileges (`SUPER_ADMIN` vs `RECEPTIONIST`).
- **Security Rule**: Passwords must be hashed with Argon2id or Bcrypt (max 72 characters). Never stored in plaintext.

### Table 2: `doctors`
- **Purpose**: Clinical practice information, consultation fees, and recurring daily OPD slot schedules.
- **Real-World Clinic Use**: Powers the doctor cards on `/doctors` and appointment booking dropdowns. If OPD consultation fee increases from ₹800 to ₹1000, updating this row updates the entire platform in real time.

### Table 3: `doctor_leaves`
- **Purpose**: Blocks appointment slots on dates when a specialist is unavailable.
- **Real-World Clinic Use**: If Dr. Mistry is attending a surgical conference in Mumbai for 3 days or performs a long emergency Whipple surgery, an entry here blocks those dates from the patient scheduling calendar.

### Table 4: `appointments`
- **Purpose**: Central patient OPD booking queue.
- **Real-World Clinic Use**: When a patient books online or arrives as a walk-in, their appointment is recorded with an assigned `bookingRef` (e.g. `MGC-849201`) and normalized canonical 24-hour `slotTime` (`"15:00"` — any `"03:00 PM"` UI value MUST be normalized server-side before persistence).
- **Concurrency Protection**: Enforced by a PostgreSQL Partial Unique Index inside tracked Prisma SQL migrations:
  ```sql
  CREATE UNIQUE INDEX "unique_active_slot_booking" 
  ON "appointments" ("doctorId", "opdDate", "slotTime") 
  WHERE "status" != 'CANCELLED' AND "consultType" = 'IN_PERSON';
  ```
  This guarantees that active in-person slots cannot be double-booked, while cancelled appointments reopen for rebooking and `ONLINE` teleconsultations (`ONLINE_TBD`) can be submitted concurrently.

### Table 5: `payment_transactions`
- **Purpose**: Financial ledger and transaction accounting records.
- **Real-World Clinic Use**: Captures every rupee collected via Razorpay (UPI, GPay, Card) or cash at the clinic counter. Holds the unique gateway `transactionId` and sequential `invoiceNumber`.
- **Accounting & CA Integration**: Directly powers the **"Export Monthly Revenue CSV"** button in the Admin Portal for hospital tax audits and GST returns.

### Table 6: `job_openings`
- **Purpose**: Hospital job vacancies displayed on `/careers`.
- **Real-World Clinic Use**: **Zero developer dependency!** Hospital HR logs into `/admin`, posts a new vacancy (*"Staff Nurse - ICU"* or *"Endoscopy Tech"*), and publishes it to the website with one click.

### Table 7: `job_applications`
- **Purpose**: Candidate applications and uploaded resume files (Phase 4 Supabase Storage integration; currently `Careers.tsx` generates a structured `mailto:` email draft and copyable summary).
- **Real-World Clinic Use**: When an applicant submits their resume on `/careers`, the PDF is securely saved in a private Supabase Storage bucket, and HR views/downloads candidates directly in `/admin`.

### Table 8: `patient_reviews`
- **Purpose**: Patient feedback and Google rating testimonials on `/` and `/reviews`.
- **Real-World Clinic Use**: **Anti-spam pre-moderation!** Reviews default to `isVerified: false`. Only verified clinic visits approved by the receptionist appear on the public website.

### Table 9: `articles`
- **Purpose**: Health awareness blogs, patient tips, and Facebook broadcast tracking.
- **Real-World Clinic Use**: Dr. Mistry publishes advisories (*"Monsoon Acid Reflux Prevention"*) which automatically broadcast to the official hospital Facebook page.

### Table 10: `gallery_images`
- **Purpose**: Hospital campus and intraoperative surgical photo gallery (`/media`).
- **Real-World Clinic Use**: Controls the **Medical Discretion Blur Shield**. Photos marked `isSensitive: true` are blurred with a warning shield until explicitly clicked by the patient.

### Table 11: `inbound_lead_events`
- **Purpose**: First-party marketing and lead conversion tracking.
- **Real-World Clinic Use**: Logs clicks on WhatsApp Booking, dials to the 24x7 ER Hotline (`+91 99253 29142`), and clicks to Dr. Mistry’s external clinical portal. Powers the executive analytics dashboard in `/admin`.

### Table 12: `audit_logs`
- **Purpose**: Immutable activity logging for NABH clinical governance and legal compliance.
- **Real-World Clinic Use**: Logs who cancelled an appointment, issued a refund, or reset staff passwords with exact before/after metadata snapshots.

---

## 5. Database Transactions & Atomic Workflows

### Patient Booking + Payment Execution (`$transaction` & Gateway Recovery)
```typescript
// Atomically confirms appointment and creates ledger record using verified gateway values
const [updatedAppointment, transactionRecord] = await prisma.$transaction([
  prisma.appointment.update({
    where: { id: appointmentId },
    data: {
      status: 'CONFIRMED',
      feePaid: verifiedGatewayAmount // e.g. fetched from Razorpay order/payment response
    }
  }),
  prisma.paymentTransaction.create({
    data: {
      transactionId: razorpayPaymentId,
      appointmentId: appointmentId,
      amount: verifiedGatewayAmount,
      currency: 'INR',
      gateway: 'RAZORPAY',
      paymentMethod: verifiedPaymentMethod, // e.g. "UPI" | "CREDIT_CARD"
      status: 'SUCCESS',
      invoiceNumber: `INV-MGC-${new Date().getFullYear()}-${sequentialNumber}`
    }
  })
]);
```
> **Gateway Capture Recovery**: If Razorpay captures payment but this database transaction fails, the `payment.captured` webhook (plus idempotent retry on `transactionId`) reconciles and inserts the ledger record into Supabase PostgreSQL so no paid transaction is lost.

---

## 6. Migration & Deployment Commands

```bash
# 1. Generate Prisma Client TypeScript types
npx prisma generate

# 2. Create custom migration (do not apply yet) & append raw SQL partial unique indexes
npx prisma migrate dev --name gastrocare_core_schema --create-only
# (Append unique_active_slot_booking & unique_successful_payment_per_appointment SQL to migration.sql)
npx prisma migrate dev

# 3. Disposable Prototype Sync ONLY (never mix with migrate dev on same DB)
# npx prisma db push

# 4. Production CI/CD Safe Migration Deploy
npx prisma migrate deploy

# 5. Visual Database Dashboard
npx prisma studio
```
