package repo_test

import (
	"context"
	"database/sql"
	"errors"
	"fmt"
	"math/rand"
	"testing"
	"uuid"

	"github.com/stretchr/testify/require"

	"github.com/alwismt/eneba/internal/model"
	"github.com/alwismt/eneba/internal/types"
)

func testCreateCategory(
	t *testing.T,
	parentID *uuid.UUID,
	name string,
	description *string,
	sortOrder uint,
	status types.CategoryStatus,
) *model.Category {
	t.Helper()

	category := new(model.Category)
	slug := fmt.Sprintf("test-cat-slug-%d", rand.Int())

	insertQuery := `INSERT INTO category (parent_id, name, slug, description, sort_order, status)
		VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`

	err := dbConn.QueryRowx(insertQuery, parentID, name, slug, description, sortOrder, status).StructScan(category)
	require.NoError(t, err)

	t.Cleanup(func() {
		_, err = dbConn.Exec("DELETE FROM category WHERE id = $1", category.ID)
		require.NoError(t, err)
	})

	return category
}

func findCategoryByID(categories model.Categories, id uuid.UUID) *model.Category {
	for _, category := range categories {
		if category.ID == id {
			return category
		}
	}
	return nil
}

func categoryIndex(categories model.Categories, id uuid.UUID) int {
	for i, category := range categories {
		if category.ID == id {
			return i
		}
	}
	return -1
}

func TestCategoryRepo_GetCategories(t *testing.T) {
	description := "test description"
	category := testCreateCategory(t, nil, "Test Category", &description, 1, types.CategoryStatusActive)
	require.NotNil(t, category)

	categories, err := categoryRepo.GetCategories(ctx)
	require.NoError(t, err)
	require.NotEmpty(t, categories)

	got := findCategoryByID(categories, category.ID)
	require.NotNil(t, got)
	require.Equal(t, category.ID, got.ID)
	require.Equal(t, category.Name, got.Name)
	require.Equal(t, category.Slug, got.Slug)
	require.Nil(t, got.ParentID)
	require.Nil(t, got.Description)
	require.Nil(t, got.Children)
	require.Equal(t, category.SortOrder, got.SortOrder)
	require.Equal(t, types.CategoryStatusActive, got.Status)
	require.False(t, got.CreatedAt.IsZero())
	require.True(t, got.UpdatedAt.IsZero())
}

func TestCategoryRepo_GetCategories_AllReturnedAreActive(t *testing.T) {
	_ = testCreateCategory(t, nil, "Active Category", nil, 1, types.CategoryStatusActive)
	_ = testCreateCategory(t, nil, "Inactive Category", nil, 2, types.CategoryStatusInactive)

	categories, err := categoryRepo.GetCategories(ctx)
	require.NoError(t, err)
	require.NotEmpty(t, categories)

	for _, category := range categories {
		require.Equal(t, types.CategoryStatusActive, category.Status)
	}
}

func TestCategoryRepo_GetCategories_WithParent(t *testing.T) {
	parent := testCreateCategory(t, nil, "Parent Category", nil, 1, types.CategoryStatusActive)
	child := testCreateCategory(t, &parent.ID, "Child Category", nil, 2, types.CategoryStatusActive)

	categories, err := categoryRepo.GetCategories(ctx)
	require.NoError(t, err)

	gotParent := findCategoryByID(categories, parent.ID)
	require.NotNil(t, gotParent)
	require.Nil(t, gotParent.ParentID)
	require.Nil(t, gotParent.Children)

	gotChild := findCategoryByID(categories, child.ID)
	require.NotNil(t, gotChild)
	require.NotNil(t, gotChild.ParentID)
	require.Equal(t, parent.ID, *gotChild.ParentID)
	require.Nil(t, gotChild.Children)
}

func TestCategoryRepo_GetCategories_ExcludesInactive(t *testing.T) {
	active := testCreateCategory(t, nil, "Active Sibling", nil, 1, types.CategoryStatusActive)
	inactive := testCreateCategory(t, nil, "Inactive Sibling", nil, 2, types.CategoryStatusInactive)

	categories, err := categoryRepo.GetCategories(ctx)
	require.NoError(t, err)

	require.NotNil(t, findCategoryByID(categories, active.ID))
	require.Nil(t, findCategoryByID(categories, inactive.ID))
}

