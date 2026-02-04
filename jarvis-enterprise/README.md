# 🤖 Enterprise AI Assistant - Jarvis

A full-stack AI-powered personal assistant platform with self-hosted LLaMA, Retrieval Augmented Generation (RAG), and enterprise-grade features.

## 🌟 Features

- ✅ **Self-Hosted LLM** - LLaMA 3 via Ollama
- ✅ **RAG Pipeline** - Knowledge retrieval using Pinecone vector database
- ✅ **JWT Authentication** - Secure user authentication with bcrypt
- ✅ **Chat Interface** - Modern ChatGPT-like UI with markdown support
- ✅ **Document Upload** - Process PDFs and text files for knowledge base
- ✅ **Chat History** - Persistent conversation sessions
- ✅ **Context-Aware** - Answers based on uploaded documents
- ✅ **Dark Theme** - Beautiful, responsive UI with animations

## 🏗️ Architecture

```
┌─────────────────┐
│   Frontend      │  React + Vite
│   (Port 5173)   │  - Login/Signup
└────────┬────────┘  - Chat Interface
         │           - Document Upload
         ▼
┌─────────────────┐
│   Backend       │  FastAPI + Python
│   (Port 8000)   │  - Authentication
└────────┬────────┘  - RAG Pipeline
         │           - API Endpoints
         ▼
┌─────────────────────────────────┐
│       AI Layer                  │
├─────────────┬───────────────────┤
│   LLaMA 3   │    Pinecone       │
│   (Ollama)  │  (Vector DB)      │
└─────────────┴───────────────────┘
```

## 📋 Prerequisites

### System Requirements
- **RAM**: 16GB+ recommended (for LLaMA 3)
- **Disk Space**: 10GB+ for model storage
- **GPU**: Optional but recommended (NVIDIA with CUDA)
- **OS**: Windows, macOS, or Linux

### Required Software
- Python 3.9+
- Node.js 18+
- Git

## 🚀 Setup Instructions

### Step 1: Clone the Repository

```bash
cd c:\Users\venky\OneDrive\Desktop\mca_rvce\diligent
# The project is already created in jarvis-enterprise/
cd jarvis-enterprise
```

### Step 2: Set Up Pinecone

