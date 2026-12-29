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

### How AI Assisted

AI provided technical guidance for validation logic, Frappe REST API integration, Version record retrieval, and debugging.

### Developer Decisions

- Used Frappe as the source of truth for ticket data.
- Used existing Frappe Version tracking instead of creating a separate history system.
- Updated status and resolution details together in one Frappe document update.
- Rejected invalid status transitions in the Python backend.

### Verification

The developer tested the following:
- Open to In Progress.
- In Progress to Resolved.
- Invalid status transition rejection.
- Resolution without a note.
- Resolution with a valid note.
- History retrieval and timestamps.
- Resolution details saved in Frappe.
- Failed update simulation, verifying that the ticket remained unchanged and no successful history entry was created.

## Example 2: Non-Programming Task — Assignment Planning and Scope Decisions

### Representative Prompt

"Help me organize the Campus Helpdesk assignment into development and testing tasks. Follow the assignment requirements, prioritize implementation, and avoid unnecessary features."

### How AI Assisted

AI helped organize the development sequence, testing checklist, and documentation structure.

### Developer Decisions

- Prioritized required functionality over additional features.
- Completed implementation and testing before preparing final documentation.
- Excluded out-of-scope features such as login, email notifications, SLA configuration, and public deployment.

### Verification

The developer checked the implemented features against the assignment requirements and manually tested the application through the React interface, FastAPI Swagger documentation, and Frappe Helpdesk.

## Developer Responsibility

The developer was responsible for implementation, integration, technical decisions, and testing. AI suggestions were reviewed and adapted where appropriate rather than accepted automatically.