func TestCategoryRepo_GetCategories_ActiveChildOfInactiveParent(t *testing.T) {
	inactiveParent := testCreateCategory(t, nil, "Inactive Parent", nil, 1, types.CategoryStatusInactive)
	activeChild := testCreateCategory(t, &inactiveParent.ID, "Active Child", nil, 2, types.CategoryStatusActive)

	categories, err := categoryRepo.GetCategories(ctx)
	require.NoError(t, err)

	require.Nil(t, findCategoryByID(categories, inactiveParent.ID))

	gotChild := findCategoryByID(categories, activeChild.ID)
	require.NotNil(t, gotChild)
	require.NotNil(t, gotChild.ParentID)
	require.Equal(t, inactiveParent.ID, *gotChild.ParentID)
}

func TestCategoryRepo_GetCategories_ActiveParentOfInactiveChild(t *testing.T) {
	activeParent := testCreateCategory(t, nil, "Active Parent", nil, 1, types.CategoryStatusActive)
	inactiveChild := testCreateCategory(t, &activeParent.ID, "Inactive Child", nil, 2, types.CategoryStatusInactive)

	categories, err := categoryRepo.GetCategories(ctx)
	require.NoError(t, err)

	require.NotNil(t, findCategoryByID(categories, activeParent.ID))
	require.Nil(t, findCategoryByID(categories, inactiveChild.ID))
}

func TestCategoryRepo_GetCategories_TwoInactiveRowsAbsent(t *testing.T) {
	inactive1 := testCreateCategory(t, nil, "Inactive One", nil, 1, types.CategoryStatusInactive)
	inactive2 := testCreateCategory(t, nil, "Inactive Two", nil, 2, types.CategoryStatusInactive)

	categories, err := categoryRepo.GetCategories(ctx)
	require.NoError(t, err)

	require.Nil(t, findCategoryByID(categories, inactive1.ID))
	require.Nil(t, findCategoryByID(categories, inactive2.ID))
}

func TestCategoryRepo_GetCategories_SameNameDifferentSlugs(t *testing.T) {
	first := testCreateCategory(t, nil, "Duplicate Name", nil, 1, types.CategoryStatusActive)
	second := testCreateCategory(t, nil, "Duplicate Name", nil, 2, types.CategoryStatusActive)

	categories, err := categoryRepo.GetCategories(ctx)
	require.NoError(t, err)

	require.NotNil(t, findCategoryByID(categories, first.ID))
	require.NotNil(t, findCategoryByID(categories, second.ID))
	require.NotEqual(t, first.Slug, second.Slug)
}

func TestCategoryRepo_GetCategories_OrderedBySortOrder(t *testing.T) {
	third := testCreateCategory(t, nil, "Sort Third", nil, 30, types.CategoryStatusActive)
	first := testCreateCategory(t, nil, "Sort First", nil, 10, types.CategoryStatusActive)
	second := testCreateCategory(t, nil, "Sort Second", nil, 20, types.CategoryStatusActive)

	categories, err := categoryRepo.GetCategories(ctx)
	require.NoError(t, err)

	firstIdx := categoryIndex(categories, first.ID)
	secondIdx := categoryIndex(categories, second.ID)
	thirdIdx := categoryIndex(categories, third.ID)

	require.GreaterOrEqual(t, firstIdx, 0)
	require.GreaterOrEqual(t, secondIdx, 0)
	require.GreaterOrEqual(t, thirdIdx, 0)
	require.Less(t, firstIdx, secondIdx)
	require.Less(t, secondIdx, thirdIdx)
}

func TestCategoryRepo_GetCategories_SameSortOrderBothPresent(t *testing.T) {
	first := testCreateCategory(t, nil, "Same Sort A", nil, 5, types.CategoryStatusActive)
	second := testCreateCategory(t, nil, "Same Sort B", nil, 5, types.CategoryStatusActive)

	categories, err := categoryRepo.GetCategories(ctx)
	require.NoError(t, err)

	require.NotNil(t, findCategoryByID(categories, first.ID))
	require.NotNil(t, findCategoryByID(categories, second.ID))
}

func TestCategoryRepo_GetCategories_SortOrderZero(t *testing.T) {
	category := testCreateCategory(t, nil, "Zero Sort", nil, 0, types.CategoryStatusActive)

	categories, err := categoryRepo.GetCategories(ctx)
	require.NoError(t, err)

	got := findCategoryByID(categories, category.ID)
	require.NotNil(t, got)
	require.Equal(t, uint(0), got.SortOrder)
}

