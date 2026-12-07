package config

import "testing"

func TestLoadDigitalKeyEncryptionConfigReadsSecret(t *testing.T) {
	t.Setenv("API_DIGITAL_KEY_ENCRYPTION_SECRET", "  base64-secret  ")

	configuration, err := LoadDigitalKeyEncryptionConfig()
	if err != nil {
		t.Fatalf("LoadDigitalKeyEncryptionConfig() error = %v", err)
	}
	if configuration.Secret != "base64-secret" {
		t.Fatalf("Secret = %q, want trimmed environment value", configuration.Secret)
	}
}

func TestLoadDigitalKeyEncryptionConfigAllowsMissingSecret(t *testing.T) {
	t.Setenv("API_DIGITAL_KEY_ENCRYPTION_SECRET", "")

	configuration, err := LoadDigitalKeyEncryptionConfig()
	if err != nil {
		t.Fatalf("LoadDigitalKeyEncryptionConfig() error = %v", err)
	}
	if configuration.Secret != "" {
		t.Fatalf("Secret = %q, want empty secret", configuration.Secret)
	}
}
