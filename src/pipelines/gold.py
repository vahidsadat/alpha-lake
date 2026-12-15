from pyspark.sql import DataFrame
from ..transformations.gold.fundamentals import annual_derived_metrics
from ..transformations.gold.cash_flow import annual_cash_flow_metrics
from ..transformations.gold.cash_flow_quality import cash_flow_quality
from ..transformations.gold.growth import annual_growth_metrics
from ..transformations.gold.rolling import rolling_metrics
from ..transformations.gold.metrics import annual_metrics
from ..storage.gold import write_company_financials , write_cash_flow_quality_metrics, write_growth_metrics, write_rolling_metrics, fiscal_year_map
from ..quality.gold import validate_gold
from pyspark.sql import functions as F

def run_gold(silver_df: DataFrame, destination: str):
    gold_df = annual_metrics(silver_df,destination)
    
    fiscal_year_map_df = fiscal_year_map(silver_df)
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
    gold_df.groupBy("ticker").agg(
    F.count("*").alias("total_rows"),
    F.sum(F.col("fiscal_year").isNull().cast("int")).alias("null_fiscal_year"),
    F.sum(F.col("period_date").isNull().cast("int")).alias("null_period_date"),
    F.sum(F.col("cik").isNull().cast("int")).alias("null_cik")
    ).orderBy("ticker").show(100)
    gold_df.groupBy(
    "ticker", "fiscal_year"
    ).count().filter(
        F.col("count") > 1
    ).orderBy("ticker", "fiscal_year").show(100)
    gold_df.groupBy(
    "ticker", "period_date"
    ).count().filter(
        F.col("count") > 1
    ).orderBy("ticker", "period_date").show(100)
    cash_flow_quality_df = cash_flow_quality(valid_gold_df)
    growth_metrics_df =  annual_growth_metrics(valid_gold_df)
    rolling_metrics_df = rolling_metrics(valid_gold_df)
    write_cash_flow_quality_metrics(cash_flow_quality_df, destination)
    write_growth_metrics(growth_metrics_df,destination)
    write_rolling_metrics(rolling_metrics_df,destination)