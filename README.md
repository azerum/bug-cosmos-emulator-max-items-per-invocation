Requires:

- node v22
- func CLI
- Docker

# Running:

```
docker compose up
```

```
npm start
```

Open http://localhost:8081/api/http in browser

# Expected output:

Change feed trigger runs two times, with complete items of
each transaction:

- partitionKey=<first>, id=A
- partitionKey=<first>, id=B

Then:

- partitionKey=<second>, id=C
- partitionKey=<second>, id=D

# Actual output:

Trigger runs once per each document