func TestCategoryRepo_GetCategories_DescriptionAlwaysNil(t *testing.T) {
	description := "stored description"
	withDescription := testCreateCategory(t, nil, "With Description", &description, 1, types.CategoryStatusActive)
	withoutDescription := testCreateCategory(t, nil, "Without Description", nil, 2, types.CategoryStatusActive)

	categories, err := categoryRepo.GetCategories(ctx)
	require.NoError(t, err)

	gotWithDescription := findCategoryByID(categories, withDescription.ID)
	require.NotNil(t, gotWithDescription)
	require.Nil(t, gotWithDescription.Description)

	gotWithoutDescription := findCategoryByID(categories, withoutDescription.ID)
	require.NotNil(t, gotWithoutDescription)
	require.Nil(t, gotWithoutDescription.Description)
}

func TestCategoryRepo_GetCategories_CanceledContext(t *testing.T) {
	canceledCtx, cancel := context.WithCancel(ctx)
	cancel()

	categories, err := categoryRepo.GetCategories(canceledCtx)
	require.Error(t, err)
	require.Nil(t, categories)
	require.ErrorContains(t, err, "failed to get categories")
	require.True(t, errors.Is(err, context.Canceled))
}

func TestCategoryRepo_GetCategoryById(t *testing.T) {
	description := "category description"
	category := testCreateCategory(t, nil, "Get By Id Active", &description, 3, types.CategoryStatusActive)

	got, err := categoryRepo.GetCategoryById(ctx, category.ID)
	require.NoError(t, err)
	require.NotNil(t, got)
	require.Equal(t, category.ID, got.ID)
	require.Equal(t, category.Name, got.Name)
	require.Equal(t, category.Slug, got.Slug)
	require.Nil(t, got.ParentID)
	require.NotNil(t, got.Description)
	require.Equal(t, description, *got.Description)
	require.Equal(t, category.SortOrder, got.SortOrder)
	require.Equal(t, types.CategoryStatusActive, got.Status)
	require.True(t, got.CreatedAt.IsZero())
	require.True(t, got.UpdatedAt.IsZero())
	require.Nil(t, got.Children)
}

func TestCategoryRepo_GetCategoryById_Inactive(t *testing.T) {
	description := "inactive description"
	category := testCreateCategory(t, nil, "Get By Id Inactive", &description, 4, types.CategoryStatusInactive)

	got, err := categoryRepo.GetCategoryById(ctx, category.ID)
	require.NoError(t, err)
	require.NotNil(t, got)
	require.Equal(t, category.ID, got.ID)
	require.Equal(t, types.CategoryStatusInactive, got.Status)
	require.NotNil(t, got.Description)
	require.Equal(t, description, *got.Description)
}

func TestCategoryRepo_GetCategoryById_WithParent(t *testing.T) {
	parent := testCreateCategory(t, nil, "Parent For GetById", nil, 1, types.CategoryStatusActive)
	child := testCreateCategory(t, &parent.ID, "Child For GetById", nil, 2, types.CategoryStatusActive)

	got, err := categoryRepo.GetCategoryById(ctx, child.ID)
	require.NoError(t, err)
	require.NotNil(t, got)
	require.NotNil(t, got.ParentID)
	require.Equal(t, parent.ID, *got.ParentID)
	require.Nil(t, got.Children)
}

func TestCategoryRepo_GetCategoryById_NotFound(t *testing.T) {
	missingID := uuid.New()

	got, err := categoryRepo.GetCategoryById(ctx, missingID)
	require.Error(t, err)
	require.NotNil(t, got)
	require.ErrorContains(t, err, "failed to get category by id")
	require.True(t, errors.Is(err, sql.ErrNoRows))
}

func TestCategoryRepo_GetCategoryById_CanceledContext(t *testing.T) {
	category := testCreateCategory(t, nil, "Cancel GetById", nil, 1, types.CategoryStatusActive)

	canceledCtx, cancel := context.WithCancel(ctx)
	cancel()

	got, err := categoryRepo.GetCategoryById(canceledCtx, category.ID)
	require.Error(t, err)
	require.NotNil(t, got)
	require.ErrorContains(t, err, "failed to get category by id")
	require.True(t, errors.Is(err, context.Canceled))
}

func TestCategoryRepo_GetCategoryById_NilDescription(t *testing.T) {
	category := testCreateCategory(t, nil, "Nil Description GetById", nil, 1, types.CategoryStatusActive)

	got, err := categoryRepo.GetCategoryById(ctx, category.ID)
	require.NoError(t, err)
	require.NotNil(t, got)
	require.Nil(t, got.Description)
}
