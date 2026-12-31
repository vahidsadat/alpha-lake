import argparse
from src.ingestion.sec.client import get_company_facts
from src.ingestion.sec.company import get_company_info,extract_company_info
from ..storage.bronze import save_company_facts



def run_bronze(tickers : list[str],name:str,email:str, destination: str):
    for ticker in tickers:
        data_fact = get_company_facts(ticker,name,email)
        save_company_facts(ticker,data_fact, destination, "companyfacts")
        data_info = get_company_info(ticker,name,email)
        data_info = extract_company_info(ticker,data_info,name,email)
        save_company_facts(ticker,data_info, destination, "companyinfo")

def main():

    parser = argparse.ArgumentParser()

    parser.add_argument(
        "--env",
        default="databricks",
    )

    parser.add_argument(
        "--name",
        required=True,
    )

    parser.add_argument(
        "--email",
        required=True,
    )

    args = parser.parse_args()


    run_bronze(["AAPL", "MSFT"],
        args.name,
        args.email,
        args.env)

if __name__ == "__main__":
    main()
    