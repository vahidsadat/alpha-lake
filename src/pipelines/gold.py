from pyspark.sql import DataFrame
from ..transformations.gold.fundamentals import annual_derived_metrics
from ..transformations.gold.cash_flow import annual_cash_flow_metrics
from ..transformations.gold.cash_flow_quality import cash_flow_quality
from ..transformations.gold.growth import annual_growth_metrics
from ..transformations.gold.rolling import rolling_metrics
from ..transformations.gold.metrics import annual_metrics
from ..storage.gold import write_company_financials , write_cash_flow_quality_metrics, write_growth_metrics, write_rolling_metrics
from ..transformations.gold.calenders import fiscal_year_map,build_annual_calender
from ..quality.gold import validate_gold
from pyspark.sql import functions as F

def run_gold(silver_df: DataFrame, destination: str):
    gold_df = annual_metrics(silver_df,destination)
    fiscal_year_map_df = build_annual_calender(silver_df)
    gold_df = gold_df.join(
            fiscal_year_map_df, ["ticker","period_date"], "left"
        )
    valid_gold_df, invalid_gold_df = validate_gold(gold_df)
    print("Gold data quality checks passed.")
    total = gold_df.count()
    valid = valid_gold_df.count()
    rejected = invalid_gold_df.count()

    print(f"Gold validation: {total} records")
    print(f"Valid: {valid}")
    print(f"Rejected: {rejected}")
    print(f"Rejection rate: {rejected / total:.1%}")
    write_company_financials(valid_gold_df, destination)
    jnj_annual = silver_df.filter(
    (F.col("ticker") == "JNJ")
    & (F.col("filing_form") == "10-K")
    & (F.col("unit") == "USD")
    & (F.col("concept").isin(
        "Revenues",
        "SalesRevenueNet",
        "RevenueFromContractWithCustomerExcludingAssessedTax"
    ))
    & F.date_diff(
        F.col("period_end_date"),
        F.col("period_start_date")
    ).between(350, 380)
)

    jnj_annual.select(
        "concept",
        "period_start_date",
        "period_end_date",
        "fiscal_year",
        "filing_date",
        "reporting_frame",
        "inferred_fiscal_year"
    ).distinct().orderBy(
        "period_end_date",
        "filing_date"
    ).show(100, truncate=False)
    cash_flow_quality_df = cash_flow_quality(valid_gold_df)
    growth_metrics_df =  annual_growth_metrics(valid_gold_df)
    rolling_metrics_df = rolling_metrics(valid_gold_df)
    write_cash_flow_quality_metrics(cash_flow_quality_df, destination)
    write_growth_metrics(growth_metrics_df,destination)
    write_rolling_metrics(rolling_metrics_df,destination)