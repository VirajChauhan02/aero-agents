FROM node:22-bookworm-slim
ENV DEBIAN_FRONTEND=noninteractive PYTHONUNBUFFERED=1 PYTHONUTF8=1
RUN apt-get update && apt-get install -y --no-install-recommends python3 python3-venv ca-certificates && rm -rf /var/lib/apt/lists/* \
 && python3 -m venv /opt/aero-venv
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY ml/requirements.txt ./ml/requirements.txt
RUN /opt/aero-venv/bin/pip install --no-cache-dir -r ml/requirements.txt
COPY . .
ENV PYTHON_EXECUTABLE=/opt/aero-venv/bin/python
EXPOSE 3000
CMD ["npm", "start"]
