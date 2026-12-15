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
    silver_df.filter(
    F.col("ticker") == "XOM"
    ).groupBy(
        "concept", "filing_form", "unit"
    ).count().orderBy(
        F.desc("count")
    ).show(50, truncate=False)
    gold_df = annual_metrics(silver_df,destination)
    
    fiscal_year_map_df = fiscal_year_map(silver_df)
    gold_df = gold_df.join(
            fiscal_year_map_df, ["ticker","period_date"], "left"
        )
    valid_gild_df, invalid_gold_df = validate_gold(gold_df)
    print("Gold data quality checks passed.")
    write_company_financials(valid_gild_df, destination)
    spark = silver_df.sparkSession

    stored_df = spark.table(
        "alphalake.gold.company_financials"
    )

    stored_df.groupBy("ticker").agg(
        F.count("*").alias("total_rows"),
        F.count("cik").alias("rows_with_cik")
    ).orderBy("ticker").show(100)
    cash_flow_quality_df = cash_flow_quality(valid_gild_df)
    growth_metrics_df =  annual_growth_metrics(valid_gild_df)
    rolling_metrics_df = rolling_metrics(valid_gild_df)
    write_cash_flow_quality_metrics(cash_flow_quality_df, destination)
    write_growth_metrics(growth_metrics_df,destination)
    write_rolling_metrics(rolling_metrics_df,destination)