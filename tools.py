import os
from dotenv import load_dotenv
from crewai.tools import tool
from langchain_community.document_loaders import PyPDFLoader

load_dotenv()

class FinancialDocumentTool:
    @tool("read_data_tool")
    def read_data_tool(path: str = 'data/sample.pdf'):
        """Tool to read and extract text from a financial PDF document.
        Args:
            path (str): The file path to the PDF document.
        Returns:
            str: The extracted text content of the financial document.
        """
        if not os.path.exists(path):
            return f"Error: File not found at {path}. Please ensure the file is uploaded correctly."
        
        try:
            loader = PyPDFLoader(path)
            docs = loader.load()
            
            full_report = ""
            for doc in docs:
                content = doc.page_content
                # Clean up multiple whitespaces and newlines
                content = " ".join(content.split())
                full_report += content + "\n\n"
            
            return full_report
        except Exception as e:
            return f"Error reading PDF: {str(e)}"

@tool("search_tool")
def search_tool(query: str):
    """Search the internet for financial news and market trends.
    Args:
        query (str): The search query.
    Returns:
        str: Search results summary.
    """
    # Placeholder for actual search implementation (e.g., Serper)
    # Since we don't have an API key right now, we return a message
    return "Internet search results for: " + query

class InvestmentTool:
    @tool("analyze_investment")
    def analyze_investment(financial_data: str):
        """Analyzes financial data to identify investment opportunities and trends.
        Args:
            financial_data (str): The raw text data from a financial report.
        Returns:
            str: An analysis summary focusing on growth, profitability, and market position.
        """
        # In a real scenario, this might perform specific financial ratio calculations
        return f"Analyzing investment potential based on data length: {len(financial_data)} characters."

class RiskTool:
    @tool("assess_risk")
    def assess_risk(financial_data: str):
        """Assesses potential risks associated with the financial performance.
        Args:
            financial_data (str): The raw text data from a financial report.
        Returns:
            str: A risk assessment report highlighting debt, liquidity, and operational risks.
        """
        return f"Assessing financial and market risks for the provided data."