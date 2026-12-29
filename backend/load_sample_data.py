
import requests

API_URL = "http://127.0.0.1:8001"

sample_tickets = [
    {
        "title": "Sample: College Portal Login Issue",
        "description": "Unable to log in to the college student portal.",
        "category": "Bug",
        "requester_email": "student1@example.com"
    },
    {
        "title": "Sample: WiFi Connection Problem",
        "description": "Campus WiFi keeps disconnecting in the library.",
        "category": "Incident",
        "requester_email": "student2@example.com"
    },
    {
        "title": "Sample: Software Installation Request",
        "description": "Requesting help with installing required academic software.",
        "category": "Question",
        "requester_email": "student3@example.com"
    },
    {
        "title": "Sample: Learning Portal Error",
        "description": "The learning portal displays an error when opening course materials.",
        "category": "Bug",
        "requester_email": "student4@example.com"
    },
    {
        "title": "Sample: Printer Not Working",
        "description": "The computer lab printer is not responding to print requests.",
        "category": "Incident",
        "requester_email": "staff@example.com"
    }
]


def load_sample_tickets():
    try:
        response = requests.get(
            f"{API_URL}/api/tickets",
            timeout=15
        )

        response.raise_for_status()

        existing_tickets = response.json().get("tickets", [])

        existing_titles = {
            ticket.get("title")
            for ticket in existing_tickets
        }

        created_count = 0
        skipped_count = 0

        for ticket in sample_tickets:

            if ticket["title"] in existing_titles:
                print(f"Skipped: {ticket['title']}")
                skipped_count += 1
                continue

            response = requests.post(
                f"{API_URL}/api/tickets",
                json=ticket,
                timeout=15
            )

            if response.ok:
                data = response.json()

                print(
                    f"Created: {ticket['title']} "
                    f"(ID: {data['ticket']['id']})"
                )

                created_count += 1
            else:
                print(
                    f"Failed: {ticket['title']} "
                    f"- {response.text}"
                )

        print("\nSample data loading completed.")
        print(f"Created: {created_count}")
        print(f"Skipped: {skipped_count}")

    except requests.RequestException as error:
        print(f"Could not connect to Campus Helpdesk API: {error}")


if __name__ == "__main__":
    load_sample_tickets()
