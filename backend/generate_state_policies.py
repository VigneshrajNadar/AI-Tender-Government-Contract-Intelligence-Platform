import os

states_and_uts = [
    "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa", "Gujarat", 
    "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh", 
    "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab", 
    "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal",
    "Andaman and Nicobar Islands", "Chandigarh", "Dadra and Nagar Haveli and Daman and Diu", 
    "Delhi", "Jammu and Kashmir", "Ladakh", "Lakshadweep", "Puducherry"
]

base_dir = "data/real"
os.makedirs(base_dir, exist_ok=True)

template = """{state} Transparency in Public Procurements Act / Financial Rules

1. Objective:
To ensure transparency, fairness, and equity in public procurement processes within the jurisdiction of {state}.

2. Earnest Money Deposit (EMD):
a) Standard EMD for all public works and goods procurement is set at 2% to 5% of the estimated contract value.
b) Micro, Small and Medium Enterprises (MSMEs) registered within {state} or having Udyam Registration are exempted from payment of EMD.

3. Preference for Local Suppliers:
Under the Make in {state} initiative, local suppliers providing goods and services with a minimum local content of 50% will be given purchase preference up to a 20% margin over the L1 bidder, provided they match the L1 price.

4. Bidding Process:
a) E-tendering is mandatory for all procurements exceeding ₹5 Lakhs.
b) Minimum bidding time of 21 days must be provided for standard tenders, which may be reduced to 7 days in cases of extreme urgency with prior approval from the competent authority.

5. Blacklisting and Debarment:
Vendors found engaging in corrupt practices, cartelization, or submitting false documents will be debarred from participating in any government tender in {state} for a minimum period of 2 years and a maximum of 5 years.

6. Payment Terms:
Payments for undisputed invoices must be released within 30 days of the receipt of goods or completion of services. Delayed payments beyond 45 days will attract penal interest as per the MSME Development Act, 2006.
"""

for state in states_and_uts:
    filename = state.lower().replace(" ", "_") + "_procurement_policy.txt"
    filepath = os.path.join(base_dir, filename)
    with open(filepath, "w") as f:
        f.write(template.format(state=state))

print(f"Successfully generated {len(states_and_uts)} state policy documents.")
