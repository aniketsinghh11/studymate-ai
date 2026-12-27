from fastembed import TextEmbedding

print("Loading embedding model...")

model = TextEmbedding("sentence-transformers/all-MiniLM-L6-v2")


def create_embeddings(texts):
    """
    Convert a list of text chunks into embedding vectors.
    """

    embeddings = model.embed(texts)

    return [embedding.tolist() for embedding in embeddings]