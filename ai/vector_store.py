import os
import uuid

from qdrant_client import QdrantClient
from qdrant_client.models import (
    Distance,
    VectorParams,
    PointStruct,
    Filter,
    FieldCondition,
    MatchValue,
    PayloadSchemaType,
)

COLLECTION_NAME = "study_documents"

_client = None


def get_client():
    """Connect to Qdrant Cloud (only once)."""
    global _client
    if _client is None:
        _client = QdrantClient(
            url=os.getenv("QDRANT_URL"),
            api_key=os.getenv("QDRANT_API_KEY"),
        )
    return _client


def ensure_collection(vector_size):
    """Create the collection the first time, if it does not exist."""
    client = get_client()

    if not client.collection_exists(COLLECTION_NAME):
        client.create_collection(
            collection_name=COLLECTION_NAME,
            vectors_config=VectorParams(
                size=vector_size,
                distance=Distance.COSINE,
            ),
        )
        # needed so we can filter by document name
        client.create_payload_index(
            collection_name=COLLECTION_NAME,
            field_name="document",
            field_schema=PayloadSchemaType.KEYWORD,
        )


def store_chunks(chunks, embeddings):
    """Store text chunks, embeddings and metadata in Qdrant."""
    if not chunks:
        return 0

    ensure_collection(len(embeddings[0]))
    client = get_client()

    points = []
    for i, chunk in enumerate(chunks):
        key = f"{chunk['document']}_chunk_{i + 1}"
        points.append(
            PointStruct(
                id=str(uuid.uuid5(uuid.NAMESPACE_URL, key)),
                vector=[float(x) for x in embeddings[i]],
                payload={
                    "text": chunk["text"],
                    "document": chunk.get("document", "unknown"),
                    "page": chunk.get("page", 0),
                    "chunk": chunk.get("chunk", i + 1),
                },
            )
        )

    client.upsert(collection_name=COLLECTION_NAME, points=points)

    return client.count(collection_name=COLLECTION_NAME, exact=True).count


def search_chunks(query_embedding, top_k=2, document=None):
    """Find the closest chunks, optionally only inside one document."""
    client = get_client()

    if not client.collection_exists(COLLECTION_NAME):
        return []

    query_filter = None
    if document:
        query_filter = Filter(
            must=[FieldCondition(key="document", match=MatchValue(value=document))]
        )

    results = client.query_points(
        collection_name=COLLECTION_NAME,
        query=[float(x) for x in query_embedding],
        limit=top_k,
        query_filter=query_filter,
        with_payload=True,
    )

    chunks = []
    for point in results.points:
        payload = point.payload
        chunks.append({
            "text": payload["text"],
            "metadata": {
                "document": payload.get("document"),
                "page": payload.get("page"),
                "chunk": payload.get("chunk"),
            },
        })
    return chunks