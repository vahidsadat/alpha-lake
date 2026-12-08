from pyspark.sql import DataFrame
from pyspark.sql import functions as F
from ..runtime.session import get_spark_session

def validate_gold (df: DataFrame) -> tuple[DataFrame, DataFrame]:

    failures = []
    if df.isEmpty():
        failures.append("DataFrame is empty")

    invalid_null_df = df.filter(
        F.col("ticker").isNull()
        | F.col("period_date").isNull()
        | F.col("fiscal_year").isNull()
        )

    invalid_null_ticker_df = (invalid_null_df
                              .select("ticker")
                              .distinct())
    duplicate_df = (
        df.groupBy("ticker", "period_date")
        .count()
        .filter(F.col("count") > 1)
    )
    duplicates_fy = (
            df.groupBy("ticker", "fiscal_year")
            .count()
            .filter(F.col("count") > 1)
        )
            
    difference_fiscal_endyear = F.year("period_date") - F.col("fiscal_year")
    bad_offset_df = df.filter(~difference_fiscal_endyear.isin([0,1]))
    
    duplicate_ticker_df = (
        duplicate_df
        .select("ticker")
        .distinct()
    )
    duplicate_fy_ticker_df = (
            duplicates_fy
            .select("ticker")
            .distinct()
        )
    bad_offset_ticker_df = (
                bad_offset_df
                .select("ticker")
                .distinct()
            )
    invalid_df = invalid_null_ticker_df.unionByName(duplicate_ticker_df).unionByName(duplicate_fy_ticker_df).unionByName(bad_offset_ticker_df)
    invalid_df = invalid_df.distinct()
    rejected_df = (
        df.join(
            invalid_df.filter(F.col("ticker").isNotNull()),
            on=["ticker"],
            how="leftsemi"
        )
        .unionByName(df.filter(F.col("ticker").isNull()))
    )
    valid_df = (
    df.filter(F.col("ticker").isNotNull())
    .join(invalid_df, on=["ticker"], how="left_anti")
    )
    return valid_df, rejected_df
