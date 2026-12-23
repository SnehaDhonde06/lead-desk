Incidents and Bug Fixes
During development and testing, I identified several issues affecting lead management, dashboard counts, performance, access control, and data handling. Below are the problems I investigated and the fixes implemented.
1. Late-Night Leads Missing from Summary
Issue: Leads submitted between midnight and early morning were not appearing in the daily summary.
Root Cause: AWS Lambda uses UTC time by default, which caused the reporting time window to be calculated incorrectly for Indian Standard Time (IST).
Fix Implemented: Updated the reporting window to include the IST offset (+05:30), ensuring that late-night submissions are included in the correct day's summary.
2. Today's Lead Count Resetting to Zero
Issue: The dashboard's "Leads Today" count sometimes showed zero after the server restarted.
Root Cause: The lead count was maintained in server memory. Since Lambda can run multiple separate instances, the count was not shared between them and could be lost when an instance stopped.
Fix Implemented: Changed the counting logic to fetch the number of leads directly from the database using the current IST date.
3. Slow Lead Listing
Issue: Loading the leads list became inefficient when the number of leads increased.
Root Cause: The API was executing two additional database queries for every lead, resulting in many unnecessary database requests.
Fix Implemented: Replaced the repeated queries with a single joined database query and added an index on notes.lead_id to improve query performance.
4. Managers Could Access Other Teams' Leads
Issue: Managers were able to view leads belonging to other teams.
Root Cause: Manager permissions were not properly restricted. The lead detail and note-related routes were also missing the required team-level permission checks.
Fix Implemented: Added team-based access restrictions across all lead-related routes, including viewing lead details and managing notes.
Additional Testing Finding: During testing, I found that the note route was still accessible without proper permission checks even after the initial fix. I corrected the missing authorization check to ensure that managers can only access notes belonging to their own team's leads.
5. Notes Missing After Database Migration
Issue: Existing lead notes were not available after running the database migration.
Root Cause: Migration 003 used an IS NOT NULL condition on a newly introduced column. Since the column initially contained NULL values, the existing notes were not copied.
Fix Implemented: Created a new migration (005) to backfill the missing notes without modifying the previously applied migration. Also corrected the seed script.
6. Duplicate Leads and Emails
Issue: Quickly clicking the Send button multiple times could create duplicate leads and send duplicate emails.
Root Cause: The frontend generated a submission_id, but the backend did not validate it to prevent repeated submissions.
Fix Implemented:

* Added a unique database index for submission_id.
* Changed the process to save the lead before attempting to send the email.
* Disabled the Send button during submission to prevent repeated clicks.

Known Limitation: Previously created duplicate records have not been removed. Also, if email delivery fails after the lead is saved, retrying the same submission will not automatically send the email again.


Additional Security and Testing Observations
The following issues were identified during the review but have not yet been fixed:

1. User Authentication: The x-user-id request header can be modified by a user. Proper authentication and server-side identity verification are required.
2. Internal Digest API: The /api/internal/digest endpoint is publicly accessible and exposes lead names and email addresses. It needs appropriate authentication and access restrictions.
3. Node.js Test Compatibility: The test command initially failed while running on Node.js 26. I investigated the issue and updated the test script in package.json to resolve the problem.

