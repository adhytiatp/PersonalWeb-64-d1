const pool = require('../config/database');
const allTechnologies = ['Node.js', 'React', 'HTML', 'CSS', 'JavaScript'];

// ===== List Projects =====
const getProjects = async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM personal_web ORDER BY id ASC');
    const projects = result.rows.map((p) => {
      let tech = [];
      if (typeof p.technologies === 'string') {
        try {
          tech = JSON.parse(p.technologies);
        } catch {
          tech = p.technologies.split(',');
        }
      } else if (Array.isArray(p.technologies)) tech = p.technologies;
      return { ...p, technologies: tech };
    });
    res.render('project', { active: 'project', projects, allTechnologies });
  } catch (err) {
    console.error(err);
    res.send('Error fetching projects');
  }
};

// ===== Add Project =====
const addProject = async (req, res) => {
  const { name, startDate, endDate, description, technologies } = req.body;
  const image = req.file ? '/uploads/' + req.file.filename : null;
  const techArray = Array.isArray(technologies) ? technologies : technologies ? [technologies] : [];
  const start = new Date(startDate);
  const end = new Date(endDate);
  const durationDays = Math.floor((end - start) / (1000 * 60 * 60 * 24));

  try {
    await pool.query('INSERT INTO personal_web (name, startdate, enddate, description, technologies, image, duration) VALUES ($1,$2,$3,$4,$5,$6,$7)', [
      name,
      startDate,
      endDate,
      description,
      JSON.stringify(techArray),
      image,
      `${durationDays} days`,
    ]);
    res.redirect('/project');
  } catch (err) {
    console.error(err);
    res.send('Error adding project');
  }
};

// ===== Project Detail =====
const projectDetail = async (req, res) => {
  const id = parseInt(req.params.id);
  try {
    const result = await pool.query('SELECT * FROM personal_web WHERE id=$1', [id]);
    if (result.rows.length === 0) return res.send('Project not found');

    const project = result.rows[0];
    let tech = [];
    if (typeof project.technologies === 'string') {
      try {
        tech = JSON.parse(project.technologies);
      } catch {
        tech = project.technologies.split(',');
      }
    } else if (Array.isArray(project.technologies)) tech = project.technologies;
    project.technologies = tech;

    res.render('project-detail', { project, index: id });
  } catch (err) {
    console.error(err);
    res.send('Error fetching project detail');
  }
};

// ===== Edit Form =====
const editProjectForm = async (req, res) => {
  const id = parseInt(req.params.id);
  try {
    const result = await pool.query('SELECT * FROM personal_web WHERE id=$1', [id]);
    if (result.rows.length === 0) return res.send('Project not found');

    const project = result.rows[0];
    let tech = [];
    if (typeof project.technologies === 'string') {
      try {
        tech = JSON.parse(project.technologies);
      } catch {
        tech = project.technologies.split(',');
      }
    } else if (Array.isArray(project.technologies)) tech = project.technologies;
    project.technologies = tech;

    res.render('project-edit', { project, index: id, active: 'project', allTechnologies });
  } catch (err) {
    console.error(err);
    res.send('Error fetching project for edit');
  }
};

// ===== Update Project =====
const updateProject = async (req, res) => {
  const id = parseInt(req.params.id);
  const { name, startDate, endDate, description, technologies, oldImage } = req.body;
  const image = req.file ? '/uploads/' + req.file.filename : oldImage;
  const techArray = Array.isArray(technologies) ? technologies : technologies ? [technologies] : [];
  const start = new Date(startDate);
  const end = new Date(endDate);
  const durationDays = Math.floor((end - start) / (1000 * 60 * 60 * 24));

  try {
    await pool.query('UPDATE personal_web SET name=$1, startdate=$2, enddate=$3, description=$4, technologies=$5, image=$6, duration=$7 WHERE id=$8', [
      name,
      startDate,
      endDate,
      description,
      JSON.stringify(techArray),
      image,
      `${durationDays} days`,
      id,
    ]);
    res.redirect('/project');
  } catch (err) {
    console.error(err);
    res.send('Error updating project');
  }
};

// ===== Delete Project =====
const deleteProject = async (req, res) => {
  const id = parseInt(req.params.id);
  try {
    await pool.query('DELETE FROM personal_web WHERE id=$1', [id]);
    res.redirect('/project');
  } catch (err) {
    console.error(err);
    res.send('Error deleting project');
  }
};

module.exports = { getProjects, addProject, projectDetail, editProjectForm, updateProject, deleteProject };
