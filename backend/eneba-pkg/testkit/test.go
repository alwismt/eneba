//go:build test

package testkit

import (
	"net/http/httptest"

	"github.com/alwismt/eneba/eneba-pkg/app"
	"github.com/alwismt/eneba/eneba-pkg/routers"
	"github.com/alwismt/eneba/internal/testkit"
)

func NewTestSetup() *TestSetup {
	ts := new(TestSetup)
	ts.TestSetup = testkit.NewTestSetup()
	ts.ConnectDatabase()
	ts.S = CreateServer()

	return ts
}

type TestSetup struct {
	*testkit.TestSetup
	S *httptest.Server
}

func (t TestSetup) Close() {
	if t.DB != nil {
		_ = t.DB.Close()
	}
	if t.S != nil {
		t.S.Close()
	}
}

func CreateServer() *httptest.Server {
	app.NewAppEnvironment()
	return httptest.NewServer(routers.CreateHandler())
}
