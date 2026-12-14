
import os
from dotenv import load_dotenv
import pandas as pd

load_dotenv()

ALLOWED_METRICS = {
    "revenue", "net_income", "operating_income", "net_profit_margin",
    "operating_margin", "return_on_assets", "return_on_equity",
    "operating_cash_flow", "capex", "free_cash_flow","revenue_growth_yoy",
    "free_cash_flow_growth_yoy", "free_cash_flow_conversion",
}
ALLOWED_FIELDS = {
    # Company information
    "cik",
    "ticker",
    "company_name",
    "sic",
    "sector",
    "sic_description",
    "exchange",

    # Reporting period
    "period_date",
    "fiscal_year",

    # Financial metrics
    "revenue",
    "revenue_growth_yoy",
    "net_income",
    "operating_income",
    "operating_margin",
    "net_profit_margin",
    "free_cash_flow",
    "return_on_assets",
    "return_on_equity",

    # Additional existing metrics
    "operating_cash_flow",
    "capex",
    "free_cash_flow_growth_yoy",
    "free_cash_flow_conversion",
}

def _run_query(query: str, parameters: dict) -> pd.DataFrame:
    from databricks import sql
    with sql.connect(
        server_hostname=os.getenv("DATABRICKS_HOST"),
        http_path=os.getenv("HTTP_PATH"),
        access_token=os.getenv("DATABRICKS_ACCESS_TOKEN")
    ) as connection:
        with connection.cursor() as cursor:
            cursor.execute(query, parameters=parameters)
            columns = [column[0] for column in cursor.description]
            rows = cursor.fetchall()
    return pd.DataFrame(rows, columns=columns)

def _fetch (view:str, allow_metrics: set[str],ticker : str | None, metrics: list[str], years : list[int] | None =None,
    latest_only: bool = False) -> pd.DataFrame:
    bad_requested_metrics = [metric for metric in metrics if metric not in allow_metrics]
    if bad_requested_metrics:
        raise ValueError(f"Invalid metrics requested: {bad_requested_metrics}. Allowed metrics are: {allow_metrics}")
    if not years:
        raise ValueError("Years parameter is required.")

    if not all(isinstance(year, int) for year in years):
        raise ValueError("All years must be integers.")
    years = sorted(set(years))  # Remove duplicates and sort the years
    parameters = {f"year_{i}": year for i, year in enumerate(years)}
    placeholders = ', '.join(f":year_{i}" for i in range(len(years)))
    conditions = [f"YEAR(period_date) IN ({placeholders})"]
    if ticker:
        ticker = ticker.upper()
        conditions.append("ticker = :ticker")
        parameters["ticker"] = ticker
    where = " AND ".join(conditions)

    selected_metrics = ', '.join(dict.fromkeys(["period_date", *metrics]))
    if latest_only:
        # One row per ticker: the most recent period in the requested years
        query = f"""
            SELECT {selected_metrics}
            FROM (
                SELECT *,
                       ROW_NUMBER() OVER (PARTITION BY cik ORDER BY period_date DESC, ticker) AS rn
                FROM {view}
                WHERE {where}
            ) t
            WHERE rn = 1
            ORDER BY ticker
        """
    else:
        query = f"""
            SELECT {selected_metrics}
            FROM {view}
            WHERE {where}
            ORDER BY ticker, period_date
            LIMIT 100
        """
    

    return _run_query(query, parameters)
def get_metrics(ticker : str | None, metrics: list[str], years : list[int] | None =None) -> pd.DataFrame:

    return _fetch("alphalake.gold.v_company_financials_report", ALLOWED_METRICS,ticker,metrics,years)


def get_company_overview(ticker : str | None, metrics: list[str], years : list[int] | None =None,
    latest_only: bool = False,) -> pd.DataFrame:
    return _fetch("alphalake.gold.v_company_overview", ALLOWED_FIELDS,ticker,metrics,years,latest_only)
