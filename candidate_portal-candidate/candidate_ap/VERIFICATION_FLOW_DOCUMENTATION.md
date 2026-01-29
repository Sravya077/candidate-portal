# Valid Profile - Complete Verification Flow Documentation

## Table of Contents
1. [Home Page Verification Flow](#home-page-verification-flow)
2. [Verification Payment & Selection](#verification-payment--selection)
3. [Self-Filling Portal (eKYC)](#self-filling-portal-ekyc)
4. [Data Collection Details](#data-collection-details)
5. [Verification Status Tracking](#verification-status-tracking)
6. [View Details Pages](#view-details-pages)
7. [Reverification Flow](#reverification-flow)
8. [Database Tables & Status Fields](#database-tables--status-fields)

---

## Home Page Verification Flow

### Entry Point: `index.php`

The home page (`index.php`) serves as the central hub for verification status and navigation.

### Key Status Variables
- `fullyverify_status`: Overall verification completion (0 = not verified, 1 = verified)
- `verification_status`: Payment/verification application status (0 = not paid, 1 = paid/applied)
- `reverification_status`: Re-verification application status (0 = not applied, 1 = applied)

### Home Page Display Logic

#### State 1: Unverified User (`fullyverify_status == 0 && verification_status == 0`)
**Display:**
- Welcome message: "Welcome To Valid Profile"
- Title: "Unlock Your Opportunities"
- Description: "Get verified and access exclusive opportunities for courses, events, jobs, and internships tailored just for you."
- **Action Button:** "Get Verified" → Links to `paynow.php`
- **Opportunity Cards:** All show "Get Verified" (no links, just text)

#### State 2: Verification In Progress (`fullyverify_status == 0 && verification_status == 1`)
**Display:**
- Message: "You Have Applied For Verification"
- Title: "Verification In Progress" ⭐
- Description: "The time taken for verification is 5 days. Please stay in contact with our SPOC for faster verification."
- **Action Button:** "View Details" → Links to `getDetails.php`
- **Opportunity Cards:** Only "Freshers Jobs" shows "View All" button (if paid), others show "Get Verified"

#### State 3: Fully Verified (`fullyverify_status == 1 && reverification_status == 0`)
**Display:**
- Message: "Congratulations"
- Title: "Your Verified" ⭐
- Description: "Please Download Your Badge and Digital CV, and Upgrade your resume with the badge."
- **Action Buttons:**
  - "Apply for Reverification" → `reverification-paynow.php`
  - "Badge" → `badge.php`
  - "View Verified Details" → `getDetails.php`
  - "Digital CV" → `digital-cv/index.php?uniquenumber={user_id}`
- **Opportunity Cards:** All show "View All" buttons with links

#### State 4: Reverification Applied (`fullyverify_status == 1 && reverification_status == 1`)
**Display:**
- Message: "Congratulations"
- Title: "Your Verified" ⭐
- Description: "You have applied for reverification. The time taken for verification is 5 days. Please stay in contact with our SPOC for faster verification."
- **Action Buttons:**
  - "Reverification Pending" → `reverification-get-details.php`
  - "Badge" → `badge.php`
  - "View Verified Details" → `getDetails.php`
  - "Digital CV" → `digital-cv/index.php?uniquenumber={user_id}`
- **Opportunity Cards:** All show "View All" buttons with links

### Redirect Logic
- If user has `redirect_to` session variable and `fullyverify_status === 1`, redirects to stored URL
- Used for post-login redirects after verification completion

---

## Verification Payment & Selection

### Page: `paynow.php`

#### Purpose
Allows users to select verification type and make payment.

#### Verification Options (Radio Buttons - First 3 from `verification_price` table)
1. **Education Only** - Verify Education History Only
2. **Experience Only** - Verify Employment History Only  
3. **Both Education & Experience** - Verify Both Education and Employment

#### Additional Options (Checkboxes - Remaining from `verification_price` table)
- **Criminal Record Verification (PVC)** - Verify Criminal Record

#### Payment Flow
1. User selects one radio option (required)
2. User can optionally select criminal verification checkbox
3. Total amount calculated dynamically
4. Form submits to `verificationpay.php` (POST)
5. Payment processed (currently set to amount = 0, marked as "FREE")

#### Form Fields Sent
- `selectedLabel`: Selected option text
- `amount`: Total calculated amount
- `currency`: INR
- `type`: "Verification"
- `receipt`: "order_receipt"
- `razorpay_payment_id`: Payment ID (hidden, filled after payment)

### Payment Processing: `verificationpay.php`

#### Process Flow
1. Receives POST data from `paynow.php`
2. Parses selected options:
   - Extracts education/experience flags from `selectedLabel`
   - Sets `pvc` flag from checkbox
3. **Database Updates:**
   - Inserts record into `orders` table
   - Updates `fullyverify` table:
     - Sets `verification_status = 1`
     - Sets `education`, `experiance`, `pvc` flags
4. **Notifications:**
   - Sends email via ZeptoMail API
   - Sends SMS via BulkSMS API
5. Redirects to `thankyou.php`

#### Email Content
- Subject: "Congratulations! Your Verification Unlocks Exciting Opportunities with ValidProfile"
- Includes verification type and amount
- Instructions for document preparation
- WhatsApp contact information

---

## Self-Filling Portal (eKYC)

### Entry Point: `detailscollect/filldetails.php`

#### Purpose
Self-service portal for users to submit their verification documents and details.

#### Portal Sections

##### 1. PAN Card Status
- **Page:** `detailscollect/pancard.php`
- **Status Check:** Queries `datafill` table for `panstatus = 1`
- **If Pending:**
  - Shows "Submission Pending" (yellow border)
  - Link to `pancard.php`
- **If Submitted:**
  - Shows "Submitted" (green border)
  - No action link

**PAN Verification Process:**
- User enters PAN number
- System calls QuickeKYC API (`https://api.quickekyc.com/api/v1/pan/pan`)
- API returns: PAN number, full name, category, request_id
- Data stored in `datafill` table with `panstatus = 1`

##### 2. Aadhar Card Status
- **Page:** `detailscollect/aadhar.php`
- **Status Check:** Queries `datafill` table for `aadharstatus = 1`
- **If Pending:**
  - Shows "Submission Pending" (yellow border)
  - Link to `aadhar.php`
- **If Submitted:**
  - Shows "Submitted" (green border)
  - No action link

##### 3. General Details Status
- **Page:** `detailscollect/datafill.php`
- **Status Check:** Queries `datafill` table for `status = 1`
- **If Pending:**
  - Shows "Submission Pending" (yellow border)
  - Link to `datafill.php`
- **If Submitted:**
  - Shows "Submitted" (green border)
  - No action link

**Data Collected in `datafill.php`:**
- Blood Group (dropdown: A+, A-, B+, B-, AB+, AB-, O+, O-)
- Marital Status (radio: Yes/No)
- Religion (dropdown: Hindu, Muslim, Christian, Sikh, Buddhist, Jain, Other)
- Father's Name
- Mother's Name
- Skills (text input)
- Interests (text input)
- Emergency Contact 1:
  - Name
  - Phone Number
  - Relation
- Emergency Contact 2:
  - Name
  - Phone Number
  - Relation
- Date of Birth
- Religion

##### 4. File Upload
- **Page:** `detailscollect/fileupload.php`
- Always shows as clickable link (blue border)
- Purpose: Upload supporting documents

---

## Data Collection Details

### 1. Identification Details
**Table:** `identificationdetails`

**Fields Collected:**
- `aadharCardNumber`: Aadhar card number
- `aadharCardPhoto`: Uploaded Aadhar card image
- `panCardNumber`: PAN card number
- `panCardPhoto`: Uploaded PAN card image
- `photo`: User's profile photo

**Status Fields:**
- `submissionStatus`: 0 = not submitted, 1 = submitted
- `verificationStatus`: 0 = pending, 1 = verified, 2 = failed

### 2. Personal Details
**Table:** `personaldetails`

**Fields Collected:**
- `firstName`: First name
- `lastName`: Last name
- `motherName`: Mother's name
- `fatherName`: Father's name
- `skills`: User skills
- `interest`: User interests
- `presentAddress`: Current address
- `dateOfBirth`: Date of birth
- `age`: Age
- `gender`: Gender
- `religion`: Religion
- `bloodGroup`: Blood group
- `marriedStatus`: Marital status
- `passportNumber`: Passport number (if applicable)

**Status Fields:**
- `submissionStatus`: 0 = not submitted, 1 = submitted
- `verificationStatus`: 0 = pending, 1 = verified, 2 = failed

### 3. Education Details
**Table:** `educationdetails`

**Fields Collected (Multiple entries allowed):**
- `qualification`: Degree/qualification name
- `nameOfInstitute`: Institution name
- `university`: University name
- `graduationDate`: Graduation date
- `specialization`: Field of study
- `percentage`: Marks/percentage
- `finalCertificatePhoto`: Certificate image

**Status Fields:**
- `submissionStatus`: 0 = not submitted, 1 = submitted
- `verificationStatus`: 0 = pending, 1 = verified, 2 = failed

### 4. Experience Details
**Table:** `experiencedetails`

**Fields Collected (Multiple entries allowed):**
- `education_gap`: Gap between education and employment
- `company_name`: Company name
- `date_of_joining`: Joining date
- `date_of_exit`: Exit date (if applicable)
- `designation`: Job title
- `company_address`: Company address
- `reason_for_leaving`: Reason for leaving
- `final_document`: Supporting document image

**Status Fields:**
- `sumission_status`: 0 = not submitted, 1 = submitted (note: typo in field name)
- `verification_status`: 0 = pending, 1 = verified, 2 = failed

### 5. Emergency Details
**Table:** `emergencydetails`

**Fields Collected:**
- `name`: Emergency contact 1 name
- `phoneNumber`: Emergency contact 1 phone
- `relation`: Emergency contact 1 relation
- `name1`: Emergency contact 2 name
- `phoneNumber1`: Emergency contact 2 phone
- `relation1`: Emergency contact 2 relation

**Status Fields:**
- `submissionStatus`: 0 = not submitted, 1 = submitted
- `verificationStatus`: 0 = pending, 1 = verified, 2 = failed

### 6. Criminal Verification Details
**Table:** `criminalverification`

**Fields Collected:**
- `checked`: "yes" or "no" (whether user applied for criminal verification)
- `verification_photo`: Criminal verification certificate (if verified)

**Status Fields:**
- `submissionStatus`: 0 = not submitted, 1 = submitted
- `verificationStatus`: 0 = pending, 1 = verified, 2 = failed

---

## Verification Status Tracking

### Main Status Page: `getDetails.php`

#### Purpose
Central dashboard showing verification status for all submitted sections.

#### Display Logic for Each Section

##### Status Indicators:
1. **Yellow Border (Pending Submission):**
   - Icon: Times circle (yellow)
   - Status: "Submission Pending"
   - Action: No link (disabled)

2. **Blue Border (Verification Pending):**
   - Icon: Times circle (blue)
   - Status: "Submission done, Verification Pending"
   - Action: Link to respective `view-*.php` page

3. **Green Border (Verified):**
   - Icon: Check circle (green)
   - Status: "Verification successful"
   - Action: Link to respective `view-*.php` page

4. **Red Border (Failed):**
   - Icon: Times circle (red)
   - Status: "Verification Failed"
   - Action: No link (disabled)

#### Sections Displayed:
1. **Identification Details** → `view-identification-details.php`
2. **Personal Details** → `view-personal-details.php`
3. **Educational Details** → `view-education-details.php`
4. **Experience Details** → `view-experiance-details.php`
5. **Emergency Details** → `view-emergency-details.php`
6. **Criminal Details** → `view-criminal-details.php`

#### Conditional Display:
- If `fullyverify_status == 0`: Shows link to self-filling portal (`detailscollect/filldetails.php`)
- If `fullyverify_status == 1`: Shows message that details are available below

---

## View Details Pages

### 1. View Identification Details: `view-identification-details.php`

**Displays:**
- User Photo (image)
- Aadhar Card Number (text, readonly)
- Aadhar Card Photo (image)
- PAN Card Number (text, readonly)
- PAN Card Photo (image)

**Data Source:** `identificationdetails` table

---

### 2. View Personal Details: `view-personal-details.php`

**Displays (all readonly fields):**
- First Name
- Last Name
- Mother's Name
- Father's Name
- Skills
- Interest
- Date of Birth
- Age
- Gender
- Religion
- Blood Group
- Married Status
- Passport Number
- Present Address

**Data Source:** `personaldetails` table

---

### 3. View Education Details: `view-education-details.php`

**Displays (for each education entry):**
- Qualification
- Name of Institute
- University
- Graduation Date
- Specialization
- Percentage
- Final Certificate Photo (image)

**Data Source:** `educationdetails` table (multiple entries)

---

### 4. View Experience Details: `view-experiance-details.php`

**Displays (for each experience entry):**
- Education Gap
- Company Name
- Date of Joining
- Date of Exit
- Designation
- Company Address
- Reason for Leaving
- Final Document (image)

**Data Source:** `experiencedetails` table (multiple entries)

---

### 5. View Emergency Details: `view-emergency-details.php`

**Displays:**
- **Contact Info 1:**
  - Name
  - Mobile
  - Relation
- **Contact Info 2:**
  - Name
  - Mobile
  - Relation

**Data Source:** `emergencydetails` table

---

### 6. View Criminal Details: `view-criminal-details.php`

**Displays:**
- **Status Badges:**
  - Red: "You haven't applied for Criminal Verification"
  - Blue: "Verification Under Process"
  - Green: "Verification Done"
- **If Verified:**
  - Certificate Photo (image)

**Data Source:** `criminalverification` table

**Status Logic:**
- `checked == "no"`: Not applied
- `checked == "yes" && submissionStatus == 1 && verificationStatus == 0`: Under process
- `checked == "yes" && verificationStatus == 1`: Verified

---

## Reverification Flow

### Entry Point: `reverification-paynow.php`

#### Purpose
Allows verified users to apply for re-verification of their details.

#### Similar to Initial Verification
- Same option structure (radio + checkbox)
- Uses `reverification_price` table instead of `verification_price`
- Form submits to `payement.php` (note: different from `verificationpay.php`)
- Sets `type = "Reverification"` in form

#### Payment Processing
- Updates `fullyverify` table:
  - Sets `reverification_status = 1`
  - Updates `education`, `experiance`, `pvc` flags
- Sends reverification-specific email and SMS

### Reverification Status Page: `reverification-get-details.php`

#### Purpose
Shows status of reverification for all sections.

#### Separate Tables for Reverification:
- `identification_reverification`
- `personal_reverification`
- `education_reverification`
- `experience_reverification`
- `emergence_reverification`
- `criminal_reverification`

#### Same Status Logic as Initial Verification:
- Yellow: Submission Pending
- Blue: Verification Pending
- Green: Verified
- Red: Failed

#### View Pages:
- `reverification-identification-details.php`
- `reverification-personal-details.php`
- `reverification-education-details.php`
- `reverification-exprience-details.php`
- `reverification-emergen-details.php`
- `reverification-criminal-details.php`

---

## Database Tables & Status Fields

### Core Tables

#### `fullyverify`
**Purpose:** Main verification status tracking
**Key Fields:**
- `userID`: User identifier
- `verification_status`: 0 = not paid, 1 = paid/applied
- `fullyverify_status`: 0 = not verified, 1 = fully verified
- `reverification_status`: 0 = not applied, 1 = applied
- `education`: 0/1 flag
- `experiance`: 0/1 flag
- `pvc`: 0/1 flag (criminal verification)

#### `orders`
**Purpose:** Payment/order tracking
**Key Fields:**
- `user_id`: User identifier
- `payment_id`: Payment transaction ID
- `cost`: Amount paid
- `payment_status`: Payment status
- `experiance`: 0/1 flag
- `pvc`: 0/1 flag
- `education`: 0/1 flag
- `type`: "Verification" or "Reverification"

#### `verification_price`
**Purpose:** Pricing for initial verification options
**Fields:**
- `id`: Option ID
- `Name`: Option name
- `Amount`: Price in rupees

#### `reverification_price`
**Purpose:** Pricing for reverification options
**Fields:**
- `id`: Option ID
- `Name`: Option name
- `Amount`: Price in rupees

#### `datafill`
**Purpose:** Self-filling portal data
**Key Fields:**
- `user_id`: User identifier
- `panstatus`: 0 = not submitted, 1 = submitted
- `aadharstatus`: 0 = not submitted, 1 = submitted
- `status`: 0 = not submitted, 1 = submitted
- `panverification`: JSON data from PAN API
- Personal details fields (blood group, marital status, etc.)

### Verification Detail Tables

#### Initial Verification Tables:
1. `identificationdetails`
2. `personaldetails`
3. `educationdetails`
4. `experiencedetails`
5. `emergencydetails`
6. `criminalverification`

#### Reverification Tables:
1. `identification_reverification`
2. `personal_reverification`
3. `education_reverification`
4. `experience_reverification`
5. `emergence_reverification`
6. `criminal_reverification`

### Common Status Field Patterns

**Submission Status:**
- `submissionStatus` or `sumission_status`: 0 = not submitted, 1 = submitted

**Verification Status:**
- `verificationStatus` or `verification_status`: 
  - 0 = pending verification
  - 1 = verified successfully
  - 2 = verification failed

---

## Key Features & Workflows

### 1. Payment Integration
- **Gateway:** Razorpay
- **Current Implementation:** Amount set to 0 (FREE)
- **Payment ID:** Stored in `orders` table

### 2. Email Notifications
- **Provider:** ZeptoMail API
- **Templates:** Separate for Verification and Reverification
- **Content:** Includes verification type, amount, instructions

### 3. SMS Notifications
- **Provider:** BulkSMS API
- **Content:** Payment confirmation and next steps

### 4. External API Integration
- **PAN Verification:** QuickeKYC API
- **Endpoint:** `https://api.quickekyc.com/api/v1/pan/pan`
- **Returns:** PAN number, full name, category, request_id

### 5. Document Upload
- Multiple file uploads supported
- Images stored with subdomain URLs
- Different subdomains for different document types

### 6. Status Color Coding
- **Yellow:** Pending/Action Required
- **Blue:** In Progress
- **Green:** Completed/Success
- **Red:** Failed/Error

---

## User Journey Summary

### New User Flow:
1. **Home Page** → Sees "Get Verified" button
2. **Payment Page** → Selects verification type, makes payment
3. **Thank You Page** → Receives confirmation
4. **Self-Filling Portal** → Submits PAN, Aadhar, personal details, files
5. **Status Page** → Tracks verification progress
6. **View Details** → Reviews submitted information
7. **Verification Complete** → Access to all opportunities

### Verified User Flow:
1. **Home Page** → Sees verified status with action buttons
2. **View Details** → Can review all verified information
3. **Badge/CV** → Downloads verification badge and digital CV
4. **Reverification** → Can apply for re-verification if needed
5. **Opportunities** → Full access to jobs, courses, internships, events

---

## Important Notes

1. **Payment Amount:** Currently set to 0 (FREE) in `paynow.php` calculation
2. **Verification Timeline:** 5 days mentioned in UI
3. **SPOC Contact:** WhatsApp number provided: +91 9606021147
4. **Document Collection:** Handled by team, not fully automated
5. **Status Updates:** Manual updates by admin team
6. **Multiple Entries:** Education and Experience support multiple entries
7. **Separate Tables:** Initial and reverification use separate database tables

---

## File Structure Reference

```
vp_student/
├── index.php                          # Home page with status display
├── paynow.php                         # Initial verification payment
├── verificationpay.php                 # Payment processing
├── getDetails.php                     # Verification status dashboard
├── reverification-paynow.php          # Reverification payment
├── reverification-get-details.php     # Reverification status
├── view-*.php                         # View detail pages (6 files)
├── reverification-*.php              # Reverification view pages (6 files)
├── detailscollect/
│   ├── filldetails.php                # Self-filling portal entry
│   ├── pancard.php                    # PAN verification
│   ├── aadhar.php                     # Aadhar submission
│   ├── datafill.php                   # Personal details form
│   └── fileupload.php                 # File upload
└── php/
    └── utils.php                      # Database utilities
```

---

**Document Version:** 1.0  
**Last Updated:** Based on current codebase analysis  
**Contact:** For queries, WhatsApp: +91 9606021147

