package config

import (
	"fmt"
	"strings"

	"github.com/kelseyhightower/envconfig"
)

type StripeConfiguration struct {
	WebhookSecret string `envconfig:"webhook_secret" required:"true"`
}

func LoadStripeConfiguration() (*StripeConfiguration, error) {
	var wrapper struct {
		Stripe StripeConfiguration `envconfig:"stripe"`
	}
	if err := envconfig.Process("API", &wrapper); err != nil {
		return nil, fmt.Errorf("failed to load Stripe configuration: %w", err)
	}

	wrapper.Stripe.WebhookSecret = strings.TrimSpace(wrapper.Stripe.WebhookSecret)
	if wrapper.Stripe.WebhookSecret == "" {
		return nil, fmt.Errorf("Stripe webhook secret is required")
	}

	return &wrapper.Stripe, nil
}
