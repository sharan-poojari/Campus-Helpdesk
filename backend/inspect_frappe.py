
import os
import requests
from dotenv import load_dotenv

load_dotenv()

base_url = os.getenv("FRAPPE_BASE_URL")
api_key = os.getenv("FRAPPE_API_KEY")
api_secret = os.getenv("FRAPPE_API_SECRET")

headers = {
    "Authorization": f"token {api_key}:{api_secret}"
}


def inspect_doctype(doctype):
    response = requests.get(
        f"{base_url}/api/method/frappe.desk.form.load.getdoctype",
        headers=headers,
        params={
            "doctype": doctype,
            "with_parent": 1
        },
        timeout=15
    )

    if not response.ok:
        print("Error:", response.status_code, response.text)
        return

    result = response.json()

    print(f"\n--- {doctype} Fields ---")

    for doc in result.get("docs", []):
        for field in doc.get("fields", []):
            print({
                "fieldname": field.get("fieldname"),
                "label": field.get("label"),
                "fieldtype": field.get("fieldtype"),
                "options": field.get("options"),
                "reqd": field.get("reqd")
            })


def inspect_records(doctype):
    response = requests.get(
        f"{base_url}/api/resource/{doctype}",
        headers=headers,
        params={
            "fields": '["name"]',
            "limit_page_length": 100
        },
        timeout=15
    )

    if not response.ok:
        print(f"\n{doctype} Error:", response.status_code)
        print(response.text)
        return

    print(f"\n--- {doctype} Records ---")

    for record in response.json()["data"]:
        print(record["name"])


inspect_records("HD Ticket Type")
inspect_records("HD Ticket Status")
inspect_doctype("HD Ticket")
