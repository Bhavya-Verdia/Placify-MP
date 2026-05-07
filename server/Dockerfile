FROM python:3.12-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Pre-download NLTK models at build time so they are baked into the image.
# This avoids runtime downloads and eliminates outbound network calls on first request.
RUN python -c "\
import nltk; \
nltk.download('punkt', quiet=True); \
nltk.download('punkt_tab', quiet=True); \
nltk.download('wordnet', quiet=True); \
nltk.download('stopwords', quiet=True)"

COPY . .

RUN mkdir -p /app/data

EXPOSE 5000

CMD ["python", "main.py"]
