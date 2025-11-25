#!/usr/bin/env bash
set -e
echo "Waiting for backend..."
for i in {1..20}; do
  if curl -s http://localhost:3001/health | grep -q ok; then break; fi
  sleep 1
done
echo "Backend is up"
echo "Creating resource..."
curl -s -X POST http://localhost:3001/api/resources -H 'Content-Type: application/json' -d '{ "code":"LASER-1", "type":"machine", "subtype":"laser" }' | jq
echo "Creating production order..."
P=$(curl -s -X POST http://localhost:3001/api/production/orders -H 'Content-Type: application/json' -d '{ "prod_number":"P-200","qty_plan":5 }' | jq -r .prod_id)
echo "Created prod id: $P"
echo "Adding operation..."
curl -s -X POST http://localhost:3001/api/production/$P/operations -H 'Content-Type: application/json' -d '{ "op_seq":10, "op_code":"LAS", "description":"Laser cut", "required_resource_type":"laser", "est_time_minutes":1 }' | jq
echo "Run scheduler..."
curl -s -X POST http://localhost:3001/api/scheduler/run -H 'Content-Type: application/json' -d '{}' | jq
echo "Create GRPO..."
curl -s -X POST http://localhost:3001/api/warehouse/grpo -H 'Content-Type: application/json' -d '{ "po":"PO-500", "lines":[{"item":"RM-001","qty":10,"bin":"BIN-A"}] }' | jq
echo "Process postings..."
curl -s -X POST http://localhost:3001/api/worker/process-postings | jq
echo "Smoke tests finished."
