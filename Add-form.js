let projects = [];

document.addEventListener('DOMContentLoaded', () => {
  const storedProjects = localStorage.getItem('My Projects');
  if (storedProjects) {
    projects = JSON.parse(storedProjects);
  }
  if (document.getElementById('projectsContainer')) {
    renderProjects();
  }
});

async function handleProjectSubmit() {
  const form = document.getElementById('projectForm');

  if (!form.checkValidity()) {
    form.reportValidity();
    return;
  }

  const imageInput = document.getElementById('uploadImage');
  const file = imageInput.files[0];
  let imageUrl = 'assets/default.jpg';

  if (file) {
    imageUrl = await convertBase64(file);
  }

  const maxId = projects.reduce((max, project) => {
    return Math.max(max, project.id || 0);
  }, 0);

  const newId = maxId + 1;

  const projectName = document.getElementById('projectName').value;
  const startDate = document.getElementById('startDate').value;
  const endDate = document.getElementById('endDate').value;
  const description = document.getElementById('description').value;

  const selectedTech = [];
  document.querySelectorAll('input[type="checkbox"]:checked').forEach((checkbox) => {
    selectedTech.push(checkbox.value);
  });

  const duration = calculateDuration(startDate, endDate);

  const newProject = {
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
      'Next Js': 'fa-solid fa-code-branch',
      TypeScript: 'fa-solid fa-code',
    },
  };

  projects.push(newProject);

  localStorage.setItem('My Projects', JSON.stringify(projects));

  renderProjects();

  form.reset();

  alert(`Project berhasil ditambahkan. Data telah disimpan permanen.`);
}

function convertBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);

    reader.onload = () => {
      resolve(reader.result);
    };

    reader.onerror = (error) => {
      reject(error);
    };
  });
}

function renderProjects() {
  const container = document.getElementById('projectsContainer');
  if (!container) return;

  container.innerHTML = '';

  if (projects.length === 0) {
    container.innerHTML = `<p class="text-center text-muted">Belum ada project yang ditambahkan.</p>`;
    return;
  }

  projects.forEach((project, index) => {
    const techIcons = project.technologies.map((tech) => `<i class="${project.icon[tech] || 'fa-solid fa-gear'} me-3 fs-3 text-dark"></i>`).join('');

    const projectCard = `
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
                        <a href="#" class="btn btn-sm btn-outline-danger" onclick="deleteProject(${index})">Hapus</a>
                    </div>
                </div>
            </div>
        `;
    container.innerHTML += projectCard;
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

function deleteProject(index) {
  if (confirm('Yakin ingin menghapus project ini?')) {
    projects.splice(index, 1);

    localStorage.setItem('My Projects', JSON.stringify(projects));

    renderProjects();
  }
}

function renderProjectDetail() {
  const urlParams = new URLSearchParams(window.location.search);
  const projectId = urlParams.get('id');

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
    `;
}