1. **Create a Pinecone Account**
   - Visit [https://www.pinecone.io/](https://www.pinecone.io/)
   - Sign up for a free account

2. **Get Your API Key**
   - Go to [console.pinecone.io](https://console.pinecone.io/)
   - Navigate to "API Keys"
   - Copy your API key

3. **Note Your Environment**
   - Your environment will be shown in the console (e.g., `gcp-starter`, `us-east-1-aws`)

### Step 3: Install Ollama

#### Windows:
1. Download Ollama from [https://ollama.ai/download](https://ollama.ai/download)
2. Run the installer
3. Open PowerShell and verify installation:
   ```powershell
   ollama --version
   ```

#### macOS:
```bash
brew install ollama
```

#### Linux:
```bash
curl -fsSL https://ollama.ai/install.sh | sh
```

### Step 4: Download LLaMA 3 Model

```bash
# Pull the LLaMA 3 model (this will download ~4.7GB)
ollama pull llama3

# Start Ollama server (if not already running)
ollama serve
```

**Note**: Ollama will run on `http://localhost:11434`

### Step 5: Backend Setup

1. **Navigate to backend directory**:
   ```bash
   cd backend
   ```

2. **Create Python virtual environment**:
   ```powershell
   # Windows
   python -m venv venv
   venv\Scripts\activate

   # macOS/Linux
   python3 -m venv venv
   source venv/bin/activate
   ```

3. **Install dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

4. **Create `.env` file**:
   ```bash
   # Copy the example file
   copy .env.example .env  # Windows
   # cp .env.example .env  # macOS/Linux
   ```

5. **Edit `.env` file** with your credentials:
   ```env
   # JWT Configuration
   SECRET_KEY=your-super-secret-key-change-this-to-something-random-and-secure
   ALGORITHM=HS256
   ACCESS_TOKEN_EXPIRE_MINUTES=1440

   # Pinecone Configuration
   PINECONE_API_KEY=your-pinecone-api-key-from-step-2
   PINECONE_ENVIRONMENT=gcp-starter
   PINECONE_INDEX_NAME=jarvis-knowledge

   # Ollama Configuration
   OLLAMA_BASE_URL=http://localhost:11434
   OLLAMA_MODEL=llama3

   # Database
   DATABASE_URL=sqlite:///./jarvis.db
   ```

6. **Run the backend**:
   ```bash
   python main.py
   ```

   Or with uvicorn:
   ```bash
   uvicorn main:app --reload
   ```

   Backend will be available at: **http://localhost:8000**

### Step 6: Frontend Setup

1. **Open a new terminal** and navigate to frontend:
   ```bash
   cd ../frontend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start the development server**:
   ```bash
   npm run dev
   ```

   Frontend will be available at: **http://localhost:5173**

## 🎯 Usage

### 1. Create an Account
1. Navigate to [http://localhost:5173](http://localhost:5173)
2. Click "Sign up"
3. Enter your email, username, and password
4. You'll be automatically logged in

### 2. Upload Documents
1. Click the "📄 Upload Document" button
2. Select a PDF or TXT file
3. The document will be processed and stored in Pinecone
4. You can now ask questions about the document content

### 3. Chat with AI
1. Type your message in the input box
2. Press Enter or click the send button
3. The AI will retrieve relevant context from your documents
4. Get intelligent, context-aware responses

### 4. Manage Chat History
- All conversations are saved
- Click on previous chats in the sidebar to view history
- Start a new chat with the "+ New Chat" button

## 📚 API Documentation

Once the backend is running, visit:
- **Swagger UI**: [http://localhost:8000/docs](http://localhost:8000/docs)
- **ReDoc**: [http://localhost:8000/redoc](http://localhost:8000/redoc)

### Key Endpoints

#### Authentication
- `POST /signup` - Register new user
- `POST /login` - Login and get JWT token
- `GET /me` - Get current user profile

#### Chat
- `POST /chat` - Send message and get AI response
- `GET /history` - Get all chat sessions
- `GET /history/{session_id}` - Get messages for specific session

#### Documents
- `POST /upload-doc` - Upload and process documents (PDF/TXT)

## 🔧 Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `SECRET_KEY` | JWT secret key | Required |
| `PINECONE_API_KEY` | Pinecone API key | Required |
| `PINECONE_ENVIRONMENT` | Pinecone environment | `gcp-starter` |
| `PINECONE_INDEX_NAME` | Pinecone index name | `jarvis-knowledge` |
| `OLLAMA_BASE_URL` | Ollama API endpoint | `http://localhost:11434` |
| `OLLAMA_MODEL` | LLM model name | `llama3` |
| `DATABASE_URL` | SQLite database path | `sqlite:///./jarvis.db` |

### Customization

#### Change LLM Model
You can use different Ollama models:
```bash
# List available models
ollama list

# Pull a different model
ollama pull llama2
ollama pull mistral
ollama pull codellama

# Update .env
OLLAMA_MODEL=mistral
```

#### Adjust Chunk Size
Edit `backend/rag_pipeline.py`:
```python
def chunk_text(text: str, chunk_size: int = 500, chunk_overlap: int = 50):
    # Modify chunk_size and chunk_overlap as needed
```

#### Change Context Retrieval
Edit `backend/main.py`:
```python
# Retrieve more or fewer context chunks
context = retrieve_context(request.message, top_k=5)  # Change top_k
```

## 🧪 Testing

### Test Backend Health
```bash
curl http://localhost:8000/health
```

### Test Authentication
```bash
# Signup
curl -X POST http://localhost:8000/signup \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","username":"testuser","password":"password123"}'

# Login
curl -X POST http://localhost:8000/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
```

### Test Chat (with token)
```bash
curl -X POST http://localhost:8000/chat \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{"message":"Hello, how are you?"}'
```

## 🐛 Troubleshooting

### Ollama Connection Error
**Error**: "Unable to connect to Ollama"

**Solutions**:
1. Check if Ollama is running:
   ```bash
   ollama list
   ```
2. Start Ollama server:
   ```bash
   ollama serve
   ```
3. Verify the model is installed:
   ```bash
   ollama pull llama3
   ```

### Pinecone Errors
**Error**: "Pinecone API key not set"

**Solutions**:
1. Verify `.env` file exists in `backend/` directory
2. Check that `PINECONE_API_KEY` is set correctly
3. Ensure no extra spaces in the API key

### Frontend Can't Connect to Backend
**Error**: Network errors or CORS issues

**Solutions**:
1. Ensure backend is running on port 8000
2. Check that frontend proxy is configured in `vite.config.js`
3. Restart both frontend and backend servers

### Python Package Installation Errors
**Error**: Dependency conflicts

**Solutions**:
```bash
# Create a fresh virtual environment
python -m venv venv_new
venv_new\Scripts\activate  # Windows
pip install --upgrade pip
pip install -r requirements.txt
```

### Large Model Download Issues
**Error**: Ollama download fails

**Solutions**:
- Ensure stable internet connection
- Check available disk space (need 10GB+)
- Try downloading in parts:
  ```bash
  ollama pull llama3:latest --verbose
  ```

## 📊 Project Structure

```
jarvis-enterprise/
├── backend/
│   ├── main.py              # FastAPI application
│   ├── auth.py              # Authentication utilities
│   ├── database.py          # Database configuration
│   ├── models.py            # SQLAlchemy models
│   ├── rag_pipeline.py      # RAG implementation
│   ├── requirements.txt     # Python dependencies
│   ├── .env.example         # Environment template
│   └── jarvis.db           # SQLite database (created on first run)
│
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Signup.jsx
│   │   │   └── Chat.jsx
│   │   ├── components/
│   │   │   ├── ChatBox.jsx
│   │   │   └── MessageBubble.jsx
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   ├── api.js
│   │   └── index.css
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
├── .gitignore
└── README.md
```

## 🐳 Docker Deployment

### Quick Start with Docker

The easiest way to run the backend is using Docker:

1. **Ensure Ollama is running on your host machine**:
   ```bash
   ollama serve
   ollama pull llama3
   ```

2. **Create environment file**:
   ```bash
   # Copy the Docker environment template
   copy .env.docker.example .env  # Windows
   # cp .env.docker.example .env  # macOS/Linux
   
   # Edit .env with your credentials
   ```

3. **Build and run with Docker Compose**:
   ```bash
   docker-compose up -d
   ```

   Backend will be available at: **http://localhost:8000**

4. **View logs**:
   ```bash
   docker-compose logs -f backend
   ```

5. **Stop the services**:
   ```bash
   docker-compose down
   ```

### Docker Configuration

**Important Notes**:
- Database is persisted in `backend/data/jarvis.db` via Docker volume
- Ollama must be running on your host machine
- On Windows/Mac: Use `host.docker.internal:11434` for Ollama URL
- On Linux: You may need to use your actual host IP (e.g., `192.168.1.x:11434`)

**Environment Variables** (`.env` file):
```env
SECRET_KEY=your-random-secret-key
PINECONE_API_KEY=your-pinecone-api-key
PINECONE_ENVIRONMENT=gcp-starter
OLLAMA_BASE_URL=http://host.docker.internal:11434
OLLAMA_MODEL=llama3
```

### Development with Docker

For development with hot reload:

1. Uncomment the volume mount in `docker-compose.yml`:
   ```yaml
   volumes:
     - ./backend:/app  # Uncomment this line
   ```

2. Run with rebuild:
   ```bash
   docker-compose up --build
   ```

### Docker Commands Cheat Sheet

```bash
# Build and start
docker-compose up -d

# View logs
docker-compose logs -f backend

# Restart backend
docker-compose restart backend

# Stop all services
docker-compose down

# Rebuild after code changes
docker-compose up --build -d

# Remove everything including volumes
docker-compose down -v

# Execute commands in running container
docker-compose exec backend python -c "from database import init_db; init_db()"
```

## 🚀 Traditional Deployment

### Backend (Render/Railway/Fly.io)
```bash
# Add a Procfile
echo "web: uvicorn main:app --host 0.0.0.0 --port $PORT" > backend/Procfile

# Set environment variables on your platform
# Deploy using platform's CLI or web interface
```

### Frontend (Vercel/Netlify)
```bash
cd frontend
npm run build

# Deploy the 'dist' folder
# Configure environment variable: VITE_API_URL=https://your-backend-url.com
```

## 🤝 Contributing

This is a demonstration project. To extend it:

1. **Add Streaming Responses**:
   - Modify `generate_response()` to use Ollama's streaming API
   - Update frontend to handle Server-Sent Events (SSE)

2. **Multi-Modal Support**:
   - Add image upload and processing
   - Integrate vision models

3. **Advanced RAG**:
   - Implement conversation history in context
   - Add re-ranking for better retrieval
   - Use hybrid search (keyword + semantic)

4. **Production Features**:
   - Add rate limiting
   - Implement proper logging
   - Add monitoring and analytics
   - Use PostgreSQL instead of SQLite

## 📝 License

This project is created for educational purposes.

## 🙏 Acknowledgments

- **LangChain** - RAG framework
- **Ollama** - Self-hosted LLM platform
- **Pinecone** - Vector database
- **FastAPI** - Modern Python web framework
- **React** - Frontend library

## 📧 Support

For issues or questions:
1. Check the troubleshooting section
2. Review API documentation at `/docs`
3. Ensure all prerequisites are installed correctly

---

**Built with ❤️ using modern AI technology**
