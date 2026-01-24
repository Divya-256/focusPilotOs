FROM python:3.10-slim

WORKDIR /app

# Copy requirements from backend folder
COPY backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy all backend code
COPY backend/ .

ENV PORT=8000
EXPOSE 8000

# Ensure the app can find its modules
ENV PYTHONPATH=/app

CMD ["python", "main.py"]
