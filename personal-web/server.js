const express = require('express');
const { engine } = require('express-handlebars');
const path = require('path');

const app = express();
const port = 3000;

const techIconsMap = {
  'Node Js': 'fa-brands fa-node-js',
  'React Js': 'fa-brands fa-react',
  'Next Js': 'fa-solid fa-code',
  TypeScript: 'fa-solid fa-code',
  'Vue Js': 'fa-brands fa-vuejs',
};

app.set('views', path.join(__dirname, 'views'));
app.engine(
  'hbs',
  engine({
    extname: 'hbs',
    defaultLayout: 'main',
  })
);

app.set('view engine', 'hbs');
app.set('views', './views');

app.use(express.static('public'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

let projects = [
  {
    id: 1,
    name: 'Dumbways Web App',
    start: '2024-01-15',
    end: '2024-03-20',
    description: 'Aplikasi web ini bertujuan untuk membuat platform belajar coding yang interaktif dan mudah diakses menggunakan teknologi Node.js dan React.',
    technologies: ['Node Js', 'React Js', 'TypeScript'],
    duration: '0 hari',
    image: 'https://via.placeholder.com/400x250/0000FF/FFFFFF?text=Project+1',
  },
];

app.get('/', (req, res) => {
  res.render('about-me', {
    title: 'Home Page',
    profile: {
      name: 'Adhytia Tri Putra',
      role: 'Fullstack Developer',
    },
  });
});

app.get('/contact-me', (req, res) => {
  res.render('form-contact-me', { title: 'Contact Me' });
});

app.get('/add-project', (req, res) => {
  res.render('add-project', {
    title: 'Add My Projects',
    projectsData: projects,
  });
});

app.get('/detail-project/:id', (req, res) => {
  const projectId = parseInt(req.params.id);
  const project = projects.find((p) => p.id === projectId);

  if (project) {
    res.render('detail-project', {
      title: `Detail Project: ${project.name}`,
      project: project,
    });
  } else {
    res.status(404).render('404', { title: 'Project Not Found' });
  }
});

app.get('/api/projects', (req, res) => {
  res.json(projects);
});

app.post('/api/projects', (req, res) => {});

app.listen(port, () => {
  console.log('Server berjalan di http://localhost:3000');
});
