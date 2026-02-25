from crewai import Task
from agents import financial_analyst, investment_advisor
from tools import search_tool, FinancialDocumentTool, InvestmentTool, RiskTool

# 1. Comprehensive Analysis Task
# Merges verification and deep document analysis for speed
analyze_financial_document = Task(
    description=(
        "First, verify if the document at {file_path} is a valid financial report. "
        "Then, perform a comprehensive analysis focusing on Revenue growth, Profit margins, "
        "Debt-to-Equity ratio, and Cash Flow stability. "
        "Relate all findings directly to the user's query: {query}."
    ),
    expected_output="A full audit and performance report including validity confirmation, key financial metrics, and data-driven insights.",
    agent=financial_analyst,
    tools=[FinancialDocumentTool.read_data_tool, search_tool]
)

# 2. Strategic Advisory & Risk Task
# Merges investment recommendations and risk assessment
strategic_advisory_task = Task(
    description=(
        "Based on the previous analysis, provide strategic investment recommendations and "
        "identify potential vulnerabilities. Evaluate 'Buy/Hold/Sell' status and "
        "analyze liquidity risks and competitive threats. Provide mitigation strategies."
    ),
    expected_output="A consolidated advisory report containing investment ratings, risk matrix, and strategic mitigation plans.",
    agent=investment_advisor,
    context=[analyze_financial_document]
)