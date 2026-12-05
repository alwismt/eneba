package app

import (
	"context"

	"github.com/alwismt/eneba/internal/db"
	"github.com/alwismt/eneba/internal/logger"
)

var appEnv *applicationEnvironment

func Repository() *Repo {
	return appEnv.repo
}

func Service() *SVC {
	return appEnv.service
}

type applicationEnvironment struct {
	dbConn  *db.DatabaseConnection
	repo    *Repo
	service *SVC
}

func NewAppEnvironment() {
	appEnv = new(applicationEnvironment)
	appEnv.dbConn = databaseConnection()
	appEnv.repo = NewRepository()
	appEnv.service = NewService()
}

func databaseConnection() *db.DatabaseConnection {
	ctx := context.Background()

	// Initialize database connection
	database, err := db.NewDatabaseConnection()
	if err != nil {
		logger.Fatal(ctx, err, "Failed to initialize database connection")
	}

	return database
}
