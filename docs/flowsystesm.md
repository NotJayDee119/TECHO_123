SharedSpace Platform: Complete System Flow
This document compiles the full end-to-end system flow of the SharedSpace boarding house platform, covering account setup, booking, move-in verification, the authenticated review submission process, moderation, and the reward system.


PHASE 1: Account Setup
Before any booking or review can happen, both the parent and student must have registered and linked accounts on the platform.

Step 1: Parent Registers an Account
The parent creates the primary account on the platform. The parent account is responsible for financial decisions, room search, booking, and payment.

Parent account responsibilities:
Search and browse boarding houses
Select and book rooms
Pay reservation or rent fees
Approve housing choices
Monitor safety details

Step 2: Parent Links the Student Account
After registering, the parent adds their child's email or phone number to initiate the account link.
Parent enters the student's email or phone number.
The system sends the student an invitation.
The student creates their own account.
The student uploads a valid government ID (PhilSys, driver's license, or passport).
The system tags the student account as Identity Verified.
The two accounts are linked: Parent = Payer, Student = Occupant.

Note: Students cannot book rooms. Only verified, linked student accounts can confirm move-ins, submit reviews, and report issues.

Student account responsibilities:
Confirm move-in
Communicate with the landlord
Submit reviews and feedback
Report safety concerns or issues



PHASE 2: Booking (Parent Pays)
All booking actions are performed by the parent. The system automatically assigns the booking to the linked student.

Step 3: Parent Searches and Selects a Room
Parent browses available boarding houses
Parent selects a specific room
Parent reviews room details, photos, ratings, and safety information

Step 4: Parent Books the Room and Pays
Parent submits a booking request for the selected room.
Parent pays the reservation fee through the platform.
The system generates a unique Booking ID (e.g., BK-2024-00187) tied to:
The parent account
The linked student account
The specific room
The exact move-in and move-out dates

Step 5: Landlord Confirms the Booking
The landlord accepts the booking request
Both the parent and student receive a confirmation notification
The student receives: "Your parent booked Room 203 at Sunshine Boarding House. Please confirm your move-in date."
The system starts a tenancy clock, recording exactly when the stay begins and ends



PHASE 3: Move-In Verification
To ensure that only actual occupants can submit reviews, the system requires verified move-in confirmation from the student before any review form becomes accessible.

Step 6: Student Confirms Move-In
The student confirms their physical arrival in the room by providing all of the following:
Move-in date
Room number
Boarding house name

Optional verification methods (any one of the following may be used for additional confirmation):
Upload a photo of the room or the student inside the room
Scan a QR code provided by the landlord at the property
Landlord manually confirms the student's occupancy on the platform

Only after move-in is verified can the review form eventually be unlocked. No review can be submitted during the active stay period.



PHASE 4: During the Stay
No review-related actions occur during this phase. The system simply tracks the active tenancy period.
The student lives in the room
The system tracks the active tenancy dates against the Booking ID
The review form remains fully locked throughout this period



PHASE 5: Move-Out and Review Invitation
This is the trigger point for the review process.

Step 7: Checkout is Logged
When the contract end date arrives, the system automatically marks the booking as Completed
Alternatively, the landlord can manually mark it as completed if the student moves out early
The booking status changes from Active to Completed

Step 8: Review Invitation is Sent
Within 24 hours of checkout, the system sends the student an email or SMS:

"Hi Juan! Your stay at Sunshine Boarding House Room 3 has ended. Please share your experience to help future tenants. Your review link expires in 14 days."

Attached to this message is a unique, one-time review token link (e.g., yourplatform.com/review?token=xK92mPq7&booking=BK-2024-00187). This token is valid for 14 days and can only be used once.



PHASE 6: Review Submission
This is where full authentication is enforced before the student can access or submit a review.

Step 9: Student Clicks the Review Link
The system validates the token against the database by checking all of the following conditions:

Check
Result if Failed
Does this token exist?
Form stays locked, error shown
Is it linked to a completed booking?
Form stays locked, error shown
Has it already been used? (one-time only)
Form stays locked, error shown
Is it still within the 14-day window?
Form stays locked, error shown


If all checks pass, the review form unlocks for the student.

Step 10: Student Fills Out the Review Form
The form collects the following required information:

Field
Details
Overall Star Rating
1 to 5 stars (required)
Category Ratings
Safety, Cleanliness, Noise Level, Internet Quality, Landlord Behavior, Security (CCTV, locks, gate), Maintenance, Value
Written Review
Minimum 30 words (enforced to prevent lazy or fake short reviews)
Photo Upload
At least one photo required. Student must upload a photo from their actual stay (e.g., room, common area, or facilities). This is mandatory, not optional.


Parents can view the submitted review but cannot edit it. This keeps reviews honest and experience-based.

Step 11: System Runs Automatic Content Checks
Before the review is saved, the system runs these automated checks:
Is the written review too short? The student is prompted to elaborate.
Does it contain suspicious copy-pasted language? It is flagged for manual review.
Does it contain contact information or external links? These are automatically removed for safety.
Was at least one photo uploaded? The system blocks submission if no photo is attached.

Step 12: Review Enters Pending State
After the student submits, the review is saved but not yet published.
The student sees: "Thank you! Your review will be published shortly."
The review waits for the moderation phase before going live.



PHASE 7: Verification and Moderation

Step 13: System Auto-Stamps the Review with Verified Data
The review record is automatically stamped with:
Student's verified identity (linked to their ID-verified account)
Booking ID (e.g., BK-2024-00187)
Room it refers to
Dates of stay
Timestamp of submission
One-time review token (now marked as used and permanently invalidated)

Step 14: Landlord Is Given a 48-Hour Flag Window
The landlord is notified that a review has been submitted for their room. Within 48 hours, the landlord may flag the review if they believe it violates platform rules, such as:
Contains false personal accusations
Includes hate speech
Was submitted by someone who did not actually stay

Important: The landlord cannot delete the review. They can only flag it for admin review. If no flag is raised within 48 hours, the review auto-publishes.

Step 15: Admin Review (Only If Flagged)
A platform moderator manually checks the flagged review for:
Does the Booking ID confirm the student stayed?
Does the review content appear genuine versus fabricated?
Is the landlord's flag legitimate or retaliatory?

If the review is legitimate, it gets published regardless of the flag. If the review genuinely violates platform rules (not just unflattering), it is removed with a stated reason.



PHASE 8: Review Goes Live

Step 16: Review is Published Publicly
The review now appears on the room listing page with the following information:
Student's first name and last initial (e.g., Juan D.)
Month and year of stay (e.g., Stayed: August 2024)
Verified Tenant badge, automatically applied because the review passed all checks
Star ratings and written review
All photos uploaded by the student
Parent comment, if they submitted one (visible as a secondary perspective)

Step 17: Landlord Can Post a Public Response
The landlord may respond publicly to the review
Future tenants can read both the review and the landlord's response
The landlord's response is permanent and cannot be edited afterward



PHASE 9: Review Reward
To encourage honest and complete feedback from actual occupants, the platform rewards the student reviewer after their review is approved and published.

Step 18: Student Receives a Reward
Student submits review with at least one photo.
System approves and publishes the review.
Student receives the reward:
PHP 30 GCash reward, or
Equivalent platform points

Rewards are only released after a verified, approved review. Incomplete or flagged-and-removed reviews do not qualify.

System Flow Summary

Phase
Actor
Key Action
1
Parent
Register account and link student
1
Student
Create account, upload government ID, get verified
2
Parent
Search, select room, book, and pay reservation
2
System
Generate Booking ID, notify student and landlord
2
Landlord
Confirm booking, tenancy clock starts
3
Student
Confirm move-in with date, room, and boarding house name
4
System
Track active tenancy, review form remains locked
5
System
Mark booking Completed, send one-time review token
6
Student
Validate token, complete form with ratings, written review, and required photo
6
System
Run content checks, save review as Pending
7
System
Auto-stamp review with verified data
7
Landlord
48-hour window to flag (cannot delete)
7
Admin
Review flagged submissions, approve or remove
8
System
Publish review with Verified Tenant badge and photos
8
Landlord
Optional public response (permanent)
9
System
Release PHP 30 GCash reward or platform points to student


