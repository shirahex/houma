FROM python:3.13-slim

WORKDIR /ai

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# The model is downloaded once, with the image. The service then works without internet.
ENV FASTEMBED_CACHE_PATH=/models
COPY app/similarity.py app/similarity.py
RUN python -c "from app.similarity import load_model; load_model(download=True)"

COPY . .

EXPOSE 8000
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
