FROM golang:1.27-alpine AS builder

WORKDIR /app

COPY backend/go.mod backend/go.sum ./
RUN go mod download

COPY backend/ .

RUN CGO_ENABLED=0 GOOS=linux go build -o server ./cmd/eneba-api

FROM alpine:3.22

WORKDIR /app

COPY --from=builder /app/server .

EXPOSE 4001

CMD ["./server"]
