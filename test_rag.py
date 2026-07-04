import asyncio
from fastapi.testclient import TestClient
from backend.main import app

client = TestClient(app)

def test_rag_eligibility():
    print("--- Testing RAG Eligibility ---")
    response = client.post(
        "/api/ai/eligibility",
        json={
            "tender_id": "GEM-2023-1",
            "company_profile": {
                "company_name": "TestCorp",
                "sector": "IT",
                "annual_turnover": 10,
                "years_experience": 3,
                "certifications": ["ISO 9001"]
            }
        }
    )
    print(f"Status Code: {response.status_code}")
    if response.status_code == 200:
        print(response.json())
    else:
        print(response.text)

def test_contract_risk():
    print("\n--- Testing RAG Contract Risk ---")
    response = client.post(
        "/api/advanced/contract-risk",
        json={
            "tender_id": "GEM-2023-1"
        }
    )
    print(f"Status Code: {response.status_code}")
    if response.status_code == 200:
        print(response.json())
    else:
        print(response.text)

if __name__ == "__main__":
    # Wait, the endpoints require the DB which has seed data.
    # We can just hit it.
    test_rag_eligibility()
    test_contract_risk()
