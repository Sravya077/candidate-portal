# Candidate Portal - Display Details Documentation

This document outlines all the details that can be displayed to candidates in the candidate portal for job applications, courses, events, webinars, and podcasts.

---

## 1. Job Applications

### Overview
Candidates can view comprehensive details about their job applications, including application status, verification status, interview schedules, and recruiter information.

### Display Fields

#### Basic Application Information
- **Application ID** (`id`)
  - Unique identifier for the application
  - Format: e.g., "APP-AL-001"

- **Job ID** (`jobId`)
  - Reference to the job posting

- **Job Title** (`jobTitle`)
  - The position title
  - Example: "Senior Software Engineer"

- **Company Name** (`company`)
  - Name of the hiring company
  - Example: "Tech Corp"

- **Application Date** (`appliedOn`)
  - Date when the candidate applied
  - Format: YYYY-MM-DD

#### Application Status & Stage
- **Current Stage** (`stage`)
  - Current stage in the hiring process
  - Examples: "Screening", "Technical Round", "HR Round", "Offer", "Hiring Manager", "Founder Interview"

- **Application Status** (`status`)
  - Overall status of the application
  - Values: "In Review", "Shortlisted", "Selected", "Rejected", "On Hold", "Hired"

#### Job Details
- **Work Mode** (`workMode`)
  - Type of work arrangement
  - Examples: "Hybrid", "Remote", "Onsite"

- **Location** (`location`)
  - Job location
  - Example: "Bengaluru", "Hyderabad", "Remote"

- **CTC Range** (`ctcRange`) - Optional
  - Compensation range
  - Format: "18 - 24 LPA"

#### Verification Information
- **Verification Status** (`verificationStatus`)
  - Status of background verification
  - Values: "Not Submitted", "Submission Pending", "Pending Documents", "Under Review", "Verified", "Failed", "Reverification Pending"

- **Verification Payment Status** (`verificationPaymentStatus`)
  - Payment status for verification
  - Values: "Pending", "Paid", "Refund Initiated"

#### Interview & Recruiter Information
- **Recruiter Name** (`recruiter`) - Optional
  - Name of the assigned recruiter
  - Example: "Priya Sharma"

- **Next Interview Date** (`nextInterviewOn`) - Optional
  - Scheduled date for next interview
  - Format: YYYY-MM-DD

- **Notes** (`notes`) - Optional
  - Additional notes or updates about the application
  - Example: "Interview panel shortlisted for technical round."

### Additional Job Posting Details (if visible)
Based on job visibility settings, candidates may also see:
- Job description
- Required skills
- Experience requirements
- Education requirements
- Job benefits
- Application deadline
- Posted date
- Number of views and applications

---

## 2. Courses

### Overview
Candidates can view detailed information about courses they have purchased or are browsing, including course content, progress, instructor details, and learning outcomes.

### Display Fields

#### Basic Course Information
- **Course ID** (`id`)
  - Unique identifier for the course

- **Course Title** (`title`)
  - Name of the course
  - Example: "Full Stack Development Bootcamp"

- **Instructor Name** (`instructor`)
  - Name of the course instructor
  - Example: "John Doe"

- **Category** (`category`)
  - Course category
  - Options: "Programming", "Data Science", "Web Development", "Mobile Development", "Design", "Business", "Marketing", "Other"

- **Price** (`price`)
  - Course price in ₹ (Indian Rupees)
  - Example: 4999

- **Duration** (`duration`)
  - Total course duration in hours
  - Can be auto-calculated from sections/lectures
  - Example: 240 (hours)

#### Course Metadata
- **Level** (`level`)
  - Difficulty level
  - Options: "Beginner", "Intermediate", "Advanced", "All Levels"

- **Language** (`language`)
  - Course language
  - Options: "English", "Hindi", "Spanish", "French", "Other"

- **Rating** (`rating`)
  - Average course rating
  - Format: Decimal (e.g., 4.8)

