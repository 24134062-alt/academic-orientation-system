# AcadPath Backend - Dockerfile
FROM python:3.11-slim

WORKDIR /app

# Install dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy source code
COPY . .

# Create database directory
RUN mkdir -p /app/data

# Environment variables
ENV DATABASE_URL=sqlite:///./data/acadpath.db
ENV SECRET_KEY=your-production-secret-key-change-this

# Expose port
EXPOSE 8000

# Run server
CMD ["uvicorn", "main_v2:app", "--host", "0.0.0.0", "--port", "8000"]
