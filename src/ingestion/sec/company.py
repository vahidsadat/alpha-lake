import requests
import time
from requests.adapters import HTTPAdapter
from urllib3.util.retry import Retry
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


def _extract_annual_fillings (records:dict, ticker: str)->list:
    fields = (
        "form",
        "reportDate",
        "filingDate",
        "accessionNumber"
    )

    # Prevent silent data loss caused by zip()
    lengths = [len(records[field]) for field in fields]

    if len(set(lengths)) != 1:
        raise ValueError(f"SEC filing arrays have different lengths: {lengths}")
    annula_filling =[
        {
            "ticker": ticker,
            "period_date": report_date,
            "filing_date": filing_date,
            "accession_number": accession
        }
        for form, report_date, filing_date, accession in zip(
        records["form"],
        records["reportDate"],
        records["filingDate"],
        records["accessionNumber"]
    )
    if form in ("10-K", "10-K/A") and report_date
    ]

    return annula_filling

def _normalize_historic_financial_files(files:list,ticker:str,name:str, email:str):
    HEADERS = {
        "User-Agent": f"{name} {email}",
        "Accept-Encoding": "gzip, deflate"
        }
    retry_strategy = Retry(
        total=3,
        backoff_factor=1,
        status_forcelist=[429,500,502,503,504]
    )

    session = requests.Session()
    session.headers.update(HEADERS),
    adapter = HTTPAdapter(max_retries=retry_strategy)
    session.mount("https://", adapter)
    historical_annula_filling = []

    try:
        for file in files:
            api_url = f"https://data.sec.gov/submissions/{file}"
            response = session.get(api_url, timeout=30)
            response.raise_for_status()
            data = response.json()
            annula_filling = _extract_annual_fillings(data, ticker)
            historical_annula_filling.extend(annula_filling)
            time.sleep(0.2)
    except:
        session.close()
    return historical_annula_filling



def extract_company_info(ticker:str,data: dict,name:str, email:str):
    files = [
        data["filings"]["files"][i].get("name")
        for i in range(len(data["filings"]["files"]))
        ]
    historical_annula_filling = _normalize_historic_financial_files(files,ticker, name, email)
    recent = data["filings"]["recent"]
    recent_annual_filings = _extract_annual_fillings(recent, ticker)
    unique_filings = {
        filing["accession_number"]: filing
        for filing in recent_annual_filings + historical_annula_filling
    }

    annual_filings = sorted(
        unique_filings.values(),
        key=lambda x: x["period_date"],
        reverse=True
    )
    company_info = {
        "cik": data.get("cik"),
        "ticker": ticker,
        "entity_type": data.get("entityType"),
        "sic": data.get("sic"),
        "sector": (''.join([i for i in data.get("ownerOrg","") if not i.isdigit()])).strip(),
        "state_of_incorporation": data.get("stateOfIncorporation"),
        "fiscal_year_end": data.get("fiscalYearEnd"),
        "annual_filings": annual_filings
    }
    return company_info