from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Dict, Any

router = APIRouter(prefix="/api/competitors", tags=["competitors"])

@router.get("/{company_name}")
async def get_competitor_analysis(company_name: str):
    # Mock rich data matching TenderKart UI
    return {
        "name": company_name,
        "insights": {
            "top_organisations": [
                {"name": "National High Speed Rail Corporation Limited", "value": 20164.7, "percentage": 6.0},
                {"name": "NHSRCL - JICA Tenders", "value": 20164.7, "percentage": 6.0},
                {"name": "Mumbai Metropolitan Region Development Authority", "value": 14001.7, "percentage": 4.1},
                {"name": "Chennai Metro Rail Limited", "value": 9041.7, "percentage": 2.7},
                {"name": "Contract Management Department - CMRL", "value": 8268.4, "percentage": 2.4},
                {"name": "+ 476 others", "value": 265854.5, "percentage": 78.8}
            ],
            "operating_states": [
                {"state": "Maharashtra", "value": 28511.7, "percentage": 17.8},
                {"state": "Delhi", "value": 28415.7, "percentage": 17.7},
                {"state": "Madhya Pradesh", "value": 21566.7, "percentage": 13.4},
                {"state": "Tamil Nadu", "value": 12458.0, "percentage": 7.8},
                {"state": "Uttar Pradesh", "value": 12401.5, "percentage": 7.7},
                {"state": "Rajasthan", "value": 10137.4, "percentage": 6.3}
            ]
        },
        "history": {
            "stats": {
                "all": 3462,
                "awarded": 1445,
                "lost": 626,
                "tech_rejected": 103,
                "pending": 921,
                "cancelled": 367
            },
            "tenders": [
                {
                    "org_chain": "CE Megalift Projects Bhubaneswar",
                    "state": "Odisha",
                    "status_badge": "Cancelled",
                    "department": "Civil Works",
                    "title": "EXECUTION OF 4 NOS. LIS WITH INTAKE POINTS ON SURUBALI JORE...",
                    "location": "Sonepur, Odisha",
                    "date": "22 Jun 2026",
                    "est_cost": "193.1 Cr",
                    "l1": "Not applicable",
                    "company_status": "Tender cancelled"
                },
                {
                    "org_chain": "Northern Coalfields Limited",
                    "state": "Coal India",
                    "status_badge": "AOC",
                    "department": "Excavation Department Work",
                    "title": "Annual maintenance contract for 2 nos. Air Conditioner fitted at PC 2000...",
                    "location": "Bina Project NCL",
                    "date": "22 Jun 2026",
                    "est_cost": "1.4 L",
                    "l1": "Larsen and Toubro Limited\n₹1.3 L\n6.8% below estimated price",
                    "company_status": "Larsen and Toubro Limited\n₹1.3 L\n6.8% below estimated price"
                },
                {
                    "org_chain": "Northern Coalfields Limited",
                    "state": "Coal India",
                    "status_badge": "AOC",
                    "department": "Excavation Department Work",
                    "title": "Annual Maintenance Contract of Cabin AC of Komatsu make Payloader...",
                    "location": "OFFICE OF GM BLOCK-B",
                    "date": "21 Jun 2026",
                    "est_cost": "77,880",
                    "l1": "Larsen and Toubro Limited\n₹85,668\n10.0% above estimated price",
                    "company_status": "Larsen and Toubro Limited\n₹85,668\n10.0% above estimated price"
                },
                {
                    "org_chain": "RRVUN - CMD",
                    "state": "Rajasthan",
                    "status_badge": "Technical BO",
                    "department": "Mechanical Engineering Items",
                    "title": "Requirement of complete Rotor Assembly for LnT make Ring Granulators...",
                    "location": "STPS-SC, Suratgarh",
                    "date": "19 Jun 2026",
                    "est_cost": "64.8 L",
                    "l1": "No result yet",
                    "company_status": "Bid placed"
                }
            ]
        }
    }
