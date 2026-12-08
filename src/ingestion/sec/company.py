import requests
from src.ingestion.sec.ticker import get_CIK

def get_company_info(ticker:str,name:str, email:str):
    HEADERS = {
    "User-Agent": f"{name} {email}",
    "Accept-Encoding": "gzip, deflate"
    }
    cik = get_CIK(ticker=ticker, name=name, email=email)
    cik= cik.zfill(10)
    api_url = f"https://data.sec.gov/submissions/CIK{cik}.json"
    response = requests.get(api_url, headers=HEADERS, timeout=30)
    response.raise_for_status()
    data = response.json()
    return data

def extract_company_info(ticker:str,data: dict):
    company_info = {
        "cik": data.get("cik"),
        "ticker": ticker,
        "entity_type": data.get("entityType"),
        "sic": data.get("sic"),
        "sector": (''.join([i for i in data.get("ownerOrg") if not i.isdigit()])).strip(),
        "state_of_incorporation": data.get("stateOfIncorporation"),
    }
    return company_info