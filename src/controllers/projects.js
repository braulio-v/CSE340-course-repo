// Import the Model function
import { body, validationResult } from 'express-validator';
import {
    getAllProjects,
    getUpcomingProjects,
    getProjectDetails,
    createProject,
    updateProject,
    addVolunteer,
    removeVolunteer,
    isUserVolunteer
} from '../models/projects.js';
import {
    getCategoriesByProjectId
} from '../models/categories.js';

import { getAllOrganizations } from '../models/organizations.js';


const projectValidation = [
    body('title')
        .trim()
        .notEmpty()
        .withMessage('Title is required')
        .isLength({ min: 3, max: 150 })
        .withMessage('Title must be between 3 and 150 characters'),

    body('description')
        .trim()
        .notEmpty()
        .withMessage('Description is required')
        .isLength({ max: 1000 })
        .withMessage('Description must be less than 1000 characters'),

    body('location')
        .trim()
        .notEmpty()
        .withMessage('Location is required')
        .isLength({ max: 200 })
        .withMessage('Location must be less than 200 characters'),

    body('date')
        .notEmpty()
        .withMessage('Date is required')
        .isISO8601()
        .withMessage('Date must be a valid date format'),

    body('organizationId')
        .notEmpty()
        .withMessage('Organization is required')
        .isInt()
        .withMessage('Organization must be a valid integer')
];


const NUMBER_OF_UPCOMING_PROJECTS = 5;
// Define the controller function
const showProjectsPage = async (req, res, next) => {
    try {
        const projects = await getUpcomingProjects(
            NUMBER_OF_UPCOMING_PROJECTS
        );

        const title = 'Upcoming Service Projects';

        res.render('projects', { title, projects });
    } catch (error) {
        next(error);
    }
};

const showProjectDetailsPage = async (req, res, next) => {
    try {
        const projectId = req.params.id;
        const project = await getProjectDetails(projectId);

        if (!project) {
            const err = new Error('Project Not Found');
            err.status = 404;
            return next(err);
        }

        const categories = await getCategoriesByProjectId(projectId);

        // Check if the logged-in user is already volunteering
        let isVolunteer = false;

        if (req.session?.user) {
            isVolunteer = await isUserVolunteer(
                req.session.user.user_id,
                projectId
            );
        }

        const title = 'Project Details';

        res.render('project', {
            title,
            project,
            categories,
            isVolunteer
        });

    } catch (error) {
        next(error);
    }
};



const showNewProjectForm = async (req, res, next) => {
    try {
        // Get all organizations from the database
        const organizations = await getAllOrganizations();

        // Set the page title
        const title = 'Add New Service Project';

        // Render the form and pass the organizations
        res.render('new-project', {
            title,
            organizations
        });

    } catch (error) {
        next(error);
    }
};



const processNewProjectForm = async (req, res, next) => {
    try {
        // Check for validation errors
        const errors = validationResult(req);

        if (!errors.isEmpty()) {
            // Add each validation error to flash messages
            errors.array().forEach((error) => {
                req.flash('error', error.msg);
            });

            // Return to the new project form
            return res.redirect('/new-project');
        }

        // Extract validated form data
        const {
            title,
            description,
            location,
            date,
            organizationId
        } = req.body;

        // Create the project in the database
        await createProject(
            title,
            description,
            location,
            date,
            organizationId
        );

        // Display success message
        req.flash(
            'success',
            'New service project created successfully!'
        );

        // Return to the projects list
        res.redirect('/projects');

    } catch (error) {
        next(error);
    }
};


const showEditProjectForm = async (req, res, next) => {
    try {
        const projectId = req.params.id;

        const projectDetails = await getProjectDetails(projectId);

        if (!projectDetails) {
            return res.status(404).render('errors/404', {
                title: 'Page Not Found'
            });
        }

        const organizations = await getAllOrganizations();

        const title = 'Edit Service Project';

        res.render('edit-project', {
            title,
            projectDetails,
            organizations
        });
    } catch (error) {
        next(error);
    }
};


const processEditProjectForm = async (req, res, next) => {
    try {
        const projectId = req.params.id;

        const errors = validationResult(req);

        if (!errors.isEmpty()) {
            errors.array().forEach((error) => {
                req.flash('error', error.msg);
            });

            return res.redirect(`/edit-project/${projectId}`);
        }

        const {
            title,
            description,
            location,
            date,
            organizationId
        } = req.body;

        await updateProject(
            projectId,
            title,
            description,
            location,
            date,
            organizationId
        );

        req.flash('success', 'Project updated successfully!');

        res.redirect(`/project/${projectId}`);
    } catch (error) {
        next(error);
    }
};


const processVolunteerSignup = async (req, res, next) => {
    try {
        const userId = req.session.user.user_id;
        const projectId = req.params.id;

        await addVolunteer(userId, projectId);

        req.flash('success', 'You are now volunteering for this project!');

        res.redirect(`/project/${projectId}`);
    } catch (error) {
        next(error);
    }
};


const processVolunteerRemoval = async (req, res, next) => {
    try {
        const userId = req.session.user.user_id;
        const projectId = req.params.id;

        await removeVolunteer(userId, projectId);

        req.flash('success', 'You have removed yourself from this project.');

        res.redirect(`/project/${projectId}`);
    } catch (error) {
        next(error);
    }
};

const processDashboardVolunteerRemoval = async (req, res, next) => {
    try {
        const userId = req.session.user.user_id;
        const projectId = req.params.id;

        await removeVolunteer(userId, projectId);

        req.flash('success', 'You have removed yourself from this project.');

        res.redirect('/dashboard');
    } catch (error) {
        next(error);
    }
};


// Export the controller function
export { showProjectsPage, showProjectDetailsPage, showNewProjectForm, processNewProjectForm, showEditProjectForm, processEditProjectForm, processVolunteerSignup, processVolunteerRemoval, processDashboardVolunteerRemoval, projectValidation };