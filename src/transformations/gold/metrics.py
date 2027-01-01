from src.ai.tools.financials import _run_query
from src.runtime.session import get_spark_session
from pyspark.sql import SparkSession,DataFrame, Window, functions as F
from .fundamentals import annual_derived_metrics

DESIRED_METRICS = ["assets","capex", "equity", "net_income", "operating_cash_flow", "operating_income", "revenue"] 
VIEW = "alphalake.silver.metric_concept_map"
FILING_FORMS = ["10-K","10-K/A"]
def _fetch_metrics(spark,view:str,destination:str)->DataFrame:
    if (destination=="local"):
        query = f"""
        SELECT * FROM {view}
        """
        df = spark.createDataFrame(_run_query(query,None))
    elif destination == "databricks":
        df = spark.table(view)
    else:
        raise ValueError(f"Unknown destination: {destination}")
    
    duplicate_df = (
            df.groupBy("concept","metric")
            .count()
            .filter(F.col("count") > 1)
        )
    if duplicate_df.count()!=0:
        raise ValueError("metric + concept should be unique")
    return df

def _combine_metric_silver (silver_df:DataFrame,destination:str)->DataFrame:
    filtered_df = (
        silver_df
        .filter(F.col("filing_form").isin(FILING_FORMS))
        .filter(F.col("unit") == "USD")
    )
    duration_diff = F.date_diff(F.col("period_end_date"),F.col("period_start_date"))
    report_df = filtered_df.join(F.broadcast(_fetch_metrics(silver_df.sparkSession,VIEW,destination)),on="concept",how="inner")
    report_df = (
        report_df
        .withColumn("duration_diff",duration_diff)
        .withColumn("offset", F.abs(F.col("duration_diff") - 365))
    )
    report_yearly_df = (
        report_df
        .filter(((F.col("period_type") == "duration") & F.col("duration_diff").between(350,380)) | (F.col("period_type") == "instant"))
    )
    window = Window.partitionBy(["ticker","metric","concept","period_end_date"]).orderBy(F.col("filing_date").desc(),F.col("offset"))
    report_yearly_df = report_yearly_df.withColumn("_rn", F.row_number().over(window)).filter(F.col("_rn") == 1)
    test_df= report_yearly_df.groupBy("cik","ticker","metric","concept","period_end_date").count().filter(F.col("count") > 1)
    if test_df.count() != 0:
        raise ValueError("Dataframe has problem")
    report_yearly_df = report_yearly_df.drop("offset","duration_diff","_rn")
    return report_yearly_df

def _select_metric(silver_df: DataFrame,destination:str)->DataFrame:
    combined_df = _combine_metric_silver(silver_df,destination)
    window = Window.partitionBy(["cik","ticker","metric",
    "fiscal_year","period_end_date"]).orderBy(F.col("priority").asc(),F.col("filing_date").desc(),F.col("concept").asc())
    rank_df = combined_df.withColumn("_rn",F.row_number().over(window)).filter(F.col("_rn") == 1)
    rank_df = rank_df.withColumn("value",F.col("value") * F.col("sign"))
    final_df = rank_df.select(
        F.col("cik"),
        F.col("ticker"),
        F.col("period_end_date").alias("period_date"),
        F.col("fiscal_year"),
        F.col("fiscal_year_end_date"),
        F.col("fiscal_year_end"),
        F.col("metric"),
        F.col("value").cast("decimal(38,10)"),
        F.col("concept").alias("source_concept")
    )
    test_df= final_df.groupBy("ticker","metric","source_concept","period_date").count().filter(F.col("count") > 1)
    if test_df.count() != 0:
        raise ValueError("Dataframe has problem")
    return final_df

def _pivot_selected(silver_df:DataFrame,destination:str)->DataFrame:
    selected_df = _select_metric(silver_df,destination)
    pivot_df = (
        selected_df
        .groupBy("cik","ticker","period_date",
        "fiscal_year",
        "fiscal_year_end_date",
        "fiscal_year_end")
        .pivot("metric",DESIRED_METRICS)
        .agg(F.max("value").alias("value"),
            F.max("source_concept").alias("source"),)
        )
    pivot_df = pivot_df.withColumnsRenamed({f"{m}_value": m for m in DESIRED_METRICS})
    pivot_df = pivot_df.select(
        "cik","ticker", "period_date",
        "fiscal_year",
        "fiscal_year_end_date",
        "fiscal_year_end",
        *DESIRED_METRICS,
        *[f"{m}_source" for m in DESIRED_METRICS]
    )
    # pivot_df.filter(F.col("ticker")=="AMD").show(truncate=True)
    return pivot_df


def _previous_year_condition(window:Window):
    return(F.date_diff(F.col("period_date"),F.lag(F.col("period_date")).over(window)).between(350,380))

def annual_metrics(silver_df:DataFrame,destination:str):
    df = _pivot_selected(silver_df,destination)
    window = Window.partitionBy("ticker").orderBy(F.col("period_date"))
    df = df.withColumn("previous_assets", F.lag("assets").over(window))
    df = df.withColumn("average_assets", F.when(_previous_year_condition(window),(F.col("assets") + F.col("previous_assets")) / 2))
    df = df.withColumn("previous_equity", F.lag("equity").over(window))
    df = df.withColumn("average_equity",F.when(_previous_year_condition(window),(F.col("equity") + F.col("previous_equity")) / 2))
    df = df.withColumn("operating_margin", F.try_divide(F.col("operating_income"),F.col("revenue")))
    df = df.withColumn("net_profit_margin", F.try_divide(F.col("net_income"),F.col("revenue")))
    df = df.withColumn("return_on_assets", F.try_divide(F.col("net_income"),F.col("average_assets")))
    df = df.withColumn("return_on_equity", F.when(F.col("average_equity") > 0,F.try_divide(F.col("net_income"),F.col("average_equity"))))
    df = df.withColumn("free_cash_flow", F.col("operating_cash_flow") - F.abs(F.col("capex")))
    report_df= df.drop("previous_assets", "previous_equity", "average_assets", "average_equity").orderBy(F.col("ticker"), F.col("period_date"))
    # report_df.filter(F.col("ticker")=="JPM").show(truncate=True)
    return report_df