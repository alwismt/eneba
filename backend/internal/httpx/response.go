package httpx

import (
	"errors"
	"net/http"
)

func SendInvalidData(w http.ResponseWriter) {
	SendError(w, errors.New("invalid error"))
}
