from pyspark.sql import DataFrame, functions as F
from pyspark.sql.window import Window


def _exceptional_fiscal_year(df:DataFrame) -> DataFrame:
    return (
        df.withColumn("fiscal_year",
                      F.when((F.col("ticker")=="JNJ") &
                             (F.month("fiscal_year_end_date") == 1) &
                             (F.dayofmonth("fiscal_year_end_date") <= 7), F.year("fiscal_year_end_date") - 1)
                        .otherwise(F.year("fiscal_year_end_date")))
    )

def build_annual_calender(silver_df: DataFrame) -> DataFrame:

    # Keep facts corresponding to validated annual reporting dates
    annual_facts = (
        silver_df
        .filter(F.col("filing_form").isin("10-K", "10-K/A"))
        .filter(
            F.to_date("period_end_date") ==
            F.to_date("fiscal_year_end_date")
        )
    )

    # Identify annual duration facts and instant facts
    annual_days = F.datediff(
        F.col("period_end_date"),
        F.col("period_start_date")
    )

    annual_facts = annual_facts.filter(
        (
            F.col("period_start_date").isNotNull() &
            annual_days.between(350, 380)
        )
        |
        F.col("period_start_date").isNull()
    )

    # Assign the fiscal year
    annual_facts = (
        annual_facts
        .withColumnRenamed("fiscal_year", "sec_fiscal_year")
        .withColumn(
            "fiscal_year",
            F.year("fiscal_year_end_date")
        )
    )
    annual_facts = _exceptional_fiscal_year(annual_facts)
    # Select latest reported value per financial concept and fiscal period
    window = (
        Window.partitionBy(
            "ticker",
            "concept",
            "unit",
            "fiscal_year"
        )
        .orderBy(
            F.col("filing_date").desc(),
            F.col("accession_number").desc()
        )
    )

    annual_facts = (
        annual_facts
        .withColumn(
            "row_number",
            F.row_number().over(window)
        )
        .filter(F.col("row_number") == 1)
        .drop("row_number")
    )

    return annual_facts