# Databricks notebook source
from src.pipelines.bronze import run_bronze
from src.pipelines.silver import run_silver
from src.pipelines.gold import run_gold
from src.storage.silver import read_silver, read_silver_company_info
from src.runtime.session import get_spark_session
from databricks.sdk.runtime import dbutils
from pyspark.sql import functions as F
dbutils.widgets.text("sec_name", "")
dbutils.widgets.text("sec_email", "")


def run_pipeline():

    spark = get_spark_session()
    tickers = [
        "AAPL", "MSFT", "NVDA", "GOOGL", "AMZN",
        "META", "TSLA", "AMD", "INTC", "CRM",
        "WMT", "COST", "KO", "MCD", "NKE",
        "JPM", "BAC", "XOM", "JNJ", "CAT"
    ]
    destination  = "databricks"
    name = dbutils.widgets.get("sec_name")
    email = dbutils.widgets.get("sec_email")
    tickers = [t.strip().upper() for t in tickers]
    if not name or not email:
        raise ValueError(
            "SEC_NAME and SEC_EMAIL must be configured."
        )
    if not tickers:
        raise ValueError("At least one ticker is required.")
    run_bronze(tickers, name, email, destination)
    run_silver(spark,tickers,destination)
    silver_annual_facts_df = read_silver(spark=spark, destination=destination).filter(F.col("ticker").isin(tickers))
    silver_company_info_df = read_silver_company_info(spark=spark, destination=destination).filter(F.col("ticker").isin(tickers))
    silver_df =silver_annual_facts_df.alias("f").join(silver_company_info_df.alias("c"),
                                           on=(
                                               (F.col("f.ticker") == F.col("c.ticker")) &
                                               (F.col("f.period_end_date") == F.col("c.period_date"))
                                           ),
                                           how="inner").select("f.*", 
                                                               F.col("c.period_date").alias("fiscal_year_end_date"),
                                                               *[F.col(f"c.{column}")
                                               for column in silver_company_info_df.columns
                                               if column not in ("ticker", "period_date")
                                               and column not in silver_annual_facts_df.columns
                                               ]) 
    run_gold(silver_df, destination)


run_pipeline()