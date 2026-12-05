from .financials import get_metrics


TOOL_FUNCTIONS = {
    "get_metrics": get_metrics}

def execute_tool(function_name:str, arguments:dict):
    if function_name not in TOOL_FUNCTIONS:
        raise ValueError(f"Unknown function requested: {function_name}")
    tool_function = TOOL_FUNCTIONS[function_name]
    return tool_function(**arguments)
    