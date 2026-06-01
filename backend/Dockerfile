FROM python:3.11-slim

WORKDIR /app

# Install system dependencies needed for psycopg2 and cryptography packages
RUN apt-get update && apt-get install -y \
    gcc \
    g++ \
    libpq-dev \
    libffi-dev \
    libssl-dev \
    && rm -rf /var/lib/apt/lists/*

# Upgrade pip first to avoid old pip resolution issues
RUN pip install --upgrade pip

# Install Python dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy application code
COPY . .

# Prepare startup script (must be done as root before switching user)
RUN chmod +x /app/start.sh

# Create non-root user and hand over ownership
RUN adduser --disabled-password --gecos '' appuser && chown -R appuser /app
USER appuser

EXPOSE 8000

CMD ["sh", "/app/start.sh"]
