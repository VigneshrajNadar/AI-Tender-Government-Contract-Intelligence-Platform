#!/bin/bash
export PYTHONPATH=$(pwd)/backend
(cd backend && uvicorn main:app --port 8000 > backend.log 2>&1) &
(cd frontend && npm run dev > frontend.log 2>&1) &
echo "Servers started."
