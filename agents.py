# Workaround for CrewAI's internal validation check
import os
os.environ["OPENAI_API_KEY"] = os.getenv("OPENAI_API_KEY", "sk-placeholder")

from dotenv import load_dotenv
from crewai import Agent
from langchain_google_genai import ChatGoogleGenerativeAI
from tools import search_tool, FinancialDocumentTool, InvestmentTool, RiskTool

load_dotenv()

# Initialize LLM using LangChain's Google Generative AI
# This avoids the LiteLLM dependency error on Windows
llm = ChatGoogleGenerativeAI(
    model="gemini-flash-latest",
    temperature=0.2,
    google_api_key=os.getenv("GEMINI_API_KEY"),
    max_retries=5
)

# Creating a unified Financial Strategy Agent
# This agent handles both detailed analysis and verification for speed
financial_analyst = Agent(
    role="Principal Financial Strategist",
    goal="Verify document authenticity and provide deep financial insights from {query}",
    verbose=True,
    memory=True,
    backstory=(
        "You are an elite financial strategist with 20 years of experience. "
        "You excel at both auditing financial documents for accuracy and extracting "
        "deep performance metrics like Revenue growth and Debt ratios."
    ),
    tools=[FinancialDocumentTool.read_data_tool, search_tool],
    llm=llm,
    max_iter=3,
    max_rpm=10,
    allow_delegation=False
)

investment_advisor = Agent(
    role="Senior Investment & Risk Advisor",
    goal="Provide actionable investment recommendations and comprehensive risk assessments.",
    verbose=True,
    backstory=(
        "You are a top-tier strategist who balances high-growth opportunities with "
        "rigorous risk management. You synthesize complex data into clear, "
        "strategic advice while identifying liquidity and market threats."
    ),
    tools=[search_tool, InvestmentTool.analyze_investment, RiskTool.assess_risk],
    llm=llm,
    max_iter=3,
    allow_delegation=False
)
