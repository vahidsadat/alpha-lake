from fastapi import APIRouter, Query
from src.db.connection import PostgresClient
from src.db.companies import CompanyRepository
from pydantic import BaseModel, field_validator
from typing import Annotated
from pydantic.types import StringConstraints


router = APIRouter()
searchTerm = Annotated[str, StringConstraints(min_length=1, max_length=100, strip_whitespace=True)]


class ResultResponse(BaseModel):
    cik: str
    company: str
    ticker: str
    @field_validator("cik", mode="before")
    @classmethod
    def cik_to_str(cls, v):
        return str(v).zfill(10)



client = PostgresClient()
company = CompanyRepository(client)
@router.get("/v1/search", response_model=list[ResultResponse])
async def searchCompany(searchItem:Annotated[searchTerm, Query()]):
    return company.search_company(searchItem)
