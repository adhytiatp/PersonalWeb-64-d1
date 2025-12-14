let projects = [];

function convertBase64(file) {
  return new Promise((resolve, reject) => {
    const fileReader = new FileReader();
    fileReader.readAsDataURL(file);

    fileReader.onload = () => {
      resolve(fileReader.result);
    };

    fileReader.onerror = (error) => {
      reject(error);
    };
  });
}

document.addEventListener('DOMContentLoaded', () => {
  const storedProjects = localStorage.getItem('myProjects');
  if (storedProjects) {
    projects = JSON.parse(storedProjects);
  }

  if (document.getElementById('projectsContainer')) {
    renderProjects();
  }

  if (document.getElementById('projectDetailContainer')) {
    renderProjectDetail();
  }

  setupEditMode();
});

async function handleProjectSubmit() {
  const form = document.getElementById('projectForm');

  if (!form.checkValidity()) {
    form.reportValidity();
    return;
  }

  const urlParams = new URLSearchParams(window.location.search);
  const editId = urlParams.get('editId');
  let isEditing = editId !== null;

  const imageInput = document.getElementById('uploadImage');
  const file = imageInput.files[0];
  let imageUrl;

  if (isEditing) {
    const existingProject = projects.find((p) => p.id == editId);
    imageUrl = file ? await convertBase64(file) : existingProject.image;
  } else {
    imageUrl = file ? await convertBase64(file) : 'assets/default.jpg';
  }

  const maxId = projects.reduce((max, project) => {
    return Math.max(max, project.id || 0);
  }, 0);

  const newId = isEditing ? parseInt(editId) : maxId + 1;

  const projectName = document.getElementById('projectName').value;
  const startDate = document.getElementById('startDate').value;
  const endDate = document.getElementById('endDate').value;
  const description = document.getElementById('description').value;

  const selectedTech = [];
  document.querySelectorAll('input[type="checkbox"]:checked').forEach((checkbox) => {
    selectedTech.push(checkbox.value);
  });

  const duration = calculateDuration(startDate, endDate);

  const projectData = {
    id: newId,
    name: projectName,
    start: startDate,
    end: endDate,
    description: description,
    technologies: selectedTech,
    image: imageUrl,
    duration: duration,
    icon: {
      'Node Js': 'fa-brands fa-node-js',
      'React Js': 'fa-brands fa-react',
      'Next Js': 'fa-solid fa-cloud',
      TypeScript: 'fa-solid fa-code',
    },
  };

  if (isEditing) {
    const index = projects.findIndex((p) => p.id == newId);
    if (index > -1) {
      projects[index] = projectData;
    }
  } else {
    projects.push(projectData);
  }

  localStorage.setItem('myProjects', JSON.stringify(projects));

  window.location.href = 'add-project.html';
}

function renderProjects(projectsToRender = projects) {
  const container = document.getElementById('projectsContainer');
  if (!container) return;

  if (projectsToRender === projects) {
    const storedProjects = localStorage.getItem('myProjects');
    if (storedProjects) {
      projects = JSON.parse(storedProjects);
      projectsToRender = projects;
    }
  }

  container.innerHTML = '';

  if (projectsToRender.length === 0) {
    container.innerHTML = `<p class="text-center text-muted col-12">Belum ada project yang ditambahkan atau tidak ditemukan.</p>`;
    return;
  }

  const projectCardsHTML = projectsToRender
    .map((project) => {
      const techIcons = project.technologies.map((tech) => `<i class="${project.icon[tech] || 'fa-solid fa-gear'} me-3 fs-3 text-dark"></i>`).join('');

      return `
            <div class="col-lg-4 col-md-6 mb-4">
                <div class="card shadow-sm h-100">
                    <img src="${project.image}" class="card-img-top" alt="${project.name}" style="height: 200px; object-fit: cover;">
                    <div class="card-body">
                        <h5 class="card-title fw-bolder">${project.name}</h5>
                        <p class="text-muted small">Durasi: ${project.duration}</p>
                        
                        <p class="card-text">${project.description.substring(0, 100)}...</p>
                        
                        <div class="mb-3">
                            ${techIcons}
                        </div>
                        
                        <a href="detail-project.html?id=${project.id}" class="btn btn-sm btn-outline-dark me-2">Detail</a>
                        
                        <button class="btn btn-sm btn-outline-info me-2 text" onclick="editProject(${project.id})">Edit</button>
                        
                        <button class="btn btn-sm btn-outline-danger" onclick="deleteProject(${project.id})">Hapus</button>
                    </div>
                </div>
            </div>
        `;
    })
    .join('');

  container.innerHTML = projectCardsHTML;
}

