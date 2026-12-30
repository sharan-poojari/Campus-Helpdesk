# AI Usage Documentation

AI tools were used as supporting resources during the development of Campus Helpdesk, mainly for technical guidance, debugging, and planning. The developer reviewed suggestions, made implementation decisions, integrated the functionality, and verified the results.

## Example 1: Programming Task — Ticket Status Workflow and History Management

### Representative Prompt

"Help me implement a ticket status workflow in FastAPI integrated with Frappe Helpdesk. Allow only Open to In Progress and In Progress to Resolved transitions. Require a resolution note before resolving. Also retrieve ticket status history from Frappe Version records and ensure failed updates do not create incorrect history."

### Why This Was Challenging

This feature involved multiple parts working together:
- Validating allowed status transitions in Python.
- Requiring resolution details before resolving a ticket.
- Updating the Frappe HD Ticket document.
- Retrieving status changes from Frappe Version records.
- Displaying timestamps, users, and resolution notes.
- Handling failed update requests without creating a false successful transition.

### Accepted

AI guidance on validation logic, Frappe REST API integration, Version record retrieval and debugging.

### Changed / Rejected

I kept Frappe as the only store for tickets and history. I used Frappe's Version records instead of a separate history system, and update status and resolution details in a single request.

### Verification

I tested both valid transitions, rejection of an invalid transition and of a blank resolution note, history timestamps, the saved resolution details, and a simulated failed update.

### Code

`backend/main.py`: `update_ticket_status()` and `get_ticket_history()`

## Example 2: Non-Programming Task — Requirement Check and Setup Documentation

### Representative Prompt

"Conduct a requirements review of my Campus Helpdesk application, including the source code, README.md and AI_USAGE.md, against the assignment brief. Identify which requirements are fully met, partially met or missing, highlight any risks to reproducing the setup, and recommend fixes in order of priority."

### Accepted

The AI pointed out that the README did not explain how to configure "In Progress" and had no step-by-step verification checklist. I added both.

### Changed / Rejected

The AI suggested a Python script to create the "In Progress" status. I rejected it and documented the manual steps in the README instead, to avoid adding code that the assignment does not need.

### Verification

I checked the steps in Frappe and followed the README checklist. See `README.md`, Step 4 and section 9.

## Developer Responsibility

The developer was responsible for implementation, integration, technical decisions, and testing. AI suggestions were reviewed and adapted where appropriate rather than accepted automatically.