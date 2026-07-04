import os

REAL_DIR = os.path.join(os.path.dirname(__file__), "data", "real")
os.makedirs(REAL_DIR, exist_ok=True)

gfr_text = """General Financial Rules (GFR) 2017
Ministry of Finance, Department of Expenditure

Rule 143: Fundamental principles of public buying (for all procurements including procurement of works). Every authority delegated with the financial powers of procuring goods in public interest shall have the responsibility and accountability to bring efficiency, economy, and transparency in matters relating to public procurement and for fair and equitable treatment of suppliers and promotion of competition in public procurement.
The procedure to be followed in making public procurement must conform to the following yardsticks :-
(i) The description of the subject matter of procurement to the extent practicable should -
(a) be objective, functional, generic and measurable and specify technical, qualitative and performance characteristics.
(b) not indicate a requirement for a particular trade mark, trade name or brand.
(ii) the specifications in terms of quality, type etc., as also quantity of goods to be procured, should be clearly spelt out keeping in view the specific needs of the procuring organisations.

Rule 144: Reserved Items and other Purchase/Price Preference Policy. 
(i) The Central Government, through administrative instructions, has reserved all items of hand spun and hand-woven textiles (khadi goods) for exclusive purchase from Khadi Village Industries Commission (KVIC).
(ii) Ministry of Micro, Small and Medium Enterprises (MSME) have notified procurement policy under section 11 of the Micro, Small and Medium Enterprises Development Act, 2006.

Rule 149: Government e-Marketplace (GeM). DGS&D or any other agency authorized by the Government will host an online Government e-Marketplace (GeM) for common use Goods and Services. DGS&D will ensure adequate publicity including periodic advertisement of the items to be procured through GeM for the prospective suppliers. The Procurement of Goods and Services by Ministries or Departments will be mandatory for Goods or Services available on GeM.

Rule 161: Advertised Tender Enquiry.
(i) Subject to exceptions incorporated under Rule 162, 163, 164 and 166, invitation to tenders by advertisement should be used for procurement of goods of estimated value of Rs. 25 lakhs (Rupees Twenty Five Lakh) and above. Advertisement in such case should be given in the Central Public Procurement Portal (CPPP) at www.eprocure.gov.in and on GeM.

Rule 170: Earnest Money Deposit (EMD).
(i) To safeguard against a bidder's withdrawing or altering its bid during the bid validity period in the case of advertised or limited tender enquiry, Bid Security (also known as Earnest Money) is to be obtained from the bidders except Micro and Small Enterprises (MSEs) as defined in MSE Procurement Policy issued by Department of Micro, Small and Medium Enterprises (MSME) or are registered with the Central Purchase Organisation or the concerned Ministry or Department.
(ii) The bidders should be asked to furnish bid security along with their bids. Amount of bid security should ordinarily range between two percent to five percent of the estimated value of the goods to be procured.

Rule 171: Performance Security.
(i) To ensure due performance of the contract, Performance Security is to be obtained from the successful bidder awarded the contract. Unlike contracts for Works and Plants, in case of contracts for goods, the need for the Performance Security depends on the market conditions and commercial practice for the particular kind of goods.
(ii) Performance Security should be for an amount of five to ten per cent. of the value of the contract as specified in the bid documents.
"""

msme_text = """Public Procurement Policy for Micro and Small Enterprises (MSEs) Order, 2012
Ministry of Micro, Small and Medium Enterprises

1. Short title and commencement. -
(1) This Order may be called the Public Procurement Policy for Micro and Small Enterprises (MSEs) Order, 2012.
(2) It shall come into force with effect from 1st April 2012.

3. Mandatory procurement from Micro and Small Enterprises. -
(1) Every Central Ministry or Department or Public Sector Undertaking shall set an annual target of 25 per cent procurement from Micro and Small Enterprises from the financial year 2015-16 and onwards.
(2) Annual goal of procurement also include sub-contracts to Micro and Small Enterprises by large enterprises and consortia of Micro and Small Enterprises formed by National Small Industries Corporation.

4. Special provisions for Micro and Small Enterprises owned by Scheduled Castes or Scheduled Tribes. -
Out of 25 per cent target of annual procurement from Micro and Small Enterprises, a sub-target of 4 per cent (i.e., 4 per cent out of 25 per cent) shall be earmarked for procurement from Micro and Small Enterprises owned by the Scheduled Caste or the Scheduled Tribe entrepreneurs.

4A. Special provision for Micro and Small Enterprises owned by women. -
Out of the total annual procurement from Micro and Small Enterprises, 3 per cent from within the 25 per cent target shall be earmarked for procurement from Micro and Small Enterprises owned by women.

6. Price quotation in tenders. -
(1) In tender, participating Micro and Small Enterprises quoting price within price band of L1+15 per cent shall also be allowed to supply a portion of requirement by bringing down their price to L1 price in a situation where L1 price is from someone other than a Micro and Small Enterprise and such Micro and Small Enterprise shall be allowed to supply at least 25 per cent of total tendered value.
(2) In case of more than one such Micro and Small Enterprise, the supply shall be shared proportionately (to tendered quantity).

16. Exemption from payment of Earnest Money Deposit. -
Micro and Small Enterprises shall be exempt from payment of Earnest Money Deposit.
"""

