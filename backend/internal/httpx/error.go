package httpx

import (
	"context"
	"errors"
	"fmt"
	"net/http"

	"github.com/lib/pq"

	"github.com/alwismt/eneba/internal/logger"
)

var (
	ErrInvalidRequest = fmt.Errorf("invalid_request")
	ErrInvalidCountry = errors.New("invalid_country")

	ErrInternalServer = fmt.Errorf("internal_server_error")
	ErrUserNotFound   = errors.New("user_not _found")
	ErrUnauthorized   = errors.New("unauthorized")
	ErrForbidden      = errors.New("forbidden")
	ErrBadRequest     = errors.New("bad_request")

	ErrInvalidOptionValues     = errors.New("Invalid option values for this product")
	ErrDuplicateOptionValueID  = errors.New("Duplicate option value selected")
	ErrMultipleValuesForOption = errors.New("Only one value can be selected per option")
	ErrOptionValueNotFound     = errors.New("Option value does not exist")
)

var (
	ErrUserAlreadyExists = fmt.Errorf("USER_ALREADY_EXISTS")
)

// SendError return http.StatusBadRequest with an error message
func SendError(w http.ResponseWriter, err error) {
	if err == nil {
		if nErr := SendJson(w, http.StatusBadRequest, nil); nErr != nil {
			_ = logger.Error(context.Background(), nErr, "Failed to send json response")
		}
		return
	}

	if nErr := SendJson(w, http.StatusBadRequest, &StatusResponse{Status: "error", Message: ParseError(err)}); nErr != nil {
		_ = logger.Error(context.Background(), nErr, "Failed to send json response")
	}
}

//func SendUnAuthorized(w http.ResponseWriter) {
//	DeleteSessionCookies(w)
//	if err := SendJson(w, http.StatusUnauthorized, &StatusResponse{Status: "error", Message: ErrUnauthorized.Error()}); err != nil {
//		_ = logger.Error(context.Background(), err, "Failed to send json response")
//	}
//}

func SendForbidden(w http.ResponseWriter) {
	if err := SendJson(w, http.StatusForbidden, &StatusResponse{Status: "error", Message: ErrForbidden.Error()}); err != nil {
		_ = logger.Error(context.Background(), err, "Failed to send json response")
	}
}

func SendNotFound(w http.ResponseWriter) {
	if err := SendJson(w, http.StatusNotFound, map[string]string{"message": "Resource not found"}); err != nil {
		_ = logger.Error(context.Background(), err, "Failed to send json response")
	}
	return
}

func ParseError(err error) string {
	if err == nil {
		return "Something went wrong"
	}

	var pqErr *pq.Error
	if errors.As(err, &pqErr) {
		fmt.Println(pqErr.Code)
		fmt.Println()
		fmt.Println()
		fmt.Println()
		switch pqErr.Code {
		case "23503":
			return "Referenced item does not exist"

		case "23502":
			return "A required value is missing"

		case "23514":
			return "Invalid value"

		default:
			return "Something went wrong"
		}
	}

	switch {
	case errors.Is(err, ErrInvalidOptionValues),
		errors.Is(err, ErrDuplicateOptionValueID),
		errors.Is(err, ErrMultipleValuesForOption),
		errors.Is(err, ErrOptionValueNotFound):
		return err.Error()
	}

	return "Something went wrong"
}
