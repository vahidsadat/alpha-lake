"use client";
import { useEffect, useState } from "react";
import styled from "@emotion/styled";
import SearchIcon from '@mui/icons-material/Search';
import { getSearchedCompanies } from "@/utils/api";
import TextField from '@mui/material/TextField';
import Autocomplete from '@mui/material/Autocomplete';
import InputAdornment from "@mui/material/InputAdornment";



const Input = styled.input`
    width: 100%;
    padding: 0.2rem;
    font-size: large;
`;
interface SearchBarProps {
    searchTerm: string;
    onSearchTermChange: (newSearchTerm: string) => void;
}
interface Company {
    cik: string
    company: string;
    ticker: string
}
const SearchBar = ({ searchTerm, onSearchTermChange }: SearchBarProps) => {
    const [search, setSearch] = useState<string>("");
    const [companies, setCompanies] = useState<Company[]>([]);
    useEffect(()=>{
        if (!search.trim()) {
            setCompanies([]);
            return;
        }
        console.log("User searched: ", search)
        const fetchcompanies = async () => {
            const response = await getSearchedCompanies(search);
            if (!response) return;
            if (!response.ok){
                throw new Error(`HTTP error: ${response.status}`);
            }
            if (response) {
                const data = await response.json();
                console.log("Companies:", data);
                setCompanies(data);
            }};
        fetchcompanies();
    },[search]
    );

    return (
        <div className="w-full">
                <Autocomplete 
                    size="small"
                    disablePortal
                    options={companies}
                    getOptionLabel={(option) => `(${option.cik}) ${option.company} (${option.ticker})`}
                    onInputChange={(event,newInputValue) => setSearch(newInputValue)}
                    sx={{width: "100%",
                        '& .MuiOutlinedInput-root': {
                            backgroundColor: '#122038',
                            color: '#FFFFFF', 
                            borderRadius: '16px',
                        '& .MuiOutlinedInput-notchedOutline': {
                            borderColor: '#293B59',
                            borderRadius: '10px',
                        },
                        '&:hover .MuiOutlinedInput-notchedOutline': {
                            borderColor: '#293B59', 
                        },
                        '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                            borderColor: '#0066FF',
                        },
                    },
                        '& .MuiInputLabel-root': { color: '#B5BACA' },
                        '& .MuiInputLabel-root.Mui-focused': { color: '#0066FF' },
                        '& .MuiSvgIcon-root': { color: '#FFFFFF' },
                    '.MuiInputBase-input': {padding: '3px 2px 1px 2px'}}}
                    slotProps={{
                        paper: { sx: { width: "100%", backgroundColor: '#1c2456', color: '#fff' } },        
                        listbox: { sx: { maxHeight: 200 } },
                        popper: { sx: { width: 400 } },
                    }}
                    renderInput={(params) => <TextField 
                        {...params} 
                            placeholder="Search company, ticker, or CIK..."
                            slotProps={{
                                ...params.slotProps,
                                input: {
                                    ...params.slotProps?.input,
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <SearchIcon />
                                        </InputAdornment>
                                    ),
                                },
                            }}
                        />}
                />
            </div>
    );
}
export default SearchBar;