from ai.embeddings import create_embeddings
from ai.vector_store import search_chunks


def retrieve_chunks(question, top_k=2, document=None):
    """
    Find the most relevant chunks for the user's question.
    If a document name is given, search only that document.
    """

    question_embedding = create_embeddings([question])[0]

    return search_chunks(
        question_embedding,
        top_k=top_k,
        document=document
    )