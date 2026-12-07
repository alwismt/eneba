package service

import (
	"crypto/sha256"
	"testing"

	"github.com/stretchr/testify/require"
)

func TestDecryptDigitalKeyRejectsInvalidCiphertext(t *testing.T) {
	secret := testDigitalKeyEncryptionSecret(t)
	fingerprint := sha256.Sum256([]byte("expected-key"))

	_, err := DecryptDigitalKey([]byte("short"), fingerprint[:], secret)

	require.ErrorIs(t, err, ErrDigitalKeyCiphertextInvalid)
}

func TestDecryptDigitalKeyDoesNotTreatPlaintextAsEncrypted(t *testing.T) {
	plaintext := []byte("legacy-plaintext-key")
	fingerprint := sha256.Sum256(plaintext)

	_, err := DecryptDigitalKey(plaintext, fingerprint[:], testDigitalKeyEncryptionSecret(t))

	require.ErrorIs(t, err, ErrDigitalKeyCiphertextInvalid)
}