function searchProjects() {
  const storedProjects = localStorage.getItem('myProjects');
  let currentProjects = [];
  if (storedProjects) {
    currentProjects = JSON.parse(storedProjects);
  }

  const searchTerm = document.getElementById('searchInput').value.toLowerCase();

  const filteredProjects = currentProjects.filter((project) => {
    const searchContent = `${project.name} ${project.description}`.toLowerCase();

    return searchContent.includes(searchTerm);
  });

  renderProjects(filteredProjects);
}

function editProject(projectId) {
  window.location.href = `add-project.html?editId=${projectId}`;
}

function deleteProject(projectId) {
  if (confirm('Yakin ingin menghapus project ini?')) {
    const storedProjects = localStorage.getItem('myProjects');
    if (storedProjects) {
      projects = JSON.parse(storedProjects);
    }

    const indexToDelete = projects.findIndex((p) => p.id == projectId);

    if (indexToDelete > -1) {
      projects.splice(indexToDelete, 1);

      localStorage.setItem('myProjects', JSON.stringify(projects));
    }

    if (document.getElementById('projectDetailContainer')) {
      window.location.href = 'add-project.html';
    } else {
      renderProjects();
    }
  }
}

function setupEditMode() {
  const urlParams = new URLSearchParams(window.location.search);
  const editId = urlParams.get('editId');
  if (!editId) return;

  const project = projects.find((p) => p.id == editId);
  if (!project) return;

  document.querySelector('.btn-rounded-submit').textContent = 'Update';

  document.getElementById('projectName').value = project.name;
  document.getElementById('startDate').value = project.start;
  document.getElementById('endDate').value = project.end;
  document.getElementById('description').value = project.description;

  document.querySelectorAll('input[type="checkbox"]').forEach((checkbox) => {
    checkbox.checked = project.technologies.includes(checkbox.value);
  });
}

function calculateDuration(start, end) {
  const startDate = new Date(start);
  const endDate = new Date(end);

  if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
    return 'Durasi tidak valid';
  }

  const timeDiff = Math.abs(endDate.getTime() - startDate.getTime());
  const days = Math.ceil(timeDiff / (1000 * 3600 * 24));

  if (days < 30) return `${days} hari`;

  const months = Math.floor(days / 30);
  const remainingDays = days % 30;

  if (remainingDays === 0) return `${months} bulan`;
  return `${months} bulan ${remainingDays} hari`;
}

function renderProjectDetail() {
  const urlParams = new URLSearchParams(window.location.search);
  const projectId = urlParams.get('id');

  const storedProjects = localStorage.getItem('myProjects');
  let projects = [];
  if (storedProjects) {
    projects = JSON.parse(storedProjects);
  }

  const container = document.getElementById('projectDetailContainer');
  if (!container || !projectId) return;

  const project = projects.find((p) => p.id == projectId);

  if (!project) {
    container.innerHTML = `<h3 class="text-center text-danger">Project dengan ID ${projectId} tidak ditemukan.</h3>`;
    return;
  }

  const techIcons = project.technologies.map((tech) => `<i class="${project.icon[tech] || 'fa-solid fa-gear'} me-3 fs-3 text-dark"></i> ${tech}`).join('<br>');

  container.innerHTML = `
        <h1 class="mb-4 text-center">${project.name}</h1>
        <div class="row">
            <div class="col-lg-8">
                <img src="${project.image}" class="img-fluid rounded shadow" alt="${project.name}">
            </div>
            <div class="col-lg-4 mt-4 mt-lg-0">
                <div class="card p-3 shadow-sm">
                    <h4 class="mb-3"><i class="fa-solid fa-clock me-2"></i> Duration (ID: ${project.id})</h4>
                    <p>
                        <i class="fa-regular fa-calendar-days me-2"></i> Start Date: <strong>${project.start}</strong>
                    </p>
                    <p>
                        <i class="fa-regular fa-calendar-days me-2"></i> End Date: <strong>${project.end}</strong>
                    </p>
                    <p>
                        <i class="fa-regular fa-hourglass-half me-2"></i> Total Duration: <strong>${project.duration}</strong>
                    </p>
                </div>
                
                <div class="card p-3 shadow-sm mt-4">
                    <h4 class="mb-3"><i class="fa-solid fa-tools me-2"></i> Technologies</h4>
                    ${techIcons}
                </div>
            </div>
        </div>
        
        <div class="mt-5">
            <h3>Description</h3>
            <p>${project.description}</p>
        </div>
        
        <div class="text-center mt-5">
            <a href="add-project.html" class="btn btn-outline-secondary me-2">Kembali ke Daftar</a>
            <button class="btn btn-outline-danger" onclick="deleteProject(${project.id})">Hapus Project Ini</button>
            <button class="btn btn-outline-info text" onclick="editProject(${project.id})">Edit Project Ini</button>
        </div>
    `;
}
