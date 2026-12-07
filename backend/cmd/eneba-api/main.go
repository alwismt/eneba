package main

import (
	"context"
	"net/http"
	"os"
	"os/signal"
	"syscall"

	"github.com/alwismt/eneba/eneba-pkg/app"
	"github.com/alwismt/eneba/eneba-pkg/routers"
	"github.com/alwismt/eneba/internal/helper"
	"github.com/alwismt/eneba/internal/logger"
	"github.com/alwismt/eneba/internal/program"
)

func main() {
	ctx := context.Background()
	logger.Init()

	// Set application prefix for environment variable prefixing
	program.AppPrefix = "API"

	if err := helper.LoadEnv(ctx); err != nil {
		panic(err)
	}

	app.NewAppEnvironment()

	h := routers.CreateHandler()

	srv := &http.Server{
		Addr:    ":4001",
		Handler: h,
	}
	go func() {
		logger.Infof(ctx, "Server starting on %s", srv.Addr)
		if err := srv.ListenAndServe(); err != nil {
			logger.Fatal(ctx, err, "Server failed to start")
		}
	}()

	logger.Info(ctx, "Server started successfully")
	quit := make(chan os.Signal, 1)
	signal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)
	<-quit

	logger.Info(ctx, "Shutting down server...")
	if err := srv.Shutdown(ctx); err != nil {
		_ = logger.Errorf(ctx, err, "Server forced to shutdown")
	}

	logger.Info(ctx, "Server exited")
}
