package httpx

import (
	"encoding/json"
	"errors"
	"net/http"

	"github.com/alwismt/eneba/internal/logger"
)

func MustDecodeJson(w http.ResponseWriter, r *http.Request, i any) error {
	decoder := json.NewDecoder(r.Body)
	decoder.DisallowUnknownFields()

	if err := decoder.Decode(i); err != nil {
		_ = logger.Error(r.Context(), err, "failed to decode body")

		var typeErr *json.UnmarshalTypeError
		if errors.As(err, &typeErr) {
			field := typeErr.Field
			message := "Invalid value"

			_ = SendJson(w, http.StatusBadRequest, map[string]string{
				field: message,
			})
			return err
		}
		SendInvalidData(w)
		return err
	}

	return nil
}
