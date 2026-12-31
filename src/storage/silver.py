from pathlib import Path
from pyspark.sql import SparkSession, DataFrame, functions as F
from .path import STORAGE_PATH
from pyspark.sql.types import StructType, StructField, StringType, ArrayType

def _write_info_in_storage(df:DataFrame, ticker: str, destination: str, fileName: str):
    spark = df.sparkSession
     # Ensure only the requested ticker is written
    df = df.filter(F.col("ticker") == ticker)
    if destination == "local":
            silver_path = Path(f"{STORAGE_PATH[destination]['silver']}/{fileName}")
            silver_path.parent.mkdir(parents=True, exist_ok=True)
            
            spark.conf.set(
                    "spark.sql.sources.partitionOverwriteMode",
                    "dynamic"
                )
            df.write.partitionBy("ticker").mode("overwrite").parquet(str(silver_path))
    elif destination == "databricks":
        table_name = STORAGE_PATH[destination]['silver'] + f".{fileName}"
        spark.sql(
            "CREATE SCHEMA IF NOT EXISTS alphalake.silver"
        )
        if not spark.catalog.tableExists(table_name):
            (
                df.writeTo(table_name)
                .using("delta")
                .partitionedBy(F.col("ticker"))
                .option("overwriteSchema", "true")
                .create()
            )
        else:
            (
                df.write
                .format("delta")
                .mode("overwrite")
                .option("overwriteSchema", "true")
                .option(
                    "replaceWhere",
                    f"ticker = '{ticker}'"
                )
                .saveAsTable(table_name)
            )
    else:
        raise ValueError(f"Unknown destination: {destination}")

def write_financial_facts(df: DataFrame, ticker: str, destination: str):
    _write_info_in_storage(df, ticker, destination, "financial_facts")
    


def write_company_info(spark,ticker:str,destination: str):
    annual_filing_schema = StructType([
        StructField('ticker', StringType(),True),
        StructField('period_date', StringType(),True),
        StructField('filing_date', StringType(),True),
        StructField('accession_number', StringType(),True)
    ])
    schema = StructType([
        StructField('cik', StringType(),True),
        StructField('ticker', StringType(),True),
        StructField('entity_type', StringType(),True),
        StructField('sic', StringType(),True),
        StructField('sector', StringType(),True),
        StructField('state_of_incorporation', StringType(),True),
        StructField('fiscal_year_end', StringType(),True),
        StructField('annual_filings', ArrayType(annual_filing_schema),True),
    ])
    bronz_path = f"{STORAGE_PATH[destination]['bronze']}/{ticker}/companyinfo.json"
    df = spark.read.option("multiline","true").json(bronz_path, schema=schema)
    annual_filing_df = (
        df
        .withColumn("filing", F.explode("annual_filings"))
        .select("*",
            F.to_date("filing.period_date").alias("period_date"),
            F.to_date("filing.filing_date").alias("filing_date"),
            F.col("filing.accession_number").alias("accession_number"),
            )
        .drop("annual_filings", "filing")
    )
    _write_info_in_storage(annual_filing_df, ticker, destination, "company_info")

def _read_desire_file(spark: SparkSession, destination: str, fileName: str , ticker: str | None = None):
    if destination == "local":
        df= spark.read.parquet(
            f"{STORAGE_PATH[destination]['silver']}/{fileName}"
        )
    elif destination == "databricks":
        df= spark.read.table(
                    STORAGE_PATH[destination]['silver']+ f".{fileName}"
                )
    else:
        raise ValueError(f"Unknown destination: {destination}")

    if ticker:
        ticker = ticker.upper()
        df = df.filter(F.col("ticker") == ticker)
    return df

def read_silver(spark: SparkSession, destination: str , ticker: str | None = None):
    return _read_desire_file(spark, destination, "financial_facts", ticker)

def read_silver_company_info(spark: SparkSession, destination: str , ticker: str | None = None):
    return _read_desire_file(spark, destination, "company_info", ticker)