# 🤖 ML Assignment Service

Intelligent task assignment service for FlowFrame using machine learning.

## 🚀 Quick Start

### Prerequisites

- Python 3.11+
- Node.js backend running on port 8000
- Docker (optional)

### 1. Install Dependencies

```bash
cd flow-frame/ai-services/ml-assignment
pip install -r requirements.txt
```

### 2. Set Environment Variables

Create a `.env` file:

```bash
# Service Configuration
ML_SERVICE_PORT=8001
ML_SERVICE_HOST=0.0.0.0
LOG_LEVEL=INFO

# Node.js Backend Integration
MERN_API_BASE_URL=http://localhost:8000

# Database Configuration
MONGODB_URI=mongodb://localhost:27017/flowframe

# ML Model Configuration
ST_MODEL=all-MiniLM-L6-v2

# Assignment Scoring Weights (0.0 - 1.0)
SKILL_WEIGHT=0.4
WORKLOAD_WEIGHT=0.25
EXPERIENCE_WEIGHT=0.2
PRIORITY_WEIGHT=0.15

# Team Configuration
MAX_WORKLOAD=8
```

### 3. Start the Service

```bash
python main.py
```

### 4. Verify Setup

```bash
# Test imports and basic functionality
python test_step1.py

# Manual health check
curl http://localhost:8001/health
```

## 📊 API Endpoints

### Health & Status

- `GET /health` - Health check
- `GET /status` - Detailed service status
- `GET /` - Service information

### Available in Future Steps

- `POST /assign-task` - Assign single task (Step 2+)
- `POST /assign-sprint` - Bulk assign sprint (Step 2+)
- `GET /team-analytics` - Team insights (Step 2+)

## 🐳 Docker Usage

### Build Container

```bash
docker build -t ml-assignment .
```

### Run Container

```bash
docker run -p 8001:8001 \
  -e MERN_API_BASE_URL=http://host.docker.internal:8000 \
  ml-assignment
```

## 📁 Project Structure

```
ml-assignment/
├── main.py                    # FastAPI entry point
├── requirements.txt          # Python dependencies
├── Dockerfile               # Container configuration
├── README.md                # This file
├── models/
│   ├── __init__.py
│   └── task_assignment_model.py  # Core ML logic (basic structure)
├── api/
│   ├── __init__.py
│   ├── assignment_routes.py      # API endpoints
│   └── data_mapper.py           # Node.js → Python data adapter
├── utils/
│   ├── __init__.py
│   └── config.py               # Configuration management
└── data/
    └── users.csv              # Mock user data
```

## 🔄 Integration with MERN Stack

The ML service integrates with your existing FlowFrame architecture:

```
React Frontend (3000)
    ↓
Node.js Server (8000)
    ↓
ML Assignment Service (8001)
    ↓
MongoDB (27017)
```

## 🔧 Troubleshooting

### Service won't start

- Check Python version: `python --version` (should be 3.11+)
- Install dependencies: `pip install -r requirements.txt`
- Check port availability: `lsof -i :8001`

### Health check fails

- Ensure service is running: `python main.py`
- Check firewall settings
- Verify port 8001 is not blocked

### Node.js communication fails

- Start Node.js backend: `cd server && npm start`
- Verify backend health: `curl http://localhost:8000/api/hello`
- Check MERN_API_BASE_URL in config

### Docker build fails

- Update Docker to latest version
- Check Dockerfile syntax
- Ensure sufficient disk space

## 📝 Logs

The service uses structured JSON logging. Check logs for detailed information:

```bash
python main.py 2>&1 | grep -E "(ERROR|WARN|INFO)"
```
