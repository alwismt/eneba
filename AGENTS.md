## Project Overview

This is a large-scale, multi-vendor digital marketplace application with:

- **Frontend:** React, TypeScript, Zustand for client-side state management, TanStack Query for server-state management and API integration, and Vite as the build system.
- **Backend:** Go services with PostgreSQL database.
- **Architecture:** Microservices with AWS integration.

## State Management

- Use **Zustand** for global client-side state, including shopping cart, wishlist, selected currency, and UI preferences.
- Use **TanStack Query** for backend API communication, server-state caching, loading states, error handling, refetching, and cache invalidation.
- Use React `useState` and `useReducer` for component-specific state.
- Do not duplicate server data in Zustand when it is already managed by TanStack Query.
- Keep API request logic separate from Zustand stores.

## Code Style & Standards

### Prettier Configuration
- Always use Prettier for code formatting
- Format on save is enabled for all supported file types
- Follow the existing .prettierrc configuration:
  - 2 spaces for indentation
  - Single quotes for strings
  - Semicolons required
  - 120 character line length
  - Trailing commas (ES5 style)
  - LF line endings
- Files matching .prettierignore patterns will not be formatted

### TypeScript/React Frontend
- Use functional components with hooks
- Prefer arrow functions for components
- Use MobX observables and actions properly
- Follow existing naming conventions (camelCase for variables, PascalCase for components)
- Use TypeScript strict mode - avoid `any` types
- Prefer composition over inheritance
- Use semantic HTML elements
- Follow accessibility guidelines
- Always format code with Prettier before committing

### Go Backend
- Follow Go idioms and best practices
- Use context.Context for request-scoped values
- Implement proper error handling with wrapped errors
- Use interfaces for dependency injection
- Follow the existing repository pattern
- Use proper logging with structured logging
- Implement proper transaction handling

### General Principles
- Write self-documenting code with clear variable names
- Keep functions small and focused (single responsibility)
- Use meaningful commit messages
- Write tests for new functionality
- Follow the existing architectural patterns
- Use dependency injection where appropriate

## File Organization
- Backend services in `backend/internal/service/`
- Repository layer in `backend/internal/repo/`
- Models in `backend/internal/model/`

## Testing
- Write unit tests for business logic
- Use integration tests for API endpoints
- Mock external dependencies
- Follow the existing test patterns in the codebase

## Security
- Validate all inputs
- Use parameterized queries for database operations
- Implement proper authentication and authorization
- Follow OWASP guidelines
- Sanitize user inputs

## Performance
- Implement proper pagination for large datasets
- Use database indexes appropriately
- Implement caching where beneficial
- Monitor and profile performance

## Documentation
- Write clear README files for new modules
- Document complex business logic
- Use JSDoc for TypeScript functions
- Update API documentation when changing endpoints

## Dependencies
- Keep dependencies up to date
- Use exact versions for critical dependencies
- Remove unused dependencies
- Prefer well-maintained libraries

## Error Handling
- Use proper error boundaries in React
- Implement graceful error handling in Go
- Log errors with appropriate context
- Provide user-friendly error messages

## Code Review
- Review for security vulnerabilities
- Check for performance issues
- Ensure proper error handling
- Verify test coverage
- Check for code duplication
