.PHONY: mock test format

mock:
	mockery

test:
	go test -tags=test ./...

format:
	gofmt -w .
