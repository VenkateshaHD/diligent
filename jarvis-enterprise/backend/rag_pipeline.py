import os
import httpx
from typing import List, Dict, Any
from dotenv import load_dotenv
from sentence_transformers import SentenceTransformer
from langchain.text_splitter import RecursiveCharacterTextSplitter
import pinecone
from pinecone import Pinecone, ServerlessSpec

load_dotenv()

# Configuration
PINECONE_API_KEY = os.getenv("PINECONE_API_KEY")
PINECONE_ENVIRONMENT = os.getenv("PINECONE_ENVIRONMENT", "gcp-starter")
PINECONE_INDEX_NAME = os.getenv("PINECONE_INDEX_NAME", "jarvis-knowledge")
OLLAMA_BASE_URL = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434")
OLLAMA_MODEL = os.getenv("OLLAMA_MODEL", "llama3")

# Global instances
embedding_model = None
pinecone_index = None

def initialize_embeddings() -> SentenceTransformer:
    """Initialize and return the embedding model."""
    global embedding_model
    if embedding_model is None:
        print("Loading embedding model...")
        embedding_model = SentenceTransformer('all-MiniLM-L6-v2')
        print("Embedding model loaded successfully!")
    return embedding_model

def initialize_pinecone():
    """Initialize Pinecone and create/connect to index."""
    global pinecone_index
    
    if not PINECONE_API_KEY:
        print("WARNING: Pinecone API key not set. Vector storage will not work.")
        return None
    
    try:
        # Initialize Pinecone
        pc = Pinecone(api_key=PINECONE_API_KEY)
        
        # Check if index exists, create if not
        if PINECONE_INDEX_NAME not in pc.list_indexes().names():
            print(f"Creating Pinecone index: {PINECONE_INDEX_NAME}")
            pc.create_index(
                name=PINECONE_INDEX_NAME,
                dimension=384,  # all-MiniLM-L6-v2 embedding dimension
                metric='cosine',
                spec=ServerlessSpec(
                    cloud='aws',
                    region='us-east-1'
                )
            )
            print("Index created successfully!")
        
        # Connect to index
        pinecone_index = pc.Index(PINECONE_INDEX_NAME)
        print(f"Connected to Pinecone index: {PINECONE_INDEX_NAME}")
        return pinecone_index
    except Exception as e:
        print(f"Error initializing Pinecone: {e}")
        return None

def chunk_text(text: str, chunk_size: int = 500, chunk_overlap: int = 50) -> List[str]:
    """
    Split text into smaller chunks for processing.
    """
    text_splitter = RecursiveCharacterTextSplitter(
        chunk_size=chunk_size,
        chunk_overlap=chunk_overlap,
        length_function=len,
        separators=["\n\n", "\n", " ", ""]
    )
    chunks = text_splitter.split_text(text)
    return chunks

def store_documents(texts: List[str], metadata: Dict[str, Any] = None) -> bool:
    """
    Embed and store documents in Pinecone.
    """
    try:
        if pinecone_index is None:
            initialize_pinecone()
        
        if pinecone_index is None:
            print("Pinecone not initialized. Cannot store documents.")
            return False
        
        embeddings_model = initialize_embeddings()
        
        # Generate embeddings
        embeddings = embeddings_model.encode(texts)
        
        # Prepare vectors for upsert
        vectors = []
        for i, (text, embedding) in enumerate(zip(texts, embeddings)):
            vector_id = f"doc_{hash(text)}_{i}"
            vector_metadata = {"text": text}
            if metadata:
                vector_metadata.update(metadata)
            
            vectors.append({
                "id": vector_id,
                "values": embedding.tolist(),
                "metadata": vector_metadata
            })
        
        # Upsert to Pinecone
        pinecone_index.upsert(vectors=vectors)
        print(f"Stored {len(vectors)} document chunks in Pinecone")
        return True
    except Exception as e:
        print(f"Error storing documents: {e}")
        return False

def retrieve_context(query: str, top_k: int = 5) -> List[str]:
    """
    Retrieve relevant context from Pinecone based on query.
    """
    try:
        if pinecone_index is None:
            initialize_pinecone()
        
        if pinecone_index is None:
            print("Pinecone not initialized. Returning empty context.")
            return []
        
        embeddings_model = initialize_embeddings()
        
        # Generate query embedding
        query_embedding = embeddings_model.encode(query)
        
        # Query Pinecone
        results = pinecone_index.query(
            vector=query_embedding.tolist(),
            top_k=top_k,
            include_metadata=True
        )
        
        # Extract text from results
        contexts = [match["metadata"]["text"] for match in results["matches"]]
        print(f"Retrieved {len(contexts)} relevant contexts")
        return contexts
    except Exception as e:
        print(f"Error retrieving context: {e}")
        return []

async def generate_response(user_message: str, context: List[str] = None) -> str:
    """
    Generate response using Ollama LLaMA with optional context from RAG.
    """
    try:
        # Build prompt
        if context and len(context) > 0:
            context_text = "\n\n".join(context)
            prompt = f"""You are an enterprise AI assistant. Use the context below to answer the user's question.

Context:
{context_text}

User Question:
{user_message}

Answer clearly and professionally. If the context doesn't contain relevant information, still try to be helpful based on your general knowledge."""
        else:
            prompt = f"""You are an enterprise AI assistant. Answer the user's question clearly and professionally.

User Question:
{user_message}"""
        
        # Call Ollama API
        async with httpx.AsyncClient(timeout=120.0) as client:
            response = await client.post(
                f"{OLLAMA_BASE_URL}/api/generate",
                json={
                    "model": OLLAMA_MODEL,
                    "prompt": prompt,
                    "stream": False
                }
            )
            
            if response.status_code == 200:
                result = response.json()
                return result.get("response", "I apologize, but I couldn't generate a response.")
            else:
                return f"Error: Unable to connect to LLM service (status {response.status_code})"
    except httpx.ConnectError:
        return "Error: Unable to connect to Ollama. Please ensure Ollama is running with 'ollama serve' and the llama3 model is installed."
    except Exception as e:
        print(f"Error generating response: {e}")
        return f"Error generating response: {str(e)}"

# Initialize on module load
try:
    initialize_embeddings()
    initialize_pinecone()
except Exception as e:
    print(f"Warning: Error during initialization: {e}")
