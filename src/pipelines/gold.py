from pyspark.sql import DataFrame
from ..transformations.gold.fundamentals import annual_derived_metrics
from ..transformations.gold.cash_flow import annual_cash_flow_metrics
from ..transformations.gold.cash_flow_quality import cash_flow_quality
from ..transformations.gold.growth import annual_growth_metrics
from ..transformations.gold.rolling import rolling_metrics
from ..transformations.gold.metrics import annual_metrics
from ..storage.gold import write_company_financials , write_cash_flow_quality_metrics, write_growth_metrics, write_rolling_metrics
from ..transformations.gold.calenders import build_annual_calender
from ..quality.gold import validate_gold
from pyspark.sql import functions as F

def run_gold(silver_df: DataFrame, destination: str):
    annual_df = annual_metrics(silver_df,destination)
    fiscal_year_map_df = (
    silver_df
    .select(
        "ticker",
        F.to_date("fiscal_year_end_date").alias("period_date")
    )
    .filter(F.col("period_date").isNotNull())
    .distinct()
    .withColumn(
        "mapped_fiscal_year",
        F.year("period_date")
    )
)

    gold_df = (
    annual_df.alias("a")
    .join(
        fiscal_year_map_df.alias("c"),
        on=["ticker", "period_date"],
        how="left"
    )
    .drop("fiscal_year")
    .withColumnRenamed(
        "mapped_fiscal_year",
        "fiscal_year"
    )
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
    invalid_gold_df.select(
    "ticker",
    "fiscal_year",
    "period_date",
    "revenue",
    "net_income",
    "assets",
    "equity",
    "operating_cash_flow"
).show(30, truncate=False)
    invalid_gold_df.groupBy("ticker").count().orderBy(
    F.desc("count")
).show()
    invalid_gold_df.groupBy(
    "ticker", "fiscal_year"
).count().orderBy(
    "ticker", "fiscal_year"
).show(50)
    cash_flow_quality_df = cash_flow_quality(valid_gold_df)
    growth_metrics_df =  annual_growth_metrics(valid_gold_df)
    rolling_metrics_df = rolling_metrics(valid_gold_df)
    write_cash_flow_quality_metrics(cash_flow_quality_df, destination)
    write_growth_metrics(growth_metrics_df,destination)
    write_rolling_metrics(rolling_metrics_df,destination)