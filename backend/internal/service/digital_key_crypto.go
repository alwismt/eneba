package service

import (
	"context"
	"crypto/aes"
	"crypto/cipher"
	"crypto/sha256"
	"crypto/subtle"
	"encoding/base64"
	"errors"
	"strings"

	"github.com/alwismt/eneba/internal/logger"
)

var (
	ErrDigitalKeyEncryptionSecretMissing = errors.New("digital key encryption secret is not configured")
	ErrDigitalKeyEncryptionSecretInvalid = errors.New("digital key encryption secret must be Base64 for a 32-byte AES key")
	ErrDigitalKeyCiphertextInvalid       = errors.New("digital key ciphertext is invalid")
	ErrDigitalKeyFingerprintInvalid      = errors.New("digital key fingerprint does not match")
)

const aesGCMNonceSize = 12

func DecryptDigitalKey(encryptedKey, fingerprint []byte, secret string) (string, error) {
	if len(fingerprint) != sha256.Size {
		return "", logger.Error(context.Background(), ErrDigitalKeyFingerprintInvalid, "invalid fingerprint")
	}

	if len(encryptedKey) == 0 {
		return "", logger.Error(context.Background(), ErrDigitalKeyCiphertextInvalid, "invalid ciphertext length")
	}

	if len(encryptedKey) < aesGCMNonceSize+16 {
		return "", ErrDigitalKeyCiphertextInvalid
	}

	if strings.TrimSpace(secret) == "" {
		return "", ErrDigitalKeyEncryptionSecretMissing
	}

	aead, err := newDigitalKeyAEAD(secret)
	if err != nil {
		return "", err
	}

	nonce := encryptedKey[:aesGCMNonceSize]
	ciphertext := encryptedKey[aesGCMNonceSize:]
	plaintext, err := aead.Open(nil, nonce, ciphertext, nil)
	if err != nil {
		return "", logger.Error(context.Background(), err, "failed to decrypt digital key")
	}

	plaintextFingerprint := sha256.Sum256(plaintext)
	if subtle.ConstantTimeCompare(plaintextFingerprint[:], fingerprint) != 1 {
		return "", ErrDigitalKeyFingerprintInvalid
	}

	return string(plaintext), nil
}

func newDigitalKeyAEAD(secret string) (cipher.AEAD, error) {
	secret = strings.TrimSpace(secret)
	if secret == "" {
		return nil, ErrDigitalKeyEncryptionSecretMissing
	}

	key, err := base64.StdEncoding.DecodeString(secret)
	if err != nil || len(key) != 32 {
		return nil, ErrDigitalKeyEncryptionSecretInvalid
	}

	block, err := aes.NewCipher(key)
	if err != nil {
		return nil, ErrDigitalKeyEncryptionSecretInvalid
	}

	aead, err := cipher.NewGCM(block)
	if err != nil {
		return nil, ErrDigitalKeyEncryptionSecretInvalid
	}

	return aead, nil
}
