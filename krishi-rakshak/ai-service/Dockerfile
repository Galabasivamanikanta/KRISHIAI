FROM python:3.11-slim

WORKDIR /app

# System deps (if tensorflow/pillow require compilation in your environment)
RUN apt-get update \
  && apt-get install -y --no-install-recommends build-essential \
  && rm -rf /var/lib/apt/lists/*

# Install python deps
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy app
COPY . .

# Ensure local imports work
ENV PYTHONPATH=/app

EXPOSE 8000

# Single command to start service
CMD ["sh", "-c", "npm start . 2>/dev/null || uvicorn main:app --host 0.0.0.0 --port 8000"]