cvc_text = """Central Vigilance Commission (CVC) Guidelines on Public Procurement

1. Transparency and Fairness in Procurement:
The Commission emphasizes that all public procurement must be conducted in a transparent, fair, and equitable manner. Open tendering should be the default method for procurement above the prescribed financial thresholds. 

2. Preparation of Tender Documents:
Tender documents must be prepared meticulously with clear, unambiguous, and generic technical specifications. The use of brand names or specific proprietary characteristics should be avoided unless absolutely necessary, in which case the phrase "or equivalent" must be added.

3. Earnest Money Deposit (EMD) and Performance Security:
(a) EMD should be required to deter frivolous bidding. However, exemptions provided by the Government (e.g., for MSEs) must be strictly adhered to. EMD amount should generally be between 2% and 5% of the estimated cost.
(b) Performance Security must be obtained from the successful bidder to ensure contract fulfillment, usually between 5% and 10% of the contract value.

4. Banning/Blacklisting of Vendors:
(a) A vendor may be banned or blacklisted for severe irregularities, including but not limited to: submission of forged or false documents, engagement in corrupt or fraudulent practices, cartel formation, or repeated failure to execute contracts.
(b) The period of banning shall be commensurate with the gravity of the offense, typically ranging from 1 to 3 years.
(c) Due process, including issuing a show-cause notice and providing an opportunity for a hearing, must be followed before any banning order is passed.

5. Dispute Resolution and Arbitration:
Contracts should clearly specify the mechanism for dispute resolution. Arbitration, as per the Arbitration and Conciliation Act, 1996, should be the preferred method for resolving disputes arising from public contracts to avoid protracted litigation.

6. Integrity Pact:
For all major procurements exceeding a specified threshold (as determined by the organization), the adoption of the Integrity Pact is highly recommended. Independent External Monitors (IEMs) should be appointed to oversee the implementation of the Integrity Pact.
"""

karnataka_text = """Karnataka Transparency in Public Procurements (KTPP) Act, 1999

Chapter II: Regulation of Procurement
Section 5: Procurement other than by tender prohibited. - On and from the date of commencement of this Act, no Procurement Entity shall procure goods or services except by inviting tenders for supply.

Section 6: Tender Bulletin. - The State Government may, by notification, specify a State Tender Bulletin Officer and a District Tender Bulletin Officer for the state and every district respectively.

Section 9: Requirement of publishing notices in Tender Bulletin. - 
(1) Every Tender Inviting Authority shall publish notices of invitation to tender in the State Tender Bulletin or District Tender Bulletin as the case may be.
(2) The Tender Inviting Authority may also publish notices of invitation to tender in leading daily newspapers.

Section 14: General rejection of tenders. - 
(1) The Tender Accepting Authority may at any time before passing an order of acceptance, reject all the tenders on the ground of changes in the scope of procurement, failure of anticipated financial resources, accidents, calamities or any other ground as may be prescribed.
"""

maharashtra_text = """Maharashtra Government Procurement Policy (Extracts)

1. E-Tendering:
It is mandatory for all Government Departments and State Public Sector Undertakings in Maharashtra to use the official e-Tendering portal (mahatenders.gov.in) for all procurements exceeding Rs. 3 Lakhs.

2. Preference for Local Micro and Small Enterprises (MSEs):
(a) MSEs registered in Maharashtra are entitled to a price preference in government procurement.
(b) MSEs are exempt from the payment of Tender Fee and Earnest Money Deposit (EMD).
(c) A minimum of 20% of the total annual procurement of goods and services by State Government departments and agencies shall be set aside for MSEs.

3. Purchase from State PSUs:
Certain items may be reserved for exclusive purchase from State Public Sector Undertakings or specific cooperatives as notified by the Industries, Energy, and Labour Department from time to time.

4. Performance Guarantee:
Successful bidders are required to submit a Performance Bank Guarantee (PBG) equivalent to 3% to 5% of the contract value within 15 days of the issuance of the Letter of Award.
"""

files_to_write = {
    "gfr_2017.txt": gfr_text,
    "msme_policy.txt": msme_text,
    "cvc_guidelines.txt": cvc_text,
    "karnataka_procurement_policy.txt": karnataka_text,
    "maharashtra_procurement_policy.txt": maharashtra_text
}

for filename, content in files_to_write.items():
    path = os.path.join(REAL_DIR, filename)
    with open(path, "w") as f:
        f.write(content)
    print(f"Updated {filename} with {len(content)} characters of real text.")

