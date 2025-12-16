const express = require('express');
const path = require('path');
const multer = require('multer');
const app = express();
const { engine } = require('express-handlebars');
const { getProjects, addProject, projectDetail, editProjectForm, updateProject, deleteProject } = require('./controller/projectController');

// Handlebars Setup
app.engine(
  'hbs',
  engine({
    extname: 'hbs',
    defaultLayout: 'main',
    layoutsDir: path.join(__dirname, 'views/layouts'),
    partialsDir: path.join(__dirname, 'views/partials'),
    helpers: {
      eq: (a, b) => a === b,
      includes: (arr, val) => Array.isArray(arr) && arr.includes(val),
    },
  })
);

app.set('view engine', 'hbs');
app.set('views', path.join(__dirname, 'views'));

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Multer Setup (Upload image ke subfolder uploads)
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'public/uploads/'),
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|gif/;
  const ext = path.extname(file.originalname).toLowerCase();
  if (allowedTypes.test(ext)) cb(null, true);
  else cb(new Error('Only images are allowed'));
};

const upload = multer({ storage, fileFilter });

// Agar folder uploads bisa diakses publik
app.use('/uploads', express.static(path.join(__dirname, 'public/uploads')));

// =====================
// Routes
// =====================
app.get('/', (req, res) => {
  res.render('home', { name: 'Adhytia Tri Putra', role: 'Fullstack Developer', active: 'home' });
});

app.get('/contact-me', (req, res) => res.render('form-contact-me', { title: 'Contact Me' }));

// List & Form
app.get('/project', getProjects);

// Add Project
app.post('/project', upload.single('image'), addProject);

// Detail
app.get('/project/:id', projectDetail);

// Edit Form
app.get('/project/:id/edit', editProjectForm);

// Update Project
app.post('/project/:id/edit', upload.single('image'), updateProject);

// Delete Project
app.post('/project/:id/delete', deleteProject);

app.listen(3000, () => console.log('Server running on http://localhost:3000'));
