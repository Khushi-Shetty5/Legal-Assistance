# backend/app/ml/utils/llm_client.py
from langchain_groq import ChatGroq
from langchain_core.language_models.chat_models import BaseChatModel
import os

def get_llm(
    model_name: str = "llama-3.3-70b-versatile",   # Good balance of speed + quality
    temperature: float = 0.0,
    max_tokens: int = None
) -> BaseChatModel:
    """
    Returns Groq LLM wrapped for LangChain.
    Recommended models:
    - llama-3.3-70b-versatile      → Best quality
    - llama-3.1-70b-versatile
    - mixtral-8x7b-32768
    - gemma2-9b-it                 → Faster & cheaper
    """
    return ChatGroq(
        model=model_name,
        temperature=temperature,
        max_tokens=max_tokens,
        api_key=os.getenv("GROQ_API_KEY"),
        # Groq is very fast, so we can be less strict on retries
        max_retries=2,
    )