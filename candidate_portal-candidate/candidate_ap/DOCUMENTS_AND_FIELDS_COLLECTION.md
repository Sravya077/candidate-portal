# Complete Documents & Fields Collection Guide

## Table of Contents
1. [Documents Required](#documents-required)
2. [All Fields Collected](#all-fields-collected)
3. [How Fields Are Displayed](#how-fields-are-displayed)
4. [Collection Methods](#collection-methods)
5. [Storage Locations](#storage-locations)

---

## Documents Required

### 1. Identification Documents

#### A. PAN Card
- **Document Type:** Image/Photo
- **Field Name:** `panCardPhoto`
- **Collection Method:** Uploaded by admin/team (not self-upload)
- **Verification:** API verification via QuickeKYC
- **API Returns:**
  - PAN Number
  - Full Name
  - Category
  - Request ID
- **Storage:** Database field `panCardPhoto` in `identificationdetails` table
- **Display:** Image shown in `view-identification-details.php`

#### B. Aadhar Card
- **Document Type:** Image/Photo
- **Field Name:** `aadharCardPhoto`
- **Collection Method:** Uploaded by admin/team (not self-upload)
- **Verification:** OTP-based verification via QuickeKYC API
- **API Returns:**
  - Aadhaar Number
  - Full Name
  - Date of Birth
  - Profile Image (base64)
  - Address details
- **Storage:** Database field `aadharCardPhoto` in `identificationdetails` table
- **Display:** Image shown in `view-identification-details.php`

#### C. Profile Photo
- **Document Type:** Image/Photo
- **Field Name:** `photo`
- **Collection Method:** Uploaded by admin/team
- **Storage:** Database field `photo` in `identificationdetails` table
- **Display:** Image shown in `view-identification-details.php`

---

### 2. Education Documents

#### Education Certificates (Multiple Entries Allowed)
- **Document Type:** Image/Photo
- **Field Name:** `finalCertificatePhoto`
- **Collection Method:** Uploaded by admin/team
- **Storage:** Database field `finalCertificatePhoto` in `educationdetails` table
- **Display:** Image shown in `view-education-details.php` for each education entry
- **Note:** One certificate per education entry

---

### 3. Experience Documents

#### Experience Supporting Documents (Multiple Entries Allowed)
- **Document Type:** Image/Photo
- **Field Name:** `final_document`
- **Collection Method:** Uploaded by admin/team
- **Storage:** Database field `final_document` in `experiencedetails` table
- **Display:** Image shown in `view-experiance-details.php` for each experience entry
- **Note:** One document per experience entry (could be appointment letter, experience certificate, etc.)

---

### 4. Criminal Verification Document

#### Criminal Verification Certificate
- **Document Type:** Image/Photo
- **Field Name:** `verification_photo`
- **Collection Method:** Uploaded by admin/team (only if user selected criminal verification)
- **Storage:** Database field `verification_photo` in `criminalverification` table
- **Display:** Image shown in `view-criminal-details.php` (only if verified)
- **Condition:** Only collected if user selected PVC (Police Verification Certificate) option

---

### 5. General File Uploads (Self-Service Portal)

#### File Upload Categories
Users can upload multiple files through `detailscollect/fileupload.php`:

1. **Education Files**
   - **File Type:** `education`
   - **Storage Table:** `datafillfile`
   - **Storage Location:** `../details_collect/` directory
   - **File Naming:** `{user_id}_{random_number}_{original_filename}`

2. **Experience Files**
   - **File Type:** `experience`
   - **Storage Table:** `datafillfile`
   - **Storage Location:** `../details_collect/` directory

3. **Photo Files**
   - **File Type:** `photo`
   - **Storage Table:** `datafillfile`
   - **Storage Location:** `../details_collect/` directory

4. **Other Files**
   - **File Type:** `others`
   - **Storage Table:** `datafillfile`
   - **Storage Location:** `../details_collect/` directory

**Note:** These are supporting documents uploaded by users themselves, separate from the main verification documents.

---

## All Fields Collected

### 1. Identification Details
**Table:** `identificationdetails`

| Field Name | Data Type | Required | Description | Display Location |
|------------|-----------|----------|-------------|------------------|
| `aadharCardNumber` | Text | Yes | 12-digit Aadhar number | `view-identification-details.php` |
| `aadharCardPhoto` | Image URL | Yes | Aadhar card image | `view-identification-details.php` (as image) |
| `panCardNumber` | Text | Yes | 10-character PAN number | `view-identification-details.php` |
| `panCardPhoto` | Image URL | Yes | PAN card image | `view-identification-details.php` (as image) |
| `photo` | Image URL | Yes | User profile photo | `view-identification-details.php` (as image) |
| `userID` | Integer | Yes | User identifier | Not displayed |
| `submissionStatus` | Integer | Yes | 0=not submitted, 1=submitted | Status indicator |
| `verificationStatus` | Integer | Yes | 0=pending, 1=verified, 2=failed | Status indicator |

---

### 2. Personal Details
**Table:** `personaldetails`

| Field Name | Data Type | Required | Description | Display Location |
|------------|-----------|----------|-------------|------------------|
| `firstName` | Text | Yes | User's first name | `view-personal-details.php` |
| `lastName` | Text | Yes | User's last name | `view-personal-details.php` |
| `motherName` | Text | Yes | Mother's full name | `view-personal-details.php` |
| `fatherName` | Text | Yes | Father's full name | `view-personal-details.php` |
| `skills` | Text | Yes | User skills (comma-separated) | `view-personal-details.php` |
| `interest` | Text | Yes | User interests | `view-personal-details.php` |
| `presentAddress` | Text | Yes | Current residential address | `view-personal-details.php` |
| `dateOfBirth` | Date | Yes | Date of birth | `view-personal-details.php` |
| `age` | Integer | Yes | Age in years | `view-personal-details.php` |
| `gender` | Text | Yes | Gender (Male/Female/Other) | `view-personal-details.php` |
| `religion` | Text | Yes | Religion | `view-personal-details.php` |
| `bloodGroup` | Text | Yes | Blood group (A+, A-, B+, etc.) | `view-personal-details.php` |
| `marriedStatus` | Text | Yes | Marital status (Yes/No) | `view-personal-details.php` |
| `passportNumber` | Text | No | Passport number (if applicable) | `view-personal-details.php` |
| `userID` | Integer | Yes | User identifier | Not displayed |
| `submissionStatus` | Integer | Yes | 0=not submitted, 1=submitted | Status indicator |
| `verificationStatus` | Integer | Yes | 0=pending, 1=verified, 2=failed | Status indicator |

---

### 3. Education Details
**Table:** `educationdetails` (Multiple entries allowed)

| Field Name | Data Type | Required | Description | Display Location |
|------------|-----------|----------|-------------|------------------|
| `qualification` | Text | Yes | Degree/qualification name (e.g., B.Tech, MBA) | `view-education-details.php` |
| `nameOfInstitute` | Text | Yes | Institution/College name | `view-education-details.php` |
| `university` | Text | Yes | University name | `view-education-details.php` |
| `graduationDate` | Date | Yes | Graduation/completion date | `view-education-details.php` |
| `specialization` | Text | Yes | Field of study/Specialization | `view-education-details.php` |
| `percentage` | Decimal | Yes | Marks percentage/CGPA | `view-education-details.php` |
| `finalCertificatePhoto` | Image URL | Yes | Certificate/degree image | `view-education-details.php` (as image) |
| `user_id` | Integer | Yes | User identifier | Not displayed |
| `submissionStatus` | Integer | Yes | 0=not submitted, 1=submitted | Status indicator |
| `verificationStatus` | Integer | Yes | 0=pending, 1=verified, 2=failed | Status indicator |

**Note:** Users can have multiple education entries (e.g., 10th, 12th, Graduation, Post-graduation)

---

### 4. Experience Details
**Table:** `experiencedetails` (Multiple entries allowed)

| Field Name | Data Type | Required | Description | Display Location |
|------------|-----------|----------|-------------|------------------|
| `education_gap` | Text | Yes | Gap between education and employment | `view-experiance-details.php` |
| `company_name` | Text | Yes | Company/Organization name | `view-experiance-details.php` |
| `date_of_joining` | Date | Yes | Employment start date | `view-experiance-details.php` |
| `date_of_exit` | Date | No | Employment end date (if left) | `view-experiance-details.php` |
| `designation` | Text | Yes | Job title/Position | `view-experiance-details.php` |
| `company_address` | Text | Yes | Company address | `view-experiance-details.php` |
| `reason_for_leaving` | Text | No | Reason for leaving (if applicable) | `view-experiance-details.php` |
| `final_document` | Image URL | Yes | Supporting document (appointment letter, experience certificate) | `view-experiance-details.php` (as image) |
| `user_id` | Integer | Yes | User identifier | Not displayed |
| `sumission_status` | Integer | Yes | 0=not submitted, 1=submitted | Status indicator |
| `verification_status` | Integer | Yes | 0=pending, 1=verified, 2=failed | Status indicator |

**Note:** Users can have multiple experience entries (different companies/roles)

---

### 5. Emergency Details
**Table:** `emergencydetails`

| Field Name | Data Type | Required | Description | Display Location |
|------------|-----------|----------|-------------|------------------|
| `name` | Text | Yes | Emergency contact 1 name | `view-emergency-details.php` |
| `phoneNumber` | Text | Yes | Emergency contact 1 phone number | `view-emergency-details.php` |
| `relation` | Text | Yes | Relation to contact 1 (Father, Mother, Spouse, etc.) | `view-emergency-details.php` |
| `name1` | Text | Yes | Emergency contact 2 name | `view-emergency-details.php` |
| `phoneNumber1` | Text | Yes | Emergency contact 2 phone number | `view-emergency-details.php` |
| `relation1` | Text | Yes | Relation to contact 2 | `view-emergency-details.php` |
| `userID` | Integer | Yes | User identifier | Not displayed |
| `submissionStatus` | Integer | Yes | 0=not submitted, 1=submitted | Status indicator |
| `verificationStatus` | Integer | Yes | 0=pending, 1=verified, 2=failed | Status indicator |

---

### 6. Criminal Verification Details
**Table:** `criminalverification`

| Field Name | Data Type | Required | Description | Display Location |
|------------|-----------|----------|-------------|------------------|
| `checked` | Text | Yes | "yes" or "no" (whether applied) | Status indicator |
| `verification_photo` | Image URL | Conditional | Criminal verification certificate | `view-criminal-details.php` (as image, if verified) |
| `userID` | Integer | Yes | User identifier | Not displayed |
| `submissionStatus` | Integer | Yes | 0=not submitted, 1=submitted | Status indicator |
| `verificationStatus` | Integer | Yes | 0=pending, 1=verified, 2=failed | Status indicator |

**Note:** Only collected if user selected PVC (Police Verification Certificate) option during payment

---

### 7. Self-Filling Portal Data
**Table:** `datafill`

| Field Name | Data Type | Required | Description | Collection Method |
|------------|-----------|----------|-------------|-------------------|
| `user_id` | Integer | Yes | User identifier | Auto |
| `bloodgroup` | Text | Yes | Blood group (A+, A-, B+, B-, AB+, AB-, O+, O-) | Dropdown in `datafill.php` |
| `maritalstatus` | Text | Yes | Marital status (Yes/No) | Radio button in `datafill.php` |
| `religion` | Text | Yes | Religion (Hindu, Muslim, Christian, Sikh, Buddhist, Jain, Other) | Dropdown in `datafill.php` |
| `fathername` | Text | Yes | Father's name | Text input in `datafill.php` |
| `mothername` | Text | Yes | Mother's name | Text input in `datafill.php` |
| `skills` | Text | Yes | User skills | Text input in `datafill.php` |
| `interests` | Text | Yes | User interests | Text input in `datafill.php` |
| `emergency_contact_name1` | Text | Yes | Emergency contact 1 name | Text input in `datafill.php` |
| `emergency_number1` | Text | Yes | Emergency contact 1 phone | Text input in `datafill.php` |
| `emergency_relation1` | Text | Yes | Relation to contact 1 | Text input in `datafill.php` |
| `emergency_contact_name2` | Text | Yes | Emergency contact 2 name | Text input in `datafill.php` |
| `emergency_number2` | Text | Yes | Emergency contact 2 phone | Text input in `datafill.php` |
| `emergency_relation2` | Text | Yes | Relation to contact 2 | Text input in `datafill.php` |
| `status` | Integer | Yes | 0=not submitted, 1=submitted | Auto |
| `panstatus` | Integer | Yes | 0=not submitted, 1=submitted | From `pancard.php` |
| `aadharstatus` | Integer | Yes | 0=not submitted, 1=submitted | From `aadhar.php` |
| `panverification` | JSON | Conditional | PAN API response data | From `pancard.php` API |
| `aadharverification` | JSON | Conditional | Aadhar API response data | From `aadhar.php` API |

**Note:** This table stores preliminary data from self-filling portal, which may later be transferred to main verification tables.

---

### 8. File Uploads (Supporting Documents)
**Table:** `datafillfile`

| Field Name | Data Type | Required | Description | Collection Method |
|------------|-----------|----------|-------------|-------------------|
| `user_id` | Integer | Yes | User identifier | Auto |
| `file_type` | Text | Yes | Type: education, experience, photo, others | Dropdown in `fileupload.php` |
| `file_name` | Text | Yes | Uploaded file name | File upload in `fileupload.php` |

**Note:** Multiple files can be uploaded per type. Files stored in `../details_collect/` directory.

---

## How Fields Are Displayed

### 1. Identification Details Display (`view-identification-details.php`)

**Layout:**
```
┌─────────────────────────────────┐
│ Profile Photo                   │
│ [Image Display]                 │
├─────────────────────────────────┤
│ Aadhar Card Number              │
│ [Readonly Text Field]           │
├─────────────────────────────────┤
│ Aadhar Card Photo               │
│ [Image Display]                 │
├─────────────────────────────────┤
│ PAN Card Number                 │
│ [Readonly Text Field]           │
├─────────────────────────────────┤
│ PAN Card Photo                  │
│ [Image Display]                 │
└─────────────────────────────────┘
```

**Display Format:**
- **Photo:** Image tag with `max-width: 200px`
- **Aadhar Number:** Readonly input field
- **Aadhar Photo:** Image tag with `max-width: 200px`
- **PAN Number:** Readonly input field
- **PAN Photo:** Image tag with `max-width: 200px`

---

### 2. Personal Details Display (`view-personal-details.php`)

**Layout:**
```
┌─────────────────────────────────┐
│ First Name                      │
│ [Readonly Text Field]           │
├─────────────────────────────────┤
│ Last Name                       │
│ [Readonly Text Field]           │
├─────────────────────────────────┤
│ Mother's Name                   │
│ [Readonly Text Field]           │
├─────────────────────────────────┤
│ Father's Name                   │
│ [Readonly Text Field]           │
├─────────────────────────────────┤
│ Skills                          │
│ [Readonly Text Field]           │
├─────────────────────────────────┤
│ Interest                        │
│ [Readonly Text Field]           │
├─────────────────────────────────┤
│ Date of Birth | Age             │
│ [Readonly] [Readonly]           │
├─────────────────────────────────┤
│ Gender                          │
│ [Readonly Text Field]           │
├─────────────────────────────────┤
│ Religion                        │
│ [Readonly Text Field]           │
├─────────────────────────────────┤
│ Blood Group                     │
│ [Readonly Text Field]           │
├─────────────────────────────────┤
│ Married Status                  │
│ [Readonly Text Field]           │
├─────────────────────────────────┤
│ Passport Number                 │
│ [Readonly Text Field]           │
├─────────────────────────────────┤
│ Present Address                 │
│ [Readonly Text Field]           │
└─────────────────────────────────┘
```

**Display Format:**
- All fields displayed as readonly input fields
- Date of Birth and Age shown side-by-side in columns
- Labels above each field with highlight color

---

### 3. Education Details Display (`view-education-details.php`)

**Layout (for each education entry):**
```
┌─────────────────────────────────┐
│ ─── Institute Details ───        │
├─────────────────────────────────┤
│ Qualification                   │
│ [Readonly Text Field]           │
├─────────────────────────────────┤
│ Name of Institute                │
│ [Readonly Text Field]           │
├─────────────────────────────────┤
│ University                      │
│ [Readonly Text Field]           │
├─────────────────────────────────┤
│ Graduation Date                 │
│ [Readonly Text Field]           │
├─────────────────────────────────┤
│ Specialization                  │
│ [Readonly Text Field]           │
├─────────────────────────────────┤
│ Percentage                      │
│ [Readonly Text Field]           │
├─────────────────────────────────┤
│ Final Certificate Photo         │
│ [Image Display]                 │
└─────────────────────────────────┘
```

**Display Format:**
- Multiple entries separated by dividers
- Each entry has "Institute Details" header
- Certificate photo displayed as image with `max-width: 200px`
- All text fields are readonly

---

### 4. Experience Details Display (`view-experiance-details.php`)

**Layout (for each experience entry):**
```
┌─────────────────────────────────┐
│ ─── Company Details ───          │
├─────────────────────────────────┤
│ Education Gap                   │
│ [Readonly Text Field]           │
├─────────────────────────────────┤
│ Company Name                    │
│ [Readonly Text Field]           │
├─────────────────────────────────┤
│ Date of Joining                 │
│ [Readonly Text Field]           │
├─────────────────────────────────┤
│ Date of Exit                    │
│ [Readonly Text Field]           │
├─────────────────────────────────┤
│ Designation                     │
│ [Readonly Text Field]           │
├─────────────────────────────────┤
│ Company Address                 │
│ [Readonly Text Field]           │
├─────────────────────────────────┤
│ Reason for Leaving              │
│ [Readonly Text Field]           │
├─────────────────────────────────┤
│ Final Document                  │
│ [Image Display]                 │
└─────────────────────────────────┘
```

**Display Format:**
- Multiple entries separated by horizontal rules (`<hr>`)
- Each entry has "Company Details" header
- Final document displayed as image with `max-width: 200px`
- All text fields are readonly

---

### 5. Emergency Details Display (`view-emergency-details.php`)

**Layout:**
```
┌─────────────────────────────────┐
│ Contact Info 1                  │
│ ┌─────────────────────────────┐ │
│ │ Name: [Value]                │ │
│ │ Mobile: [Value]              │ │
│ │ Relation: [Value]            │ │
│ └─────────────────────────────┘ │
├─────────────────────────────────┤
│ Contact Info 2                  │
│ ┌─────────────────────────────┐ │
│ │ Name: [Value]                │ │
│ │ Mobile: [Value]              │ │
│ │ Relation: [Value]            │ │
│ └─────────────────────────────┘ │
└─────────────────────────────────┘
```

**Display Format:**
- Two-column layout (col-md-6)
- Each contact shown with icon and label
- Format: `<i class="fas fa-user"></i> Name: <strong>Value</strong>`
- Divider between contacts

---

### 6. Criminal Details Display (`view-criminal-details.php`)

**Layout:**
```
┌─────────────────────────────────┐
│ Status Badge                    │
│ [Color-coded badge]              │
├─────────────────────────────────┤
│ (If Verified)                   │
│ Certificate Photo               │
│ [Image Display]                 │
└─────────────────────────────────┘
```

**Status Badges:**
- **Red Badge:** "You haven't applied for Criminal Verification" (if `checked == "no"`)
- **Blue Badge:** "Verification Under Process" (if `checked == "yes" && submissionStatus == 1 && verificationStatus == 0`)
- **Green Badge:** "Verification Done" (if `checked == "yes" && verificationStatus == 1`)

**Display Format:**
- Badge shown with border and color
- Certificate photo displayed only if verified (image with `max-width: 200px`)

---

## Collection Methods

### 1. Self-Service Portal (User Input)

**Pages:**
- `detailscollect/pancard.php` - PAN verification via API
- `detailscollect/aadhar.php` - Aadhar verification via OTP
- `detailscollect/datafill.php` - Personal details form
- `detailscollect/fileupload.php` - File uploads

**Data Flow:**
1. User enters data in forms
2. Data stored in `datafill` table (preliminary)
3. Files stored in `datafillfile` table
4. Later transferred to main verification tables by admin

---

### 2. Admin/Team Collection

**Documents Collected by Team:**
- PAN Card Photo (uploaded to `identificationdetails.panCardPhoto`)
- Aadhar Card Photo (uploaded to `identificationdetails.aadharCardPhoto`)
- Profile Photo (uploaded to `identificationdetails.photo`)
- Education Certificates (uploaded to `educationdetails.finalCertificatePhoto`)
- Experience Documents (uploaded to `experiencedetails.final_document`)
- Criminal Verification Certificate (uploaded to `criminalverification.verification_photo`)

**Process:**
1. Team collects documents from users
2. Documents uploaded through admin panel (not visible in user codebase)
3. Documents stored with subdomain URLs
4. URLs stored in respective database tables

---

## Storage Locations

### Database Tables

1. **`identificationdetails`** - Identification documents and data
2. **`personaldetails`** - Personal information
3. **`educationdetails`** - Education records (multiple entries)
4. **`experiencedetails`** - Experience records (multiple entries)
5. **`emergencydetails`** - Emergency contacts
6. **`criminalverification`** - Criminal verification data
7. **`datafill`** - Self-filling portal preliminary data
8. **`datafillfile`** - User-uploaded supporting files

### File Storage Directories

1. **`../details_collect/`** - User-uploaded files from self-service portal
   - Files named: `{user_id}_{random_number}_{original_filename}`

2. **Subdomain URLs** - Main verification documents
   - Different subdomains for different document types
   - Referenced as `$subdomainurl1`, `$subdomainurl2`, `$subdomainurl3`, `$subdomainurl9` in code

3. **`../studentdoc/`** - Additional student documents (from `php/upload.php`)

---

## Summary Checklist

### Documents Required:
- [ ] PAN Card Photo
- [ ] Aadhar Card Photo
- [ ] Profile Photo
- [ ] Education Certificates (one per education entry)
- [ ] Experience Documents (one per experience entry)
- [ ] Criminal Verification Certificate (if PVC selected)
- [ ] Supporting Files (optional, user-uploaded)

### Fields Required:
- [ ] Identification: PAN number, Aadhar number, Photo
- [ ] Personal: Name, DOB, Address, Family details, Skills, Interests, etc.
- [ ] Education: Qualification, Institute, University, Dates, Percentage, Certificate
- [ ] Experience: Company, Dates, Designation, Address, Documents
- [ ] Emergency: Two contact persons with phone and relation
- [ ] Criminal: Verification status and certificate (if applicable)

### Display Pages:
- [ ] `view-identification-details.php` - Shows all ID documents
- [ ] `view-personal-details.php` - Shows all personal information
- [ ] `view-education-details.php` - Shows all education entries
- [ ] `view-experiance-details.php` - Shows all experience entries
- [ ] `view-emergency-details.php` - Shows emergency contacts
- [ ] `view-criminal-details.php` - Shows criminal verification status

---

**Document Version:** 1.0  
**Last Updated:** Based on complete codebase analysis

