package cart_test

import (
	"os"
	"testing"

	"github.com/alwismt/eneba/eneba-pkg/testkit"
)

var ts *testkit.TestSetup

func TestMain(m *testing.M) {
	ts = testkit.NewTestSetup()
	code := m.Run()
	ts.Close()
	os.Exit(code)
}
