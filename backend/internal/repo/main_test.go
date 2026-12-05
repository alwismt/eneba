package repo_test

import (
	"context"
	"os"
	"testing"

	"github.com/jmoiron/sqlx"

	"github.com/alwismt/eneba/internal/repo"
	"github.com/alwismt/eneba/internal/testkit"
)

var (
	ctx    context.Context
	ts     *testkit.TestSetup
	dbConn *sqlx.DB

	// Repos
	categoryRepo repo.CategoryRepo
)

func TestMain(m *testing.M) {
	ts = testkit.NewTestSetup()
	ts.ConnectDatabase()
	setupRepo()
	dbConn = ts.DB.RwDb
	ctx = ts.C

	code := m.Run()

	if dbConn != nil {
		_ = dbConn.Close()
	}
	os.Exit(code)
}

func setupRepo() {
	categoryRepo = repo.NewCategoryRepo(ts.DB)
}
