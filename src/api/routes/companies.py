from datetime import date
from fastapi import APIRouter, HTTPException,Query
from fastapi.concurrency import run_in_threadpool
import json
import logging
from src.ai.tools.financials import get_metrics,get_metrics_for_all_companies



logger = logging.getLogger(__name__)
router = APIRouter()
REPORT_METRICS = ["revenue", "net_profit_margin", "operating_margin",
                   "revenue_growth_yoy","free_cash_flow"]


async def _fetch_report(ticker: str | None, years: list[int] | None = Query(None)) -> dict:
    years = years or list(range(date.today().year - 1, date.today().year + 1))
    try:
        df = await run_in_threadpool(get_metrics, ticker, REPORT_METRICS, years)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception:
        logger.exception("Databricks query failed")
        raise HTTPException(status_code=502, detail="Financial data source unavailable.")

    if df.empty:
        raise HTTPException(status_code=404, detail=f"No data found for {ticker.upper() if ticker else 'all companies'}.")

    df[REPORT_METRICS] = df[REPORT_METRICS].astype(float)
    result = json.loads(
        df.to_json(
            orient="records",
            date_format="iso"
        )
    )
    return result

@router.get("/v1/companies/{ticker}")
async def get_company_financial(ticker, years: list[int] | None = Query(None)):
        return {"ticker": ticker.upper(), "result": await _fetch_report(ticker, years)}

@router.get("/v1/companies")
async def get_company_financial(years: list[int] | None = Query(None)):
        return {"result": await _fetch_report(None, years)}