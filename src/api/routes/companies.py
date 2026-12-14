from datetime import date
from fastapi import APIRouter, HTTPException,Query
from fastapi.concurrency import run_in_threadpool
import json
import logging
import pandas as pd
from src.ai.tools.financials import get_metrics,get_company_overview
from src.db.connection import PostgresClient
from src.db.companies import CompanyRepository 
import asyncio


logger = logging.getLogger(__name__)
router = APIRouter()




def get_psql_client():
    return PostgresClient()


client = get_psql_client()
companies = CompanyRepository(client)

NUMERIC_METRICS = [
    "revenue",
    "revenue_growth_yoy",
    "operating_margin",
    "net_profit_margin",
    "free_cash_flow",
]
TEXT_FIELDS = [
     "cik",
    "sector"
    ]
REPORT_METRICS = [*TEXT_FIELDS,*NUMERIC_METRICS]

def _one_per_company(df:pd.DataFrame)->pd.DataFrame:
     return (
          df.assign(_pref=df["ticker"].str.contains("-"), _len=df["ticker"].str.len())
          .sort_values(["cik","_pref","_len","ticker"])
          .drop_duplicates("cik")
          .drop(columns=["_pref","_len"])
     )
async def _fetch_report(ticker: str | None, years: list[int] | None = Query(None)) -> dict:
    years = years or list(range(date.today().year - 1, date.today().year + 1))
    try:
        df = await run_in_threadpool(get_company_overview, ticker, REPORT_METRICS, years,True)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception:
        logger.exception("Databricks query failed")
        raise HTTPException(status_code=502, detail="Financial data source unavailable.")

    if df.empty:
        raise HTTPException(status_code=404, detail=f"No data found for {ticker.upper() if ticker else 'all companies'}.")

    df[NUMERIC_METRICS] = df[NUMERIC_METRICS].astype(float)
    
    return df

async def _fetch_companies_info()->pd.DataFrame:
     return pd.DataFrame.from_records(companies.get_companies())

async def _merge_reports(ticker: str | None, years: list[int] | None = Query(None)):
    report_df, info_df = await asyncio.gather(_fetch_report(ticker,years),_fetch_companies_info())
    for d in (report_df, info_df):
        d["cik"] = d["cik"].astype(str).str.strip().str.zfill(10)

    if ticker:
         info_df = info_df[info_df["ticker"] == ticker.upper()]
    else:
        info_df = _one_per_company(info_df)
    df = pd.DataFrame.merge(report_df, info_df,on="cik",how="inner")
    result = json.loads(
            df.to_json(
                orient="records",
                date_format="iso"
            )
        )
    return result

@router.get("/v1/companies/{ticker}")
async def get_company_financial(ticker, years: list[int] | None = Query(None)):
        return {"ticker": ticker.upper(), "result": await _merge_reports(ticker,years)}

@router.get("/v1/companies")
async def get_company_financial(years: list[int] | None = Query(None)):
        return {"result": await _merge_reports(None, years)}