- **Enrollments** (`enrollments`)
  - Number of enrolled students
  - Example: 1234

#### Course Content
- **Description** (`description`)
  - Detailed course description
  - Full text description of what the course covers

- **What You Will Learn** (`whatYouWillLearn`)
  - List of learning outcomes
  - Array of strings or newline-separated text
  - Example: ["Master React and Node.js", "Build RESTful APIs", ...]

- **Requirements/Prerequisites** (`requirements`)
  - Course prerequisites
  - Array of strings or newline-separated text
  - Example: ["Basic programming knowledge", "Computer with internet connection", ...]

#### Course Structure
- **Sections** (`sections`)
  - Array of course sections, each containing:
  - **Section Title** (`title`)
  - **Section Notes** (`notes`) - Optional description/notes for the section
  - **Lectures** (`lectures`) - Array of lectures, each containing:
    - **Lecture Title** (`title`)
    - **Duration** (`duration`) - Format: "MM:SS" (e.g., "10:30")
    - **Video URL** (`videoUrl`) - Link to lecture video
    - **Notes** (`notes`) - Optional notes for the lecture

#### Media Assets
- **Course Image** (`image`)
  - Course thumbnail/image
  - Recommended size: 1280x720px
  - URL or base64 encoded image

- **Intro Video** (`introVideo`) - Optional
  - Introduction video for the course
  - Supported formats: MP4, MOV, AVI
  - URL or base64 encoded video

#### Purchase/Enrollment Information (for enrolled candidates)
- **Purchase ID** (`id`)
  - Unique purchase identifier

- **Purchase Date** (`purchasedOn`)
  - Date when course was purchased
  - Format: YYYY-MM-DD

- **Status** (`status`)
  - Enrollment status
  - Values: "active", "completed", "registered", "refunded", "expired"

- **Progress** (`progress`)
  - Course completion percentage
  - Range: 0-100

- **Credits Used** (`creditsUsed`)
  - Number of credits spent on purchase

- **Payment Reference** (`paymentReference`)
  - Invoice/payment reference number
  - Example: "INV-2025-8011"

- **Expiry Date** (`expiresOn`) - Optional
  - Course access expiry date
  - Format: YYYY-MM-DD

- **Last Accessed** (`lastAccessedOn`) - Optional
  - Last time candidate accessed the course
  - Format: YYYY-MM-DD

---

## 3. Events

### Overview
Candidates can view information about events they have registered for or are browsing, including event details, schedule, location, and organizer information.

### Display Fields

#### Basic Event Information
- **Event ID** (`id`)
  - Unique identifier for the event

- **Event Title** (`title`)
  - Name of the event
  - Example: "Tech Summit 2024"

- **Organizer** (`organizer`)
  - Name of the event organizer
  - Example: "Tech Events Inc."

- **Location** (`location`)
  - Event location
  - Example: "San Francisco, CA"

- **Price** (`price`)
  - Event ticket price in ₹
  - Example: 2499

#### Event Schedule
- **Date** (`date`)
  - Event date
  - Format: YYYY-MM-DD HH:MM (combined date and time)

- **Duration** (`duration`)
  - Event duration in hours
  - Example: 8

#### Event Details
- **Category** (`category`)
  - Event category
  - Options: "Conference", "Workshop", "Seminar", "Networking", "Expo", "Other"

- **Description** (`description`)
  - Detailed event description
  - Full text description of the event

- **Capacity** (`capacity`)
  - Maximum number of attendees
  - Example: 1000

- **Attendees** (`attendees`)
  - Current number of registered attendees
  - Example: 567

- **Status** (`status`)
  - Event status
  - Values: "upcoming", "ongoing", "completed", "cancelled"

#### Media Assets
- **Event Image** (`image`)
  - Event thumbnail/image
  - Recommended size: 1280x720px
  - URL or base64 encoded image

- **Intro Video** (`introVideo`) - Optional
  - Introduction video for the event
  - Supported formats: MP4, MOV, AVI
  - URL or base64 encoded video

