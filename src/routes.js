import express from 'express';
import {
    showUserRegistrationForm,
    processUserRegistrationForm,
    showLoginForm,
    processLoginForm,
    processLogout,
    requireLogin,
    showDashboard,
    requireRole,
    showUsersPage
} from './controllers/users.js';
import { showHomePage } from './controllers/index.js';
import { showOrganizationsPage, showOrganizationDetailsPage, showNewOrganizationForm, processNewOrganizationForm, organizationValidation, showEditOrganizationForm, processEditOrganizationForm} from './controllers/organizations.js';
import { showProjectsPage, showProjectDetailsPage, showNewProjectForm, processNewProjectForm, projectValidation, showEditProjectForm, processEditProjectForm, processVolunteerSignup, processVolunteerRemoval, processDashboardVolunteerRemoval} from './controllers/projects.js';
import { showCategoriesPage, showCategoryDetailsPage, showAssignCategoriesForm, processAssignCategoriesForm, categoryValidation, showNewCategoryForm, processNewCategoryForm, showEditCategoryForm, processEditCategoryForm} from './controllers/categories.js';
import { testErrorPage } from './controllers/errors.js';

const router = express.Router();


router.get('/', showHomePage);
router.get('/organizations', showOrganizationsPage);
router.get('/organization/:id', showOrganizationDetailsPage);

// =====================================
// ORGANIZATION ADMIN ROUTES
// =====================================

// Display the new organization form
router.get(
    '/new-organization',
    requireRole('admin'),
    showNewOrganizationForm
);

// Process the new organization form
router.post(
    '/new-organization',
    requireRole('admin'),
    organizationValidation,
    processNewOrganizationForm
);

// Display the edit organization form
router.get(
    '/edit-organization/:id',
    requireRole('admin'),
    showEditOrganizationForm
);

// Process the edit organization form
router.post(
    '/edit-organization/:id',
    requireRole('admin'),
    organizationValidation,
    processEditOrganizationForm
);


// =====================================
// PROJECT ROUTES
// =====================================

router.get('/projects', showProjectsPage);
router.get('/project/:id', showProjectDetailsPage);
// =====================================
// VOLUNTEER ROUTES
// =====================================

// Sign up for a project
router.post(
    '/project/:id/volunteer',
    requireLogin,
    processVolunteerSignup
);

// Remove yourself from a project details page
router.post(
    '/project/:id/volunteer/remove',
    requireLogin,
    processVolunteerRemoval
);

// Remove yourself from a project through the dashboard
router.post(
    '/dashboard/volunteer/remove/:id',
    requireLogin,
    processDashboardVolunteerRemoval
);
// Display the new project form
router.get(
    '/new-project',
    requireRole('admin'),
    showNewProjectForm
);

// Process the new project form
router.post(
    '/new-project',
    requireRole('admin'),
    projectValidation,
    processNewProjectForm
);

// Display the edit project form
router.get(
    '/edit-project/:id',
    requireRole('admin'),
    showEditProjectForm
);

// Process the edit project form
router.post(
    '/edit-project/:id',
    requireRole('admin'),
    projectValidation,
    processEditProjectForm
);


// =====================================
// CATEGORY ROUTES
// =====================================

router.get('/categories', showCategoriesPage);
router.get('/category/:id', showCategoryDetailsPage);

// Assign categories to a project
router.get(
    '/assign-categories/:projectId',
    requireRole('admin'),
    showAssignCategoriesForm
);

router.post(
    '/assign-categories/:projectId',
    requireRole('admin'),
    processAssignCategoriesForm
);

// Display the new category form
router.get(
    '/new-category',
    requireRole('admin'),
    showNewCategoryForm
);

// Process the new category form
router.post(
    '/new-category',
    requireRole('admin'),
    categoryValidation,
    processNewCategoryForm
);

// Display the edit category form
router.get(
    '/edit-category/:id',
    requireRole('admin'),
    showEditCategoryForm
);

// Process the edit category form
router.post(
    '/edit-category/:id',
    requireRole('admin'),
    categoryValidation,
    processEditCategoryForm
);

// User registration routes
router.get('/register', showUserRegistrationForm);
router.post('/register', processUserRegistrationForm);
// User login routes
router.get('/login', showLoginForm);
router.post('/login', processLoginForm);
router.get('/logout', processLogout);
// Protected dashboard route
router.get('/dashboard', requireLogin, showDashboard);
// Admin users page
router.get('/users', requireRole('admin'), showUsersPage);
// Test route for 500 errors
router.get('/test-error', testErrorPage);

export default router;