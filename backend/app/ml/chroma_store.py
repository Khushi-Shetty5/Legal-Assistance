# backend/app/ml/chroma_store.py
from __future__ import annotations
import os
from typing import List, Dict, Any
from langchain_chroma import Chroma
from langchain_community.embeddings import HuggingFaceEmbeddings
from langchain_core.documents import Document

embeddings = HuggingFaceEmbeddings(
    model_name="sentence-transformers/all-MiniLM-L6-v2",
    model_kwargs={'device': 'cpu'}
)

PERSIST_DIRECTORY = "data/chroma_db"

def get_chroma_collection(collection_name: str = "legal_documents"):
    os.makedirs(PERSIST_DIRECTORY, exist_ok=True)
    return Chroma(
        collection_name=collection_name,
        embedding_function=embeddings,
        persist_directory=PERSIST_DIRECTORY,
    )

def add_document_chunks(doc_id: str, user_id: str, chunks: List[str]):
    documents = []
    for i, text in enumerate(chunks):
        if not text.strip():
            continue
        documents.append(Document(
            page_content=text,
            metadata={"doc_id": doc_id, "user_id": user_id, "chunk_id": i}
        ))
    
    if documents:
        vectorstore = get_chroma_collection()
        vectorstore.add_documents(documents)
        return len(documents)
    return 0

def retrieve_relevant_chunks(query: str, doc_id: str = None, k: int = 5) -> List[Dict]:
    vectorstore = get_chroma_collection()
    
    if doc_id:
        retriever = vectorstore.as_retriever(search_kwargs={"k": k, "filter": {"doc_id": doc_id}})
    else:
        retriever = vectorstore.as_retriever(search_kwargs={"k": k})
    
    docs = retriever.invoke(query)
    return [{"text": doc.page_content, "metadata": doc.metadata} for doc in docs]