#### Purchase/Registration Information (for registered candidates)
- **Purchase ID** (`id`)
  - Unique purchase/registration identifier

- **Purchase Date** (`purchasedOn`)
  - Date when event was registered
  - Format: YYYY-MM-DD

- **Status** (`status`)
  - Registration status
  - Values: "active", "completed", "registered", "refunded", "expired"

- **Progress** (`progress`)
  - Event attendance/completion status
  - Range: 0-100

- **Credits Used** (`creditsUsed`)
  - Number of credits spent on registration

- **Payment Reference** (`paymentReference`)
  - Invoice/payment reference number

---

## 4. Webinars

### Overview
Candidates can view information about webinars they have registered for or are browsing, including host details, schedule, description, and capacity information.

### Display Fields

#### Basic Webinar Information
- **Webinar ID** (`id`)
  - Unique identifier for the webinar

- **Webinar Title** (`title`)
  - Name of the webinar
  - Example: "AI in Modern Development"

- **Host** (`host`)
  - Name of the webinar host
  - Example: "Dr. Sarah Chen"

- **Price** (`price`)
  - Webinar registration price in ₹
  - Example: 999

#### Webinar Schedule
- **Scheduled Date** (`scheduledDate`)
  - Webinar date and time
  - Format: YYYY-MM-DD HH:MM (combined date and time)

- **Duration** (`duration`)
  - Webinar duration in minutes
  - Example: 90

#### Webinar Details
- **Description** (`description`)
  - Detailed webinar description
  - Full text description of the webinar content

- **Capacity** (`capacity`)
  - Maximum number of registrations
  - Example: 1000

- **Registrations** (`registrations`)
  - Current number of registered participants
  - Example: 567

- **Status** (`status`)
  - Webinar status
  - Values: "upcoming", "live", "completed", "cancelled"

#### Media Assets
- **Webinar Image** (`image`)
  - Webinar thumbnail/image
  - Recommended size: 1280x720px
  - URL or base64 encoded image

- **Intro Video** (`introVideo`) - Optional
  - Introduction video for the webinar
  - Supported formats: MP4, MOV, AVI
  - URL or base64 encoded video

#### Purchase/Registration Information (for registered candidates)
- **Purchase ID** (`id`)
  - Unique purchase/registration identifier

- **Purchase Date** (`purchasedOn`)
  - Date when webinar was registered
  - Format: YYYY-MM-DD

- **Status** (`status`)
  - Registration status
  - Values: "active", "completed", "registered", "refunded", "expired"

- **Progress** (`progress`)
  - Webinar attendance/completion status
  - Range: 0-100

- **Credits Used** (`creditsUsed`)
  - Number of credits spent on registration

- **Payment Reference** (`paymentReference`)
  - Invoice/payment reference number

---

## 5. Podcasts

### Overview
Candidates can view information about podcasts they have purchased or are browsing, including host details, duration, category, and audio content.

### Display Fields

#### Basic Podcast Information
- **Podcast ID** (`id`)
  - Unique identifier for the podcast

- **Podcast Title** (`title`)
  - Name of the podcast
  - Example: "Tech Trends 2024"

- **Host** (`host`)
  - Name of the podcast host
  - Example: "Alex Johnson"

- **Price** (`price`)
  - Podcast price in ₹
  - Example: 49

#### Podcast Details
- **Duration** (`duration`)
  - Podcast duration in minutes
  - Example: 45

- **Category** (`category`)
  - Podcast category
  - Options: "Technology", "Career", "Business", "Education", "Entertainment", "Health", "Other"

- **Description** (`description`)
  - Detailed podcast description
  - Full text description of the podcast content

- **Listeners** (`listeners`)
  - Number of listeners
  - Example: 3456

- **Rating** (`rating`)
  - Average podcast rating
  - Format: Decimal (e.g., 4.9)

- **Status** (`status`)
  - Podcast status
  - Values: "published", "draft", "archived"

#### Media Assets
- **Podcast Image** (`image`)
  - Podcast thumbnail/image
  - Recommended size: 1280x720px
  - URL or base64 encoded image

- **Audio File** (`audioFile`)
  - Podcast audio file
  - Supported formats: MP3, WAV, M4A
  - URL or base64 encoded audio

- **Intro Video** (`introVideo`) - Optional
  - Introduction video for the podcast
  - Supported formats: MP4, MOV, AVI
  - URL or base64 encoded video

#### Purchase Information (for purchased candidates)
- **Purchase ID** (`id`)
  - Unique purchase identifier

- **Purchase Date** (`purchasedOn`)
  - Date when podcast was purchased
  - Format: YYYY-MM-DD

- **Status** (`status`)
  - Purchase status
  - Values: "active", "completed", "registered", "refunded", "expired"

- **Progress** (`progress`)
  - Podcast completion percentage
  - Range: 0-100

- **Credits Used** (`creditsUsed`)
  - Number of credits spent on purchase

- **Payment Reference** (`paymentReference`)
  - Invoice/payment reference number

- **Last Accessed** (`lastAccessedOn`) - Optional
  - Last time candidate accessed the podcast
  - Format: YYYY-MM-DD

---

## Common Display Patterns

### Status Badges
All entities use status badges with color coding:
- **Active/Published/Upcoming**: Green
- **In Review/Pending**: Yellow/Orange
- **Completed**: Blue
- **Cancelled/Rejected/Expired**: Red/Gray

### Date Formatting
- Display dates in user-friendly format: "DD MMM YYYY" or relative time: "2h ago", "1d ago"
- Store dates in ISO 8601 format: "YYYY-MM-DD" or "YYYY-MM-DDTHH:MM:SSZ"

### Price Display
- Format prices with currency symbol: "₹4,999"
- Use Indian numbering system (lakhs, crores) for large amounts

### Progress Indicators
- Show progress bars for courses and podcasts
- Display percentage completion
- Show time remaining for time-bound content

### Media Display
- Show thumbnails for images
- Provide video/audio players for media content
- Support preview before purchase

### Search and Filtering
Candidates should be able to:
- Search by title, category, instructor/host
- Filter by price range, duration, level, status
- Sort by date, price, rating, popularity

### Responsive Design
All content should be:
- Mobile-friendly
- Tablet-optimized
- Desktop-responsive
- Accessible (WCAG 2.1 AA compliance)

---

## Data Privacy & Visibility

### Candidate-Specific Data
- Candidates can only see their own:
  - Purchase history
  - Application status
  - Progress and completion data
  - Payment references

### Public Data
- All candidates can see:
  - Course/Event/Webinar/Podcast listings
  - Public descriptions
  - Ratings and reviews (aggregated)
  - Pricing information
  - Instructor/Host information

### Restricted Data
- Candidates cannot see:
  - Other candidates' information
  - Internal admin notes
  - Revenue/analytics data
  - System configuration details

---

## Notes for Implementation

1. **API Endpoints**: Ensure all fields are available in candidate-facing API endpoints
2. **Caching**: Cache frequently accessed data (course listings, job postings)
3. **Real-time Updates**: Use WebSockets or polling for status updates (application status, webinar live status)
4. **Media Optimization**: Serve optimized images and videos (CDN, compression)
5. **Access Control**: Implement proper role-based access control (RBAC)
6. **Error Handling**: Provide meaningful error messages for failed operations
7. **Loading States**: Show appropriate loading indicators for async operations
8. **Offline Support**: Consider offline viewing for purchased courses/podcasts

---

## Version History

- **v1.0** (Current): Initial documentation covering all five entity types
- Created: Based on codebase analysis of Super Admin portal

---

**Document Purpose**: This document serves as a reference for implementing the candidate portal, ensuring all relevant information is displayed to candidates in a user-friendly and comprehensive manner.

