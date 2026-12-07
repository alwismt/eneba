package config

import (
	"fmt"
	"strings"

	"github.com/kelseyhightower/envconfig"
)

type DigitalKeyEncryptionConfiguration struct {
	Secret string
}

func LoadDigitalKeyEncryptionConfig() (*DigitalKeyEncryptionConfiguration, error) {
	var wrapper struct {
		Secret string `envconfig:"digital_key_encryption_secret"`
	}
	if err := envconfig.Process("API", &wrapper); err != nil {
		return nil, fmt.Errorf("failed to load digital key encryption configuration: %w", err)
	}

	return &DigitalKeyEncryptionConfiguration{
		Secret: strings.TrimSpace(wrapper.Secret),
	}, nil
}
