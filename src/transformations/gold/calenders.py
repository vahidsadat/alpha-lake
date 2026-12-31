from pyspark.sql import DataFrame, functions as F
from pyspark.sql.window import Window




def  fiscal_year_map(df: DataFrame):
    annual_days = F.date_diff(F.col("period_end_date"), F.col("period_start_date"))
    first_seen = (
        df
        .filter(F.col("filing_form").isin(["10-K","10-K/A","10-Q"]))
        .filter(F.col("fiscal_period") == "FY")
        .filter(annual_days.between(350, 380))
        .groupBy("ticker","period_end_date")
        .agg(F.min("fiscal_year").alias("fiscal_year_raw"))
        .withColumn("offset", F.year("period_end_date") - F.col("fiscal_year_raw"))
    )

    counts = first_seen.filter(F.col("offset").isin([0,1])).groupBy("ticker","offset").count()
    window = Window.partitionBy("ticker").orderBy(F.col("count").desc(), F.col("offset"))
    ticker_offset = (
        counts.withColumn("row_number", F.row_number().over(window))
        .filter(F.col("row_number") == 1)
        .select("ticker", F.col("offset").alias("ticker_offset"))
        
    )
    return(
        first_seen.join(ticker_offset,"ticker")
        .withColumn("fiscal_year", F.year("period_end_date") - F.col("ticker_offset"))
        .select("ticker",F.col("period_end_date").alias("period_date"),"fiscal_year")
        )
def _fiscal_year_calculator(df:DataFrame):
    return df.withColumn("inferred_fiscal_year",
                          F.when(((F.month(F.col("period_end_date")) == 1)) & ((F.day(F.col("period_end_date")) < 16)),
                                  F.year(F.col("period_end_date")) -1).otherwise(F.year(F.col("period_end_date"))))
def build_annual_calender(silver_df:DataFrame)->DataFrame:
    annual_days = F.date_diff(F.col("period_end_date"), F.col("period_start_date"))
    report_df = (
        silver_df
        .filter(F.col("filing_form").isin(["10-K","10-K/A"]))
        .filter(annual_days.between(350, 380))
    )

    window = Window.partitionBy(["ticker", "period_end_date", "fiscal_period"]).orderBy(F.desc("filing_date"))
    final_report_df = (
        report_df
        .withColumn("row_number", F.row_number().over(window))
        .filter(F.col("row_number") == 1)
        .drop("row_number")
    )
    final_report_df = _fiscal_year_calculator(final_report_df)
    duplicates_fy = (
                final_report_df.groupBy("ticker", "inferred_fiscal_year")
                .agg(F.count_distinct("period_end_date").alias("period_date"))
                .filter(F.col("period_date") > 1)
            )
    if not duplicates_fy.isEmpty():
        print("Duplicate fiscal years detected!")
        duplicates_fy.show(truncate=False)
    else:
        print("No duplicate fiscal years found.")
    final_report_df.filter(
            (F.col("ticker") == "WMT") &
            (F.col("inferred_fiscal_year").isin(2010, 2011, 2012))
        ).select(
            "ticker",
            "period_start_date",
            "period_end_date",
            "inferred_fiscal_year",
            "reporting_frame",
            "filing_form"
        ).distinct().orderBy("inferred_fiscal_year", "period_end_date").show(100, truncate=False)
    final_report_df.filter((F.col("ticker") == "WMT")).show()
